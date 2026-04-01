import { getApiUrl, readJsonResponse } from "@/utils/api";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { RefreshCw, Search, MessageSquare, CheckCircle, Clock, CheckCircle2, User } from "lucide-react";
import CRMSidebar from "./components/CRMSidebar";
import CRMHeader from "./components/CRMHeader";
import { useSidebar } from "@/hooks/useSidebar";
import { getCRMHeaders, getCRMUser } from "@/utils/crm";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import WhatsAppChatModal from "./components/WhatsAppChatModal";

const WhatsappCRM = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [user, setUser] = useState<any>(null);
    const [leads, setLeads] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 50, pages: 1 });
    const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebar();

    // Chat Modal State
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [currentChatUserId, setCurrentChatUserId] = useState<string | null>(null);
    const [isSending, setIsSending] = useState(false);

    useEffect(() => {
        const crmUser = getCRMUser();
        if (!crmUser) {
            navigate("/crm");
            return;
        }
        setUser(crmUser);
    }, [navigate]);

    const fetchWhatsappLeads = async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            if (searchTerm) params.append("search", searchTerm);
            if (statusFilter !== "all") params.append("status", statusFilter);
            params.append("limit", "50");

            const response = await fetch(getApiUrl(`/api/crm/whatsapp/leads?${params}`), {
                headers: getCRMHeaders(user, true)
            });

            const data = await readJsonResponse(response);
            if (data.success) {
                setLeads(data.data);
                setPagination(data.pagination);
            } else {
                throw new Error(data.message);
            }
        } catch (error) {
            console.error("Error fetching WhatsApp leads:", error);
            toast({ variant: "destructive", title: "Error", description: "Failed to fetch WhatsApp leads" });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (user) fetchWhatsappLeads();
    }, [user, statusFilter]);

    const handleViewChat = (userId: string) => {
        setCurrentChatUserId(userId);
        setIsChatOpen(true);
    };
    
    // Convert to main CRM lead
    const handleConvert = async (leadId: string) => {
        if (!confirm("Are you sure you want to convert this lead to the main CRM?")) return;
        
        try {
            const response = await fetch(getApiUrl(`/api/crm/whatsapp/convert/${leadId}`), {
                method: "POST",
                headers: getCRMHeaders(user, true)
            });
            const data = await readJsonResponse(response);
            if (data.success) {
                toast({ title: "Success", description: "Lead converted successfully" });
                fetchWhatsappLeads();
            } else {
                throw new Error(data.message);
            }
        } catch (error) {
            console.error("Error converting lead:", error);
            toast({ variant: "destructive", title: "Error", description: "Failed to convert lead" });
        }
    };
    
    const handleLogout = () => {
        localStorage.removeItem("crmUser");
        navigate("/crm");
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-background text-foreground">
            {user && (
                <CRMSidebar
                    user={user}
                    onLogout={handleLogout}
                    isOpen={isSidebarOpen}
                    onToggle={toggleSidebar}
                    filters={{ searchTerm, statusFilter }}
                />
            )}

            <div className={`transition-all duration-300 ${isSidebarOpen ? "lg:pl-64" : "lg:pl-0"}`}>
                <CRMHeader toggleSidebar={toggleSidebar} user={user} />

                <div className="bg-gradient-to-r from-emerald-600 to-teal-500 text-white p-6 shadow-lg">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold flex items-center gap-2">
                                <MessageSquare className="w-8 h-8" />
                                WhatsApp Dashboard
                            </h1>
                            <p className="text-emerald-100 opacity-90 mt-1">Manage leads and user interactions from the WhatsApp Bot.</p>
                        </div>
                        <Button
                            onClick={fetchWhatsappLeads}
                            disabled={isLoading}
                            variant="secondary"
                            className="bg-white/20 hover:bg-white/30 border-none text-white backdrop-blur-sm"
                        >
                            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                            Refresh Leads
                        </Button>
                    </div>
                </div>

                <div className="p-4 md:p-6 space-y-6">
                    {/* Filters */}
                    <div className="bg-white dark:bg-card rounded-xl shadow-sm border p-4 md:p-6">
                        <div className="flex flex-col md:flex-row gap-4 items-end">
                            <div className="flex-1 space-y-2">
                                <label className="text-sm font-medium text-muted-foreground">Search User ID</label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <Input
                                        placeholder="Enter Phone Number..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10"
                                        onKeyDown={(e) => e.key === 'Enter' && fetchWhatsappLeads()}
                                    />
                                </div>
                            </div>

                            <div className="w-full md:w-64 space-y-2">
                                <label className="text-sm font-medium text-muted-foreground">Status</label>
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="capturing">Capturing</SelectItem>
                                        <SelectItem value="complete">Complete</SelectItem>
                                        <SelectItem value="converted">Converted</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <Button onClick={fetchWhatsappLeads} className="bg-emerald-600 hover:bg-emerald-700 h-10 px-8">
                                <Search className="w-4 h-4 mr-2" /> Search
                            </Button>
                        </div>
                    </div>

                    {/* Leads Grid/Table */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {isLoading && leads.length === 0 ? (
                            Array(6).fill(0).map((_, i) => (
                                <div key={i} className="h-48 bg-gray-200 dark:bg-gray-800 animate-pulse rounded-xl" />
                            ))
                        ) : leads.length === 0 ? (
                            <div className="col-span-full py-20 text-center">
                                <div className="bg-emerald-50 dark:bg-emerald-950/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <MessageSquare className="w-8 h-8 text-emerald-500" />
                                </div>
                                <h3 className="text-xl font-semibold">No leads found</h3>
                                <p className="text-muted-foreground">Try adjusting your filters or search term.</p>
                            </div>
                        ) : (
                            leads.map((lead) => (
                                <Card key={lead._id} className="overflow-hidden hover:shadow-md transition-shadow border-emerald-100 dark:border-emerald-900/30">
                                    <CardContent className="p-0">
                                        <div className="p-4 border-b bg-emerald-50/50 dark:bg-emerald-950/10 flex justify-between items-start">
                                            <div className="flex items-center gap-3">
                                                <div className="bg-emerald-100 dark:bg-emerald-900/50 p-2 rounded-full">
                                                    <User className="w-5 h-5 text-emerald-600" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-lg">+{lead.userId}</p>
                                                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        {new Date(lead.timestamp).toLocaleString()}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end gap-2">
                                                <Badge className={
                                                    lead.status === 'converted' ? 'bg-blue-500' :
                                                    lead.status === 'complete' ? 'bg-emerald-500' : 'bg-amber-500'
                                                }>
                                                    {lead.status.toUpperCase()}
                                                </Badge>
                                                {lead.chat_mode === 'agent' && (
                                                    <Badge variant="outline" className="text-blue-600 border-blue-600 bg-blue-50 dark:bg-blue-900/20">
                                                        AGENT CHAT
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                        <div className="p-4 space-y-4">
                                            <div>
                                                <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Recent Messages</p>
                                                <div className="space-y-1">
                                                    {lead.messages.slice(-2).map((msg: string, idx: number) => (
                                                        <p key={idx} className="text-sm bg-gray-100 dark:bg-gray-800 p-2 rounded italic truncate">
                                                            "{msg}"
                                                        </p>
                                                    ))}
                                                    {lead.messages.length > 2 && (
                                                        <p className="text-[10px] text-center text-muted-foreground">+{lead.messages.length - 2} more messages</p>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex gap-2 pt-2">
                                                <Button 
                                                    variant="outline" 
                                                    className="flex-1"
                                                    onClick={() => handleViewChat(lead.userId)}
                                                >
                                                    <MessageSquare className="w-4 h-4 mr-2" />
                                                    View Chats
                                                </Button>
                                                {lead.status !== 'converted' && (
                                                    <Button 
                                                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                                                        onClick={() => handleConvert(lead._id)}
                                                    >
                                                        <CheckCircle2 className="w-4 h-4 mr-2" />
                                                        Convert
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <WhatsAppChatModal
                isOpen={isChatOpen}
                onClose={() => setIsChatOpen(false)}
                userId={currentChatUserId}
            />
        </div>
    );
};

export default WhatsappCRM;
