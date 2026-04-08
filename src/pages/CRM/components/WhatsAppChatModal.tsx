import { getApiUrl, readJsonResponse } from "@/utils/api";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { RefreshCw, Send, User, Bot, ShieldCheck, Clock, X, Trash2, Paperclip, FileText, Image as ImageIcon, Film, UserPlus } from "lucide-react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { getCRMHeaders, getCRMUser } from "@/utils/crm";
import { useSocket } from "@/context/SocketContext";
import { useNavigate } from "react-router-dom";

interface WhatsAppChatModalProps {
    isOpen: boolean;
    onClose: () => void;
    userId?: string | null;
    lead?: any;
}

const WhatsAppChatModal = ({ isOpen, onClose, userId, lead }: WhatsAppChatModalProps) => {
    const { toast } = useToast();
    const navigate = useNavigate();
    const [rawChats, setRawChats] = useState<any[]>([]);
    const [isChatsLoading, setIsChatsLoading] = useState(false);
    const [newMessage, setNewMessage] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [chatMode, setChatMode] = useState<string>("ai");
    const [isAgentActive, setIsAgentActive] = useState(false);
    const [agentCountdown, setAgentCountdown] = useState(0);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const user = getCRMUser();
    const { socket } = useSocket();
    const scrollRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);

    const normalizePhone = (phone: string | number | undefined | null) => {
        if (!phone) return "";
        const cleaned = phone.toString().replace(/[^0-9]/g, '');
        // Standardize on the last 10 digits for comparison and merging
        if (cleaned.length >= 10) {
            return cleaned.substring(cleaned.length - 10);
        }
        return cleaned;
    };

    const getIntentColor = (intent: string) => {
        const i = (intent || "").toLowerCase();
        if (i.includes("darshan")) return "bg-orange-500 text-white shadow-sm border-orange-600";
        if (i.includes("puja")) return "bg-purple-600 text-white shadow-sm border-purple-700";
        if (i.includes("prasadam")) return "bg-emerald-600 text-white shadow-sm border-emerald-700";
        if (i.includes("chadhava")) return "bg-amber-600 text-white shadow-sm border-amber-700";
        if (i.includes("packages")) return "bg-blue-600 text-white shadow-sm border-blue-700";
        if (i.includes("other")) return "bg-zinc-500 text-white shadow-sm border-zinc-600";
        return "bg-zinc-400 text-white shadow-sm border-zinc-500";
    };

    const detectIntent = (text: string) => {
        if (!text) return null;
        const t = text.toLowerCase();
        if (t.includes("darshan") || t.includes("mandir") || t.includes("temple")) return "Darshan Related";
        if (t.includes("puja") || t.includes("booking") || t.includes("book")) return "Puja Related";
        if (t.includes("prasad")) return "Prasadam";
        if (t.includes("yatra") || t.includes("package")) return "Yatra/Package";
        return "Other";
    };


    const effectiveUserId = useMemo(() => {

        const raw = userId || 
                    lead?.userId || 
                    lead?.userDetails?.whatsapp || 
                    lead?.userDetails?.mobile || 
                    lead?.leadInformation?.whatsapp || 
                    lead?.leadInformation?.mobile || 
                    lead?.whatsapp || 
                    lead?.mobile || "";
        const cleaned = raw.toString().replace(/[^0-9]/g, '');
        return cleaned.length >= 10 ? cleaned.slice(-10) : cleaned;
    }, [userId, lead]);

    /* ================================================================ */
    /*  FLATTEN MESSAGES                                                 */
    /* ================================================================ */
    const messages = useMemo(() => {
        const flattened: any[] = [];
        
        rawChats.forEach(chat => {
            const timestamp = new Date(chat.timestamp).getTime();
            const isStaff = chat.intent === 'staff_reply' || chat.user_message === '[Manual Staff Message]';
            
            if (isStaff) {
                flattened.push({
                    id: `${chat._id}-staff`,
                    text: chat.bot_response || chat.botResponse,
                    sender: 'staff',
                    timestamp,
                    intent: chat.intent,
                    mediaUrl: chat.media_url || chat.mediaUrl,
                    mediaType: chat.media_type || chat.mediaType
                });
            } else {
                flattened.push({
                    id: `${chat._id}-user`,
                    text: chat.user_message || chat.userMessage,
                    sender: 'user',
                    timestamp,
                    intent: chat.intent,
                    mediaUrl: chat.media_url || chat.mediaUrl,
                    mediaType: chat.media_type || chat.mediaType
                });
                
                const botRes = chat.bot_response || chat.botResponse;
                if (botRes && !botRes.includes("AI Paused")) {
                    flattened.push({
                        id: `${chat._id}-ai`,
                        text: botRes,
                        sender: 'ai',
                        timestamp: timestamp + 100,
                        intent: chat.intent
                    });
                }
            }
        });
        
        return flattened.sort((a, b) => a.timestamp - b.timestamp);
    }, [rawChats]);

    const overallIntent = useMemo(() => {
        const lastUserMsg = messages.filter(m => m.sender === 'user').pop();
        if (lastUserMsg?.intent && !['template_reply', 'staff_reply'].includes(lastUserMsg.intent)) {
            return lastUserMsg.intent;
        }
        if (lastUserMsg?.text) return detectIntent(lastUserMsg.text);
        return null;
    }, [messages]);


    /* ================================================================ */
    /*  AUTO-SCROLL                                                     */
    /* ================================================================ */
    const scrollToBottom = useCallback(() => {
        if (scrollRef.current) {
            const vp = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
            if (vp) vp.scrollTo({ top: vp.scrollHeight, behavior: 'smooth' });
        }
    }, []);

    useEffect(() => {
        if (messages.length > 0) setTimeout(scrollToBottom, 120);
    }, [messages, isOpen, scrollToBottom]);

    /* ================================================================ */
    /*  AGENT COUNTDOWN TIMER                                            */
    /* ================================================================ */
    useEffect(() => {
        if (!isAgentActive || agentCountdown <= 0) return;
        const t = setInterval(() => {
            setAgentCountdown(prev => {
                if (prev <= 1) { setIsAgentActive(false); clearInterval(t); return 0; }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(t);
    }, [isAgentActive, agentCountdown]);

    /* ================================================================ */
    /*  FETCH CHATS & LEAD INFO                                          */
    /* ================================================================ */
    const fetchChats = useCallback(async () => {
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
    }, [effectiveUserId, user]);

    const handleConvertLead = async (cid: string, intent?: string) => {
        if (!user) return;
        setIsChatsLoading(true);
        try {
            const i = (intent || "").toLowerCase();
            let serviceType = 'other';
            if (i.includes("darshan")) serviceType = 'darshan';
            else if (i.includes("puja")) serviceType = 'puja';
            else if (i.includes("prasadam")) serviceType = 'prasadam';
            else if (i.includes("yatra") || i.includes("package")) serviceType = 'yatra';

            const response = await fetch(getApiUrl(`/api/crm/whatsapp/convert/${cid}`), {
                method: "POST",
                headers: getCRMHeaders(user, true),
                body: JSON.stringify({ serviceType })
            });
            const data = await readJsonResponse(response);
            if (!data.success) throw new Error(data.message);

            toast({ title: "Lead Converted", description: `Successfully pushed to ${serviceType.toUpperCase()} CRM.` });
            
            setTimeout(() => {
                if (serviceType === 'darshan') navigate("/crm/darshan");
                else if (serviceType === 'puja') navigate("/crm/puja");
                else if (serviceType === 'prasadam') navigate("/crm/prasadam");
                else navigate("/crm/leads"); 
            }, 1000);
        } catch (error: any) {
            toast({ variant: "destructive", title: "Conversion Failed", description: error.message });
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
                    const elapsed = Date.now() - new Date(leadData.last_agent_chat).getTime();
                    const remaining = Math.max(0, 65000 - elapsed);
                    setIsAgentActive(remaining > 0);
                    setAgentCountdown(Math.ceil(remaining / 1000));
                } else {
                    setIsAgentActive(false);
                    setAgentCountdown(0);
                }
            }
        } catch (error) {
            console.error("Error fetching lead info:", error);
        }
    };

    useEffect(() => {
        if (isOpen && effectiveUserId) fetchChats();
    }, [isOpen, effectiveUserId]);

    /* ================================================================ */
    /*  SOCKET.IO REAL-TIME                                              */
    /* ================================================================ */
    useEffect(() => {
        if (!socket || !effectiveUserId || !isOpen) return;

        const handleNewMessage = (data: any) => {
            // Use last 10 digits for comparison to ensure merged chat updates in real-time
            if (normalizePhone(data.userId) === effectiveUserId && data.message?._id) {
                setRawChats(prev => {
                    if (prev.some(c => c._id === data.message._id)) return prev;
                    return [...prev, data.message];
                });
            }
        };

        socket.on("whatsapp_message", handleNewMessage);
        return () => { socket.off("whatsapp_message", handleNewMessage); };
    }, [socket, effectiveUserId, isOpen]);

    /* ================================================================ */
    /*  SEND MESSAGE                                                     */
    /* ================================================================ */
    /* ================================================================ */
    /*  SEND MESSAGE                                                     */
    /* ================================================================ */
    const handleSendMessage = async (providedMedia: { url: string, type: string } | null = null) => {
        if (!newMessage.trim() && !providedMedia && !effectiveUserId || !user) return;
        
        const msgText = newMessage.trim();
        if (!providedMedia) setNewMessage("");
        setIsSending(true);

        try {
            const payload: any = { 
                userId: effectiveUserId, 
                message: msgText || (providedMedia ? `Sent ${providedMedia.type}` : "")
            };
            
            if (providedMedia) {
                payload.mediaUrl = providedMedia.url;
                payload.mediaType = providedMedia.type;
            }

            const response = await fetch(getApiUrl("/api/crm/whatsapp/send-message"), {
                method: "POST",
                headers: getCRMHeaders(user, true),
                body: JSON.stringify(payload)
            });
            const data = await readJsonResponse(response);
            if (!data.success) throw new Error(data.message);

            setIsAgentActive(true);
            setAgentCountdown(65);
            
            // Immediately add the new message to the local state
            if (data.chat) {
                setRawChats(prev => {
                    if (prev.some(c => c._id === data.chat._id)) return prev;
                    return [...prev, data.chat];
                });
            }
            
            setTimeout(() => fetchChats(), 2000);
        } catch (error: any) {
            toast({ variant: "destructive", title: "Failed to Send", description: error.message });
            if (!providedMedia) setNewMessage(msgText);
        } finally {
            setIsSending(false);
            inputRef.current?.focus();
        }
    };

    /* ================================================================ */
    /*  FILE UPLOAD                                                      */
    /* ================================================================ */
    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch(getApiUrl("/api/crm/whatsapp/upload"), {
                method: "POST",
                headers: getCRMHeaders(user, false), // Multer needs no Content-Type header to set boundary
                body: formData
            });
            const data = await readJsonResponse(response);
            if (!data.success) throw new Error(data.message);

            // Successfully uploaded, now send the message with the media URL
            await handleSendMessage({ url: data.url, type: data.mediaType });
            toast({ title: "Success", description: "File sent successfully" });
        } catch (error: any) {
            console.error("Upload error:", error);
            toast({ variant: "destructive", title: "Upload Failed", description: error.message });
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    /* ================================================================ */
    /*  TOGGLE CHAT MODE                                                 */
    /* ================================================================ */
    const handleToggleChatMode = async () => {
        if (!user || !effectiveUserId) return;
        const newMode = chatMode === 'ai' ? 'agent' : 'ai';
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
        }
    };

    /* ================================================================ */
    /*  DELETE CHAT                                                     */
    /* ================================================================ */
    const handleDeleteChat = async () => {
        if (!effectiveUserId || !user) return;
        setIsDeleting(true);
        try {
            const response = await fetch(getApiUrl(`/api/crm/whatsapp/leads/${effectiveUserId}`), {
                method: "DELETE",
                headers: getCRMHeaders(user, true),
            });
            const data = await readJsonResponse(response);
            if (data.success) {
                toast({ title: "Success", description: "Chat history deleted" });
                onClose();
            } else {
                throw new Error(data.message);
            }
        } catch (error: any) {
            toast({ variant: "destructive", title: "Error", description: error.message || "Failed to delete" });
        } finally {
            setIsDeleting(false);
            setShowDeleteConfirm(false);
        }
    };

    /* ================================================================ */
    /*  RENDER                                                           */
    /* ================================================================ */
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl h-[85vh] flex flex-col p-0 overflow-hidden rounded-xl border-none shadow-2xl gap-0">
                {/* ---- WhatsApp-style Header ---- */}
                <div className="px-4 py-3 bg-[#075E54] dark:bg-[#1F2C33] flex items-center gap-3 flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                    </div>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                            <h3 className="text-white font-semibold text-sm">+{effectiveUserId}</h3>
                            {overallIntent && (
                                <Badge className={`text-[9px] px-1.5 h-4.5 font-bold border-none ${getIntentColor(overallIntent)}`}>
                                    {overallIntent}
                                </Badge>
                            )}
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-7 w-7 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-400/10 ml-1"
                                title="Convert to Lead"
                                onClick={() => handleConvertLead(effectiveUserId, overallIntent || "other")}
                            >
                                <UserPlus className="w-4 h-4" />
                            </Button>
                        </div>


                        <p className="text-emerald-200/70 text-[11px] flex items-center gap-1">
                            {isAgentActive ? (
                                <><span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" /> Agent active · AI resumes in {agentCountdown}s</>
                            ) : chatMode === "agent" ? (
                                <><span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-400" /> Manual Agent Mode</>
                            ) : (
                                <><span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> AI Assistant Active</>
                            )}
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Badge
                            variant="outline"
                            className={`text-[9px] font-bold border-white/20 text-white cursor-default
                                ${chatMode === "agent" || isAgentActive ? "bg-blue-500/30" : "bg-emerald-500/30"}
                            `}
                        >
                            {chatMode === "agent" ? "MANUAL" : isAgentActive ? "PAUSED" : "AI"}
                        </Badge>
                        <Button
                            size="sm"
                            className="bg-white/15 hover:bg-white/25 text-white border-none h-7 text-[11px] font-semibold backdrop-blur-sm"
                            onClick={handleToggleChatMode}
                        >
                            {chatMode === 'agent' ? 'Enable AI' : 'Take Control'}
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            className="text-white/50 hover:text-red-400 hover:bg-white/10 h-7 w-7 p-0"
                            onClick={() => setShowDeleteConfirm(true)}
                            title="Delete Chat"
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            className="text-white/70 hover:text-white hover:bg-white/10 h-7 w-7 p-0"
                            onClick={onClose}
                        >
                            <X className="w-4 h-4" />
                        </Button>
                    </div>
                </div>

                {/* ---- Chat Messages ---- */}
                <div className="flex-1 overflow-hidden relative bg-[#ECE5DD] dark:bg-[#0B141A]">
                    {/* WhatsApp wallpaper pattern */}
                    <div className="absolute inset-0 opacity-[0.04] dark:opacity-[0.02]"
                        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }}
                    />

                    {isChatsLoading && (
                        <div className="absolute inset-0 bg-white/30 dark:bg-black/30 backdrop-blur-sm z-20 flex items-center justify-center">
                            <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin" />
                        </div>
                    )}

                    <ScrollArea className="h-full px-4 md:px-6 py-4" ref={scrollRef}>
                        <div className="space-y-2 max-w-2xl mx-auto">
                            {messages.length === 0 && !isChatsLoading ? (
                                <div className="flex flex-col items-center justify-center py-20 text-zinc-400">
                                    <Bot className="w-12 h-12 mb-2 opacity-20" />
                                    <p className="text-sm italic">No messages yet</p>
                                </div>
                            ) : (
                                messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={`flex w-full ${msg.sender === "user" ? "justify-start" : "justify-end"}`}
                                    >
                                        <div
                                            className={`
                                                relative max-w-[80%] px-3 py-2 rounded-lg shadow-sm
                                                ${msg.sender === "staff"
                                                    ? "bg-[#D9FDD3] dark:bg-[#005C4B] text-zinc-800 dark:text-zinc-100 rounded-tr-none"
                                                    : msg.sender === "ai"
                                                        ? "bg-[#E3F0FF] dark:bg-[#1A2B3D] text-zinc-800 dark:text-zinc-100 rounded-tr-none border-r-4 border-r-blue-400"
                                                        : "bg-white dark:bg-[#1F2C33] rounded-tl-none"
                                                }
                                            `}
                                        >
                                            {/* Sender badge */}
                                            <div className={`flex items-center gap-1 mb-1 text-[10px] font-bold uppercase tracking-wider
                                                ${msg.sender === "staff" ? "text-emerald-700 dark:text-emerald-300"
                                                    : msg.sender === "ai" ? "text-blue-600 dark:text-blue-400"
                                                        : "text-zinc-500 dark:text-zinc-400"
                                                }`}
                                            >
                                                {msg.sender === "staff" ? <ShieldCheck className="w-3 h-3" />
                                                    : msg.sender === "ai" ? <Bot className="w-3 h-3" />
                                                        : <User className="w-3 h-3" />}
                                                {msg.sender === "staff" ? "CRM Agent" : msg.sender === "ai" ? "Namandarshan AI" : "User"}
                                                {msg.sender === "user" && msg.intent && (
                                                    <span className={`ml-auto text-[9px] px-1.5 py-0.5 rounded-full font-bold border ${getIntentColor(msg.intent)}`}>
                                                        {msg.intent}
                                                    </span>
                                                )}
                                            </div>


                                            {/* Media Content */}
                                            {msg.mediaUrl && (
                                                <div className="mb-2 rounded overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-black/5">
                                                    {msg.mediaType === "image" ? (
                                                        <img 
                                                            src={msg.mediaUrl} 
                                                            alt="WhatsApp Attachment" 
                                                            className="max-w-full h-auto cursor-pointer hover:opacity-90 transition-opacity"
                                                            onClick={() => window.open(msg.mediaUrl, '_blank')}
                                                        />
                                                    ) : msg.mediaType === "video" ? (
                                                        <video 
                                                            src={msg.mediaUrl} 
                                                            controls 
                                                            className="max-w-full h-auto"
                                                        />
                                                    ) : (
                                                        <a 
                                                            href={msg.mediaUrl} 
                                                            target="_blank" 
                                                            rel="noopener noreferrer"
                                                            className="flex items-center gap-3 p-3 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
                                                        >
                                                            <div className="w-10 h-10 rounded bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                                                                <FileText className="w-6 h-6" />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <p className="text-xs font-bold truncate">Document Attachment</p>
                                                                <p className="text-[10px] opacity-70">Click to view/download</p>
                                                            </div>
                                                        </a>
                                                    )}
                                                </div>
                                            )}

                                            {/* Message text */}
                                            <div className="text-[13px] leading-relaxed whitespace-pre-wrap">
                                                {msg.text}
                                            </div>

                                            {/* Timestamp */}
                                            <div className={`mt-1 flex items-center justify-end gap-1 text-[9px]
                                                ${msg.sender === "user" ? "text-zinc-400 dark:text-zinc-500" : "text-zinc-500 dark:text-zinc-400"}
                                            `}>
                                                <Clock className="w-2.5 h-2.5" />
                                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </ScrollArea>
                </div>

                {/* ---- Input Bar ---- */}
                <div className="px-4 py-3 bg-[#F0F2F5] dark:bg-[#1F2C33] border-t border-zinc-200 dark:border-zinc-700 flex-shrink-0">
                    <div className="flex items-center gap-2 max-w-2xl mx-auto">
                        <input
                            type="file"
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleFileSelect}
                            accept="image/*,video/*,application/pdf,.doc,.docx,.xls,.xlsx"
                        />
                        <Button
                            size="sm"
                            variant="ghost"
                            className="h-10 w-10 p-0 text-zinc-500 hover:text-emerald-600 dark:text-zinc-400 dark:hover:text-emerald-400 rounded-full"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isSending || isUploading}
                        >
                            {isUploading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Paperclip className="w-5 h-5" />}
                        </Button>

                        <Input
                            ref={inputRef}
                            placeholder={chatMode === 'agent' || isAgentActive ? "Reply to user..." : "AI is active. Type to take over..."}
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSendMessage();
                                }
                            }}
                            className="flex-1 h-10 bg-white dark:bg-[#2A3942] border-none rounded-lg text-sm shadow-sm focus-visible:ring-1 focus-visible:ring-emerald-500"
                            disabled={isSending || isUploading}
                        />
                        <Button
                            onClick={() => handleSendMessage()}
                            disabled={(!newMessage.trim() && !isUploading) || isSending || isUploading}
                            className="bg-[#00A884] hover:bg-[#008c6e] h-10 w-10 p-0 rounded-full text-white shadow-md transition-all active:scale-95 disabled:opacity-50"
                        >
                            {isSending ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                        </Button>
                    </div>
                </div>

                {/* Deletion Dialog */}
                <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Delete conversation?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This will permanently delete all chat history and lead records for {effectiveUserId}.
                                This action cannot be undone.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                                onClick={handleDeleteChat}
                                disabled={isDeleting}
                                className="bg-red-600 hover:bg-red-700"
                            >
                                {isDeleting ? "Deleting..." : "Delete Permanently"}
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </DialogContent>
        </Dialog>
    );
};

export default WhatsAppChatModal;
