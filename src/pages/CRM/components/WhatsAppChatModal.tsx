import { getApiUrl, readJsonResponse } from "@/utils/api";
import { useState, useEffect, useRef, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { RefreshCw, MessageSquare, Send, User, Bot, ShieldCheck, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getCRMHeaders, getCRMUser } from "@/utils/crm";
import { useSocket } from "@/context/SocketContext";

interface WhatsAppChatModalProps {
    isOpen: boolean;
    onClose: () => void;
    userId?: string | null;
    lead?: any;
}

const WhatsAppChatModal = ({ isOpen, onClose, userId, lead }: WhatsAppChatModalProps) => {
    const { toast } = useToast();
    const [rawChats, setRawChats] = useState<any[]>([]);
    const [isChatsLoading, setIsChatsLoading] = useState(false);
    const [newMessage, setNewMessage] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [chatMode, setChatMode] = useState<string>("ai");
    const [isAgentActive, setIsAgentActive] = useState(false);
    const user = getCRMUser();
    const { socket } = useSocket();
    const scrollRef = useRef<HTMLDivElement>(null);

    const effectiveUserId = userId || lead?.userId || lead?.userDetails?.whatsapp?.replace(/[^0-9]/g, '') || lead?.userDetails?.mobile?.replace(/[^0-9]/g, '');

    // Flatten chats into individual message objects for chronological rendering
    const messages = useMemo(() => {
        const flattened: any[] = [];
        
        rawChats.forEach(chat => {
            const timestamp = new Date(chat.timestamp).getTime();
            
            // Check if it's a staff reply
            const isStaff = chat.intent === 'staff_reply' || chat.user_message === '[Manual Staff Message]';
            
            if (isStaff) {
                flattened.push({
                    id: `${chat._id}-staff`,
                    text: chat.bot_response || chat.botResponse,
                    sender: 'staff',
                    timestamp,
                    intent: chat.intent
                });
            } else {
                // User Question
                flattened.push({
                    id: `${chat._id}-user`,
                    text: chat.user_message || chat.userMessage,
                    sender: 'user',
                    timestamp,
                    intent: chat.intent
                });
                
                // AI Answer (if exists)
                if (chat.bot_response || chat.botResponse) {
                    if (chat.bot_response !== "[Manual Agent Mode active - AI Paused]" && 
                        !chat.bot_response.includes("Auto-Pause")) {
                        flattened.push({
                            id: `${chat._id}-ai`,
                            text: chat.bot_response || chat.botResponse,
                            sender: 'ai',
                            timestamp: timestamp + 100, // Small offset for sorting
                            intent: chat.intent
                        });
                    }
                }
            }
        });
        
        return flattened.sort((a, b) => a.timestamp - b.timestamp);
    }, [rawChats]);

    const scrollToBottom = () => {
        if (scrollRef.current) {
            const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
            if (scrollContainer) {
                scrollContainer.scrollTo({
                    top: scrollContainer.scrollHeight,
                    behavior: 'smooth'
                });
            }
        }
    };

    useEffect(() => {
        if (messages.length > 0) {
            setTimeout(scrollToBottom, 100);
        }
    }, [messages, isOpen]);

    const fetchChats = async () => {
        if (!effectiveUserId || !user) return;
        setIsChatsLoading(true);
        try {
            const response = await fetch(getApiUrl(`/api/crm/whatsapp/chats/${effectiveUserId}`), {
                headers: getCRMHeaders(user, true)
            });
            const data = await readJsonResponse(response);
            if (data.success) {
                setRawChats(data.data);
                fetchLeadInfo();
            }
        } catch (error) {
            console.error("Error fetching chats:", error);
            toast({ variant: "destructive", title: "Error", description: "Failed to load chat history" });
        } finally {
            setIsChatsLoading(false);
        }
    };

    const fetchLeadInfo = async () => {
        if (!effectiveUserId || !user) return;
        try {
            const response = await fetch(getApiUrl(`/api/crm/whatsapp/leads?search=${effectiveUserId}`), {
                headers: getCRMHeaders(user, true)
            });
            const data = await readJsonResponse(response);
            if (data.success && data.data.length > 0) {
                const leadData = data.data[0];
                setChatMode(leadData.chat_mode || "ai");
                
                if (leadData.last_agent_chat) {
                    const lastChat = new Date(leadData.last_agent_chat).getTime();
                    const now = new Date().getTime();
                    setIsAgentActive(now - lastChat < 65000);
                }
            }
        } catch (error) {
            console.error("Error fetching lead info:", error);
        }
    };

    useEffect(() => {
        if (isOpen && effectiveUserId) {
            fetchChats();
        }
    }, [isOpen, effectiveUserId]);

    useEffect(() => {
        if (!socket || !effectiveUserId || !isOpen) return;

        const handleNewMessage = (data: any) => {
            if (data.userId === effectiveUserId) {
                if (data.message && data.message._id) {
                    setRawChats(prev => {
                        const index = prev.findIndex(c => c._id === data.message._id);
                        if (index !== -1) {
                            const updated = [...prev];
                            updated[index] = data.message;
                            return updated;
                        }
                        return [...prev, data.message];
                    });
                }
                if (data.source === 'crm' || data.source === 'bot') {
                    fetchLeadInfo();
                }
            }
        };

        socket.on("whatsapp_message", handleNewMessage);
        return () => { socket.off("whatsapp_message", handleNewMessage); };
    }, [socket, effectiveUserId, isOpen]);

    const handleSendManualMessage = async () => {
        if (!newMessage.trim() || !effectiveUserId || !user) return;
        
        const tempId = Date.now().toString();
        const optimizedMsg = newMessage.trim();
        setNewMessage("");
        setIsSending(true);

        try {
            const response = await fetch(getApiUrl("/api/crm/whatsapp/send-message"), {
                method: "POST",
                headers: getCRMHeaders(user, true),
                body: JSON.stringify({
                    userId: effectiveUserId,
                    message: optimizedMsg
                })
            });
            
            const data = await readJsonResponse(response);
            if (!data.success) throw new Error(data.message);
            
            setIsAgentActive(true);
            setTimeout(() => fetchChats(), 1000);
        } catch (error: any) {
            toast({ variant: "destructive", title: "Failed to Send", description: error.message });
            setNewMessage(optimizedMsg);
        } finally {
            setIsSending(false);
        }
    };

    const handleToggleChatMode = async () => {
        if (!user || !effectiveUserId) return;
        const newMode = chatMode === 'ai' ? 'agent' : 'ai';
        setIsSending(true);
        try {
            const response = await fetch(getApiUrl(`/api/crm/whatsapp/mode/${effectiveUserId}`), {
                method: "PATCH",
                headers: getCRMHeaders(user, true),
                body: JSON.stringify({ mode: newMode })
            });
            const data = await readJsonResponse(response);
            if (data.success) {
                setChatMode(newMode);
                toast({ title: `Mode: ${newMode.toUpperCase()}` });
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to switch mode" });
        } finally {
            setIsSending(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl h-[85vh] flex flex-col p-0 overflow-hidden rounded-xl border-none shadow-2xl">
                {/* Header Section */}
                <DialogHeader className="px-6 py-4 border-b bg-emerald-600 dark:bg-emerald-700 text-white flex-row items-center justify-between space-y-0">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md">
                            <MessageSquare className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-bold flex items-center gap-2">
                                +{effectiveUserId}
                            </DialogTitle>
                            <p className="text-white/70 text-xs flex items-center gap-1">
                                <span className="inline-block w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
                                Active Connection
                            </p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <div className="flex flex-col items-end">
                            <Badge variant="outline" className={`text-[10px] font-bold border-white/30 text-white ${chatMode === 'agent' || isAgentActive ? 'bg-blue-500/50' : 'bg-emerald-500/50'}`}>
                                {chatMode === 'agent' ? 'MANUAL OVERRIDE' : isAgentActive ? 'AGENT ACTIVE' : 'AI ASSISTANT'}
                            </Badge>
                            {isAgentActive && !chatMode.includes('agent') && (
                                <span className="text-[9px] text-white/60 font-medium">Reverting in ~60s</span>
                            )}
                        </div>
                        <Button 
                            size="sm" 
                            variant="secondary"
                            className="bg-white text-emerald-700 hover:bg-emerald-50 h-8 font-semibold"
                            onClick={handleToggleChatMode}
                        >
                            {chatMode === 'agent' ? 'Enable AI' : 'Take Control'}
                        </Button>
                    </div>
                </DialogHeader>
                
                {/* Chat Area */}
                <div className="flex-1 overflow-hidden relative bg-[#efe7dd] dark:bg-zinc-950 chat-background">
                    {isChatsLoading && (
                        <div className="absolute inset-0 bg-white/30 dark:bg-black/30 backdrop-blur-sm z-20 flex items-center justify-center">
                            <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin" />
                        </div>
                    )}
                    
                    <ScrollArea className="h-full px-6 py-6" ref={scrollRef}>
                        <div className="space-y-4 max-w-2xl mx-auto">
                            {messages.length === 0 && !isChatsLoading ? (
                                <div className="flex flex-col items-center justify-center h-64 text-zinc-500">
                                    <Bot className="w-12 h-12 mb-2 opacity-20" />
                                    <p className="text-sm italic">Starting a new conversation...</p>
                                </div>
                            ) : (
                                messages.map((msg) => (
                                    <div 
                                        key={msg.id} 
                                        className={`flex w-full ${msg.sender === 'staff' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div className={`
                                            relative max-w-[85%] px-4 py-3 rounded-2xl shadow-sm
                                            ${msg.sender === 'staff' ? 'bg-emerald-600 text-white rounded-tr-none' : 
                                              msg.sender === 'ai' ? 'bg-white dark:bg-zinc-900 border-l-4 border-l-emerald-500 rounded-tl-none' : 
                                              'bg-white dark:bg-zinc-800 rounded-tl-none'}
                                        `}>
                                            {/* Entity Badge */}
                                            <div className={`flex items-center gap-1.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider
                                                ${msg.sender === 'staff' ? 'text-emerald-100' : 
                                                  msg.sender === 'ai' ? 'text-emerald-600' : 'text-zinc-500'}
                                            `}>
                                                {msg.sender === 'staff' ? <ShieldCheck className="w-3 h-3" /> : 
                                                 msg.sender === 'ai' ? <Bot className="w-3 h-3" /> : <User className="w-3 h-3" />}
                                                {msg.sender === 'staff' ? 'CRM Agent' : 
                                                 msg.sender === 'ai' ? 'Namandarshan AI' : 'User'}
                                            </div>

                                            <div className="text-[13.5px] leading-relaxed whitespace-pre-wrap">
                                                {msg.text}
                                            </div>

                                            <div className={`mt-2 flex items-center justify-end gap-1 text-[9px] opacity-60
                                                ${msg.sender === 'staff' ? 'text-white' : 'text-zinc-500'}
                                            `}>
                                                <Clock className="w-2.5 h-2.5" />
                                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>

                                            {/* Tail Decoration for bubbles Can be added for more "Pro" Look */}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </ScrollArea>
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white dark:bg-zinc-900 border-t flex flex-col gap-2">
                    <div className="flex gap-2">
                        <Input
                            placeholder={chatMode === 'agent' || isAgentActive ? "Reply to the user..." : "AI is active. Type here to take over..."}
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSendManualMessage();
                                }
                            }}
                            className="bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 h-11"
                            disabled={isSending}
                        />
                        <Button 
                            onClick={handleSendManualMessage} 
                            disabled={!newMessage.trim() || isSending}
                            className="bg-emerald-600 hover:bg-emerald-700 h-11 px-6 text-white font-bold transition-all shadow-md active:scale-95"
                        >
                            {isSending ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default WhatsAppChatModal;
