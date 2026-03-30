import React, { useState, useEffect, useRef } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { Send, Loader2 } from "lucide-react";
import { getApiUrl, readJsonResponse } from "@/utils/api";
import { getCRMHeaders } from "@/utils/crm";
import { useToast } from "@/hooks/use-toast";

interface Message {
  id: string;
  type: 'user' | 'agent' | 'system';
  content: string;
  timestamp: string;
}

interface WhatsAppChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: any;
  user: any;
}

export const WhatsAppChatModal = ({ isOpen, onClose, lead, user }: WhatsAppChatModalProps) => {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const phoneNumber = lead?.userDetails?.whatsapp || lead?.userDetails?.mobile || "";
  const leadName = lead?.userDetails?.name || "Unknown Lead";

  // Fetch chat history
  useEffect(() => {
    if (isOpen && phoneNumber) {
      fetchChatLogs();
    }
  }, [isOpen, phoneNumber]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchChatLogs = async () => {
    setIsLoading(true);
    try {
      // NOTE: Connecting to GET for logs, adjusting as the Python backend handles history
      const response = await fetch(getApiUrl(`/whatsapp-py/logs?phone=${encodeURIComponent(phoneNumber)}`), {
        headers: getCRMHeaders(user)
      });
      
      if (!response.ok) {
        throw new Error('Endpoint not ready yet');
      }
      
      const data = await readJsonResponse(response);
      if (data.messages) {
        setMessages(data.messages);
      }
    } catch (error) {
      console.log('Failed to fetch chat logs, may not be implemented yet:', error);
      // Fallback: empty state until endpoint is ready
      setMessages([
        {
          id: 'welcome',
          type: 'system',
          content: 'No previous chat history found or endpoint unavailable. You can start sending messages below.',
          timestamp: new Date().toISOString()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !phoneNumber) return;

    setIsSending(true);
    const tempMsg: Message = {
      id: Date.now().toString(),
      type: 'agent',
      content: inputMessage.trim(),
      timestamp: new Date().toISOString()
    };
    
    // Optimistic UI update
    setMessages(prev => [...prev, tempMsg]);
    setInputMessage("");

    try {
      // Connecting to POST /whatsapp-py
      const response = await fetch(getApiUrl('/whatsapp-py'), {
        method: "POST",
        headers: {
          ...getCRMHeaders(user, true)
        },
        body: JSON.stringify({
          phone: phoneNumber,
          message: tempMsg.content,
          leadId: lead?._id
        })
      });

      if (!response.ok) throw new Error("Failed to send message");
      
      const data = await readJsonResponse(response);
      if (!data.success) throw new Error(data.message || "Failed to send message");
      
    } catch (error) {
      console.error('Send error:', error);
      toast({
        variant: "destructive",
        title: "Message Failed",
        description: "Failed to send WhatsApp message through backend."
      });
    } finally {
      setIsSending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md flex flex-col h-full bg-[#E5DDD5] p-0 border-l sm:w-[400px]">
        <SheetHeader className="px-4 py-3 bg-[#075E54] text-white shadow-md flex flex-row items-center gap-3 space-y-0">
          <div className="bg-white p-1.5 rounded-full flex items-center justify-center">
             <WhatsAppIcon className="w-6 h-6 text-[#25D366]" />
          </div>
          <div className="flex flex-col text-left">
            <SheetTitle className="text-white text-base font-semibold leading-tight">{leadName}</SheetTitle>
            <p className="text-white/80 text-xs mt-0.5">{phoneNumber}</p>
          </div>
        </SheetHeader>

        {/* Chat History Area */}
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="flex flex-col gap-2 pb-4">
            {isLoading ? (
              <div className="flex items-center justify-center p-8">
                <Loader2 className="w-8 h-8 animate-spin text-[#075E54]" />
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center text-gray-500 bg-white/80 rounded-lg p-3 mx-4 text-sm shadow">
                Send the first message to start the conversation!
              </div>
            ) : (
              messages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex flex-col max-w-[85%] rounded-lg px-3 py-1.5 shadow-sm text-sm ${
                    msg.type === 'agent' 
                      ? 'bg-[#DCF8C6] self-end rounded-tr-none' 
                      : msg.type === 'system'
                      ? 'bg-[#FFF3C4] self-center text-center text-xs text-gray-700 rounded-md mx-auto px-4 py-1 max-w-full'
                      : 'bg-white self-start rounded-tl-none border border-gray-100'
                  }`}
                >
                  {msg.type !== 'system' && (
                    <span className="text-[#303030] whitespace-pre-wrap leading-relaxed">{msg.content}</span>
                  )}
                  {msg.type === 'system' && (
                    <span>{msg.content}</span>
                  )}
                  {msg.type !== 'system' && (
                    <span className="text-[10px] text-gray-500 self-end mt-0.5 whitespace-nowrap">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
              ))
            )}
            {isSending && (
              <div className="bg-[#DCF8C6] self-end rounded-lg rounded-tr-none px-3 py-1.5 shadow-sm max-w-[85%] flex items-center gap-2">
                <span className="text-sm text-[#303030] animate-pulse">Sending...</span>
                <Loader2 className="w-3 h-3 animate-spin text-[#075E54]" />
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="p-2 sm:p-3 bg-[#f0f0f0] border-t border-gray-300">
          <form className="flex gap-2 items-center w-full" onSubmit={handleSendMessage}>
            <Input 
              placeholder={phoneNumber ? "Type a message" : "No phone number"}
              className="rounded-full bg-white border-none focus-visible:ring-1 focus-visible:ring-green-500 py-5 text-sm flex-1"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              disabled={isSending || !phoneNumber}
            />
            <Button 
              type="submit" 
              size="icon" 
              className="rounded-full bg-[#00A884] hover:bg-[#008f6f] h-10 w-10 shrink-0 shadow-md"
              disabled={isSending || !inputMessage.trim() || !phoneNumber}
            >
              <Send className="w-4 h-4 text-white ml-0.5" />
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
};
