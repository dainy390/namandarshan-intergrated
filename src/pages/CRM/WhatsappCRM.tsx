import { getApiUrl, readJsonResponse } from "@/utils/api";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  RefreshCw, Search, MessageSquare, Send, User, Bot,
  ShieldCheck, Clock, ArrowLeft, Phone, Trash2, Paperclip, FileText, Image as ImageIcon, Film, UserPlus
} from "lucide-react";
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
import CRMSidebar from "./components/CRMSidebar";
import CRMHeader from "./components/CRMHeader";
import { useSidebar } from "@/hooks/useSidebar";
import { getCRMHeaders, getCRMUser } from "@/utils/crm";
import { useSocket } from "@/context/SocketContext";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface Contact {
  userId: string;
  lastMessage: string;
  lastTimestamp: string;
  messageCount: number;
  chat_mode: string;
  last_agent_chat: string | null;
  status: string;
  isStaffMessage: boolean;
  intent?: string; // Added intent
  unreadCount: number; // Added unreadCount
}

interface FlatMessage {
  id: string;
  text: string;
  sender: "user" | "ai" | "staff";
  timestamp: number;
  intent?: string;
  mediaUrl?: string;
  mediaType?: string;
}

/* ------------------------------------------------------------------ */
/*  Helper: format time like WhatsApp (today → HH:MM, else date)      */
/* ------------------------------------------------------------------ */
const formatTime = (ts: string | number) => {
  const d = new Date(ts);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  if (isToday) return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], { day: "2-digit", month: "short" });
};

const normalizePhone = (phone: string | number | undefined | null) => {
  if (!phone) return "";
  const cleaned = phone.toString().replace(/[^0-9]/g, '');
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



/* ================================================================== */
/*  MAIN COMPONENT                                                     */
/* ================================================================== */
const WhatsappCRM = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebar();
  const { socket } = useSocket();

  /* ---- contacts ---- */
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isContactsLoading, setIsContactsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  /* ---- active chat ---- */
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [contactToDelete, setContactToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [rawChats, setRawChats] = useState<any[]>([]);
  const [isChatsLoading, setIsChatsLoading] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [chatMode, setChatMode] = useState("ai");
  const [isAgentActive, setIsAgentActive] = useState(false);

  /* ---- mobile view toggle ---- */
  const [showChatMobile, setShowChatMobile] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  /* ---- agent timer display ---- */
  const [agentCountdown, setAgentCountdown] = useState(0);

  /* ================================================================ */
  /*  AUTH                                                             */
  /* ================================================================ */
  useEffect(() => {
    const crmUser = getCRMUser();
    if (!crmUser) { navigate("/crm"); return; }
    setUser(crmUser);
  }, [navigate]);

  /* ================================================================ */
  /*  FETCH CONTACTS                                                   */
  /* ================================================================ */
  const fetchContacts = useCallback(async () => {
    if (!user) return;
    setIsContactsLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      const response = await fetch(getApiUrl(`/api/crm/whatsapp/users?${params}`), {
        headers: getCRMHeaders(user, true),
      });
      const data = await readJsonResponse(response);
      if (data.success) {
        setContacts(data.data);
      }
    } catch (error) {
      console.error("Error fetching contacts:", error);
    } finally {
      setIsContactsLoading(false);
    }
  }, [user, searchTerm]);

  useEffect(() => { if (user) fetchContacts(); }, [user, fetchContacts]);

  /* ================================================================ */
  /*  DELETE CONTACT                                                   */
  /* ================================================================ */
  const handleConfirmDelete = async () => {
    if (!contactToDelete || !user) return;
    setIsDeleting(true);
    try {
      const response = await fetch(getApiUrl(`/api/crm/whatsapp/leads/${contactToDelete}`), {
        method: "DELETE",
        headers: getCRMHeaders(user, true),
      });
      const data = await readJsonResponse(response);
      if (data.success) {
        toast({ title: "Success", description: "Chat deleted" });
        if (selectedUserId === contactToDelete) setSelectedUserId(null);
        fetchContacts();
      } else {
        throw new Error(data.message);
      }
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: error.message || "Failed to delete" });
    } finally {
      setIsDeleting(false);
      setContactToDelete(null);
    }
  };

  /* ================================================================ */
  /*  FETCH CHATS                                                      */
  /* ================================================================ */
  const fetchChats = useCallback(async (userId?: string) => {
    const uid = userId || selectedUserId;
    if (!uid || !user) return;
    setIsChatsLoading(true);
    try {
      const response = await fetch(getApiUrl(`/api/crm/whatsapp/chats/${uid}`), {
        headers: getCRMHeaders(user, true),
      });
      const data = await readJsonResponse(response);
      if (data.success) {
        setRawChats(data.data);
        fetchLeadInfo(uid);
      }
    } catch (error) {
      console.error("Error fetching chats:", error);
      toast({ variant: "destructive", title: "Error", description: "Failed to load chat history" });
    } finally {
      setIsChatsLoading(false);
    }
  }, [selectedUserId, user]);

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

      toast({
        title: "Lead Converted",
        description: `Successfully pushed to All leads CRM.`
      });

      // setTimeout(() => {
      //   if (serviceType === 'darshan') navigate("/crm/darshan");
      //   else if (serviceType === 'puja') navigate("/crm/puja");
      //   else if (serviceType === 'prasadam') navigate("/crm/prasadam");
      //   else navigate("/crm/leads"); 
      // }, 1000);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Conversion Failed", description: error.message });
    } finally {
      setIsChatsLoading(false);
    }
  };

  const fetchLeadInfo = async (userId: string) => {
    if (!user) return;
    try {
      const response = await fetch(getApiUrl(`/api/crm/whatsapp/leads?search=${userId}`), {
        headers: getCRMHeaders(user, true),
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

  /* ---- agent countdown timer ---- */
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
  /*  SELECT CONTACT                                                   */
  /* ================================================================ */
  const handleSelectContact = (userId: string) => {
    setSelectedUserId(userId);
    setShowChatMobile(true);
    setRawChats([]);
    fetchChats(userId);

    // Locally clear unread bit for immediate UI feedback
    setContacts(prev => prev.map(c =>
      normalizePhone(c.userId) === normalizePhone(userId) ? { ...c, unreadCount: 0 } : c
    ));
  };

  /* ================================================================ */
  /*  FLATTEN MESSAGES (same logic as WhatsAppChatModal)               */
  /* ================================================================ */
  const messages = useMemo<FlatMessage[]>(() => {
    const flattened: FlatMessage[] = [];
    rawChats.forEach((chat) => {
      const timestamp = new Date(chat.timestamp).getTime();
      const isStaff = chat.intent === "staff_reply" || chat.user_message === "[Manual Staff Message]";

      if (isStaff) {
        flattened.push({
          id: `${chat._id}-staff`,
          text: chat.bot_response || chat.botResponse,
          sender: "staff",
          timestamp,
          intent: chat.intent,
          mediaUrl: chat.media_url || chat.mediaUrl,
          mediaType: chat.media_type || chat.mediaType
        });
      } else {
        flattened.push({
          id: `${chat._id}-user`,
          text: chat.user_message || chat.userMessage,
          sender: "user",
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
            sender: "ai",
            timestamp: timestamp + 100,
            intent: chat.intent,
          });
        }
      }
    });
    return flattened.sort((a, b) => a.timestamp - b.timestamp);
  }, [rawChats]);

  const overallIntent = useMemo(() => {
    // Find latest valid intent from bot/AI or detect from user messages
    const lastUserMsg = messages.filter(m => m.sender === 'user').pop();
    if (lastUserMsg?.intent && !['template_reply', 'staff_reply'].includes(lastUserMsg.intent)) {
      return lastUserMsg.intent;
    }
    // Fallback to keyword detection on last user message
    if (lastUserMsg?.text) return detectIntent(lastUserMsg.text);
    return "Unknown";
  }, [messages]);


  /* ---- auto-scroll ---- */
  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      const vp = scrollRef.current.querySelector("[data-radix-scroll-area-viewport]");
      if (vp) vp.scrollTo({ top: vp.scrollHeight, behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) setTimeout(scrollToBottom, 120);
  }, [messages, scrollToBottom]);

  /* ================================================================ */
  /*  SOCKET.IO REAL-TIME                                              */
  /* ================================================================ */
  useEffect(() => {
    if (!socket || !user) return;

    const handleNewMessage = (data: any) => {
      // Check if this is a message from a user (not our own automation/replies)
      const isUserMessage = data.message?.user_message && !data.message?.bot_response;
      
      // Use last 10 digits for comparison
      if (selectedUserId && normalizePhone(data.userId) === normalizePhone(selectedUserId) && data.message?._id) {
        setRawChats((prev) => {
          if (prev.some((c) => c._id === data.message._id)) return prev;
          return [...prev, data.message];
        });
      }

      // Show notification if it's a user message and not from the currently selected chat
      if (isUserMessage && normalizePhone(data.userId) !== normalizePhone(selectedUserId)) {
        const isNewLead = !contacts.some(c => normalizePhone(c.userId) === normalizePhone(data.userId));
        
        toast({
          title: isNewLead ? "🔥 New Lead Detected!" : "📩 New Message",
          description: `+${data.userId}: ${data.message.user_message.substring(0, 60)}${data.message.user_message.length > 60 ? '...' : ''}`,
          variant: isNewLead ? "default" : "default",
          duration: 5000,
        });
      }

      // Refresh contacts list for latest message preview and unread counts
      fetchContacts();
    };

    const handleUnreadReset = (data: any) => {
      const normalizedResetId = normalizePhone(data.userId);
      setContacts(prev => prev.map(c => 
        normalizePhone(c.userId) === normalizedResetId ? { ...c, unreadCount: 0 } : c
      ));
    };

    socket.on("whatsapp_message", handleNewMessage);
    socket.on("whatsapp_unread_reset", handleUnreadReset);
    return () => { 
      socket.off("whatsapp_message", handleNewMessage);
      socket.off("whatsapp_unread_reset", handleUnreadReset);
    };
  }, [socket, user, selectedUserId, fetchContacts]);

  /* ================================================================ */
  /*  SEND MESSAGE                                                     */
  /* ================================================================ */
  const handleSendMessage = async (providedMedia: { url: string, type: string } | null = null) => {
    if (!newMessage.trim() && !providedMedia && !selectedUserId || !user) return;

    const msgText = newMessage.trim();
    if (!providedMedia) setNewMessage("");
    setIsSending(true);

    try {
      const payload: any = {
        userId: selectedUserId,
        message: msgText || (providedMedia ? `Sent ${providedMedia.type}` : "")
      };

      if (providedMedia) {
        payload.mediaUrl = providedMedia.url;
        payload.mediaType = providedMedia.type;
      }

      const response = await fetch(getApiUrl("/api/crm/whatsapp/send-message"), {
        method: "POST",
        headers: getCRMHeaders(user, true),
        body: JSON.stringify(payload),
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

      // Refresh contacts list to show the new message in the sidebar
      fetchContacts();

      // Fallback fetch in case socket is delayed
      setTimeout(() => fetchChats(), 2000);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Failed to Send", description: error.message });
      if (!providedMedia) setNewMessage(msgText);
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  };

  /* ---- file upload ---- */
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(getApiUrl("/api/crm/whatsapp/upload"), {
        method: "POST",
        headers: getCRMHeaders(user, false),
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
    if (!user || !selectedUserId) return;
    const newMode = chatMode === "ai" ? "agent" : "ai";
    try {
      const response = await fetch(getApiUrl(`/api/crm/whatsapp/mode/${selectedUserId}`), {
        method: "PATCH",
        headers: getCRMHeaders(user, true),
        body: JSON.stringify({ mode: newMode }),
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

  const handleLogout = () => { localStorage.removeItem("crmUser"); navigate("/crm"); };

  /* ================================================================ */
  /*  RENDER                                                           */
  /* ================================================================ */
  return (
    <div className="min-h-screen h-screen bg-gray-100 dark:bg-background text-foreground flex flex-col overflow-hidden">
      {user && (
        <CRMSidebar
          user={user}
          onLogout={handleLogout}
          isOpen={isSidebarOpen}
          onToggle={toggleSidebar}
          filters={{ searchTerm, statusFilter: "all" }}
        />
      )}

      <div className={`flex-1 flex flex-col h-screen transition-all duration-300 ${isSidebarOpen ? "lg:pl-64" : "lg:pl-0"}`}>
        <CRMHeader toggleSidebar={toggleSidebar} user={user} />

        {/* ============ WHATSAPP SPLIT PANEL ============ */}
        <div className="flex-1 flex overflow-hidden border-t border-zinc-200 dark:border-zinc-800">

          {/* ---- LEFT: CONTACTS LIST ---- */}
          <div className={`
            w-full md:w-[380px] md:min-w-[340px] md:max-w-[420px] flex flex-col border-r border-zinc-200 dark:border-zinc-800
            bg-white dark:bg-zinc-950
            ${showChatMobile ? "hidden md:flex" : "flex"}
          `}>
            {/* Contacts Header */}
            <div className="px-4 py-4 bg-[#075E54] dark:bg-[#1F2C33]">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Chats
                </h2>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-white/70 hover:text-white hover:bg-white/10 h-8 w-8 p-0"
                  onClick={fetchContacts}
                  disabled={isContactsLoading}
                >
                  <RefreshCw className={`w-4 h-4 ${isContactsLoading ? "animate-spin" : ""}`} />
                </Button>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <Input
                  placeholder="Search by phone number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && fetchContacts()}
                  className="pl-10 h-9 bg-[#0B141A]/50 dark:bg-[#0B141A] border-none text-white placeholder:text-zinc-400 rounded-lg text-sm"
                />
              </div>
            </div>

            {/* Contacts List */}
            <ScrollArea className="flex-1">
              {isContactsLoading && contacts.length === 0 ? (
                <div className="p-6 flex justify-center">
                  <RefreshCw className="w-6 h-6 text-emerald-600 animate-spin" />
                </div>
              ) : contacts.length === 0 ? (
                <div className="p-8 text-center text-zinc-400">
                  <Phone className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No conversations yet</p>
                </div>
              ) : (
                contacts.map((contact) => (
                  <div
                    key={contact.userId}
                    className={`
                        relative flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors border-b border-zinc-100 dark:border-zinc-800/50
                        hover:bg-zinc-50 dark:hover:bg-zinc-900/50 group
                        ${selectedUserId === contact.userId ? "bg-emerald-50 dark:bg-emerald-950/30 border-l-4 border-l-emerald-500" : "border-l-4 border-l-transparent"}
                      `}
                    onClick={() => handleSelectContact(contact.userId)}
                  >
                    {/* Avatar */}
                    <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center flex-shrink-0">
                      <User className="w-6 h-6 text-white" />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0 pr-1">
                      {/* Top Row: UserID + Timestamp */}
                      <div className="flex justify-between items-start">
                        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate pr-2">
                          +{contact.userId}
                        </h3>
                        {/* Right Column: Time */}
                        <div className="flex flex-col items-end gap-1 flex-shrink-0 min-w-[50px] ml-2">
                          <span className={`text-[11px] font-medium transition-colors ${contact.unreadCount > 0 ? 'text-[#1FAE51]' : 'text-zinc-400 group-hover:text-zinc-500'}`}>
                            {contact.lastTimestamp ? formatTime(contact.lastTimestamp) : "Now"}
                          </span>
                        </div>
                      </div>

                      {/* Bottom Row: Preview + Unread Count */}
                      <div className="flex justify-between items-center mt-0.5 h-6">
                        <div className="flex items-center gap-1.5 flex-1 min-w-0">
                          {contact.isStaffMessage && <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />}
                          <p className="text-[13px] text-zinc-500 dark:text-zinc-400 truncate leading-tight">
                            {contact.lastMessage}
                          </p>
                        </div>
                        {/* Right: Unread Badge / Icons */}
                        <div className="flex flex-col items-end gap-1 flex-shrink-0 min-w-[50px] ml-2">
                          {contact.unreadCount > 0 && (
                            <div className="bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[20px] h-[20px] px-1 flex items-center justify-center shadow-md -mt-1 scale-110 animate-pulse border-2 border-white dark:border-zinc-950">
                              {contact.unreadCount > 99 ? "99+" : contact.unreadCount}
                            </div>
                          )}

                          {/* Hover Actions (Absolute positioning for zero layout shift) */}
                          <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleConvertLead(contact.userId, contact.intent || detectIntent(contact.lastMessage) || "other");
                              }}
                              className="text-emerald-500 hover:text-emerald-600 p-1"
                              title="Convert to Lead"
                            >
                              <UserPlus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setContactToDelete(contact.userId);
                              }}
                              className="text-zinc-400 hover:text-red-500 p-1"
                              title="Delete conversation"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Intent Badge (Optional Float) */}
                      {(contact.intent || detectIntent(contact.lastMessage)) && (
                        <div className="mt-1 flex gap-1">
                          <Badge
                            variant="outline"
                            className={`text-[9px] h-4.5 font-bold uppercase border tracking-tighter flex-shrink-0 ${getIntentColor(contact.intent || detectIntent(contact.lastMessage) || "")}`}
                          >
                            {(contact.intent || detectIntent(contact.lastMessage) || "").split(' ')[0]}
                          </Badge>
                        </div>
                      )}
                    </div>

                  </div>
                ))
              )}
            </ScrollArea>
          </div>

          {/* ---- RIGHT: CHAT PANEL ---- */}
          <div className={`
            flex-1 flex flex-col bg-[#ECE5DD] dark:bg-[#0B141A]
            ${!showChatMobile && !selectedUserId ? "hidden md:flex" : ""}
            ${showChatMobile ? "flex" : !selectedUserId ? "" : "hidden md:flex"}
          `}>
            {!selectedUserId ? (
              /* Empty state */
              <div className="flex-1 flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-600">
                <div className="w-64 h-64 rounded-full bg-zinc-200/50 dark:bg-zinc-800/30 flex items-center justify-center mb-6">
                  <MessageSquare className="w-24 h-24 opacity-20" />
                </div>
                <h3 className="text-xl font-light text-zinc-500 dark:text-zinc-500">Namandarshan WhatsApp</h3>
                <p className="text-sm mt-2 text-zinc-400">Select a conversation to start chatting</p>
              </div>
            ) : (
              <>
                {/* Chat Header */}
                <div className="px-4 py-3 bg-[#075E54] dark:bg-[#1F2C33] flex items-center gap-3 shadow-sm flex-shrink-0">
                  {/* Back button (mobile) */}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="md:hidden text-white hover:bg-white/10 h-8 w-8 p-0"
                    onClick={() => { setShowChatMobile(false); setSelectedUserId(null); }}
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </Button>

                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-white font-semibold text-sm">+{selectedUserId}</h3>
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
                        onClick={() => handleConvertLead(selectedUserId, overallIntent || "other")}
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
                      {chatMode === "agent" ? "Enable AI" : "Take Control"}
                    </Button>
                  </div>
                </div>

                {/* Chat Messages */}
                <div className="flex-1 overflow-hidden relative">
                  {/* WhatsApp wallpaper pattern */}
                  <div className="absolute inset-0 opacity-[0.04] dark:opacity-[0.02]"
                    style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }}
                  />

                  {isChatsLoading && (
                    <div className="absolute inset-0 bg-white/30 dark:bg-black/30 backdrop-blur-sm z-20 flex items-center justify-center">
                      <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin" />
                    </div>
                  )}

                  <ScrollArea className="h-full px-4 md:px-8 py-4" ref={scrollRef}>
                    <div className="space-y-2 max-w-3xl mx-auto">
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
                                relative max-w-[80%] md:max-w-[65%] px-3 py-2 rounded-lg shadow-sm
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
                                {msg.intent && (
                                  <span className={`ml-auto text-[9px] px-1.5 py-0.5 rounded-full font-bold ${getIntentColor(msg.intent)}`}>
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
                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </ScrollArea>
                </div>

                {/* Input Bar */}
                <div className="px-4 py-3 bg-[#F0F2F5] dark:bg-[#1F2C33] border-t border-zinc-200 dark:border-zinc-700 flex-shrink-0">
                  <div className="flex items-center gap-2 max-w-3xl mx-auto">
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
                      placeholder={chatMode === "agent" || isAgentActive ? "Reply to user..." : "AI is active. Type to take over..."}
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      className="flex-1 h-10 bg-white dark:bg-[#2A3942] border-none rounded-lg text-sm shadow-sm"
                      disabled={isSending || isUploading}
                    />
                    <Button
                      onClick={() => handleSendMessage()}
                      disabled={(!newMessage.trim() && !isUploading) || isSending || isUploading}
                      className="bg-[#00A884] hover:bg-[#008c6e] h-10 w-10 p-0 rounded-full text-white shadow-md transition-all active:scale-95"
                    >
                      {isSending ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <AlertDialog open={!!contactToDelete} onOpenChange={(open) => !open && setContactToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete conversation?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete all chat history and lead records for {contactToDelete}.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? "Deleting..." : "Delete Permanently"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default WhatsappCRM;
