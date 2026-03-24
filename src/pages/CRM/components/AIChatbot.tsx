import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, X, Bot, Loader2, Maximize2, Minimize2, BarChart2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getApiUrl } from "@/utils/api";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Message {
  role: 'user' | 'assistant';
  content: string;
  data?: any;
}

interface AIChatbotProps {
  filters?: any;
}

const AIChatbot = ({ filters }: AIChatbotProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Namaste! I am your Namandarshan CRM AI Assistant. I can help you analyze leads, track bookings, or even send emails. What would you like to know?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      const scrollElement = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [messages, isOpen, isMinimized]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const response = await fetch(getApiUrl('/ai/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: userMsg,
          filters: filters 
        })
      });

      const data = await response.json();
      if (data.success && data.data) {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: data.data.text || "I've processed your request.",
          data: data.data.data 
        }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error processing your request.' }]);
      }
    } catch (error) {
      console.error('Chat Error:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Network error. Please try again later.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-2xl bg-orange-600 hover:bg-orange-700 text-white z-50 p-0 border-2 border-white/20 animate-in fade-in zoom-in duration-300"
      >
        <Bot className="h-7 w-7" />
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-orange-500"></span>
        </span>
      </Button>
    );
  }

  return (
    <Card className={`fixed bottom-6 right-6 w-[400px] flex flex-col shadow-[0_20px_50px_rgba(0,0,0,0.3)] z-50 transition-all duration-300 border-orange-100 overflow-hidden ${isMinimized ? 'h-14' : 'h-[550px]'}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-md">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-1.5 rounded-lg">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <span className="font-bold text-sm block">CRM AI Support</span>
            <span className="text-[10px] text-orange-100 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse"></span>
              Online & Ready
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-white/20" onClick={() => setIsMinimized(!isMinimized)}>
            {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-white/20" onClick={() => setIsOpen(false)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Chat Content */}
          <ScrollArea className="flex-1 p-4 bg-gray-50/50" ref={scrollRef}>
            <div className="space-y-4 pb-4">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                  <div className={`max-w-[85%] rounded-2xl p-4 shadow-sm border ${
                    msg.role === 'user' 
                      ? 'bg-orange-600 text-white rounded-br-none border-orange-500' 
                      : 'bg-white text-gray-800 rounded-bl-none border-gray-100'
                  }`}>
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-gray-100 rounded-2xl p-4 rounded-bl-none flex items-center gap-3 shadow-sm">
                    <div className="flex gap-1">
                      <span className="h-1.5 w-1.5 bg-orange-400 rounded-full animate-bounce"></span>
                      <span className="h-1.5 w-1.5 bg-orange-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                      <span className="h-1.5 w-1.5 bg-orange-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                    </div>
                    <span className="text-[10px] text-gray-400 font-medium uppercase tracking-widest">Thinking</span>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="p-4 border-t bg-white">
            <div className="flex gap-2 bg-gray-100 p-1 rounded-xl border border-gray-200 focus-within:border-orange-300 focus-within:ring-2 focus-within:ring-orange-100 transition-all">
              <Input
                placeholder="Ask your assistant anything..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                className="flex-1 border-none bg-transparent shadow-none focus-visible:ring-0 text-sm h-10"
              />
              <Button 
                onClick={handleSend} 
                disabled={isLoading}
                className="h-10 w-10 rounded-lg bg-orange-600 hover:bg-orange-700 text-white shadow-md transition-transform active:scale-95"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-[9px] text-center text-gray-400 mt-2">
              Powered by Namandarshan AI Agent
            </p>
          </div>
        </>
      )}
    </Card>
  );
};

export default AIChatbot;
