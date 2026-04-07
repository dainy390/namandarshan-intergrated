import { getApiUrl, readJsonResponse } from "@/utils/api";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { RefreshCw, Search, ListFilter, Download } from "lucide-react";
import AllLeadsTable from "./components/AllLeadsTable";
import LeadFormModal from "./components/LeadFormModal";
import CRMSidebar from "./components/CRMSidebar";
import CRMHeader from "./components/CRMHeader";
import LeadDetailsModal from "./components/LeadDetailsModal";
import { useSidebar } from "@/hooks/useSidebar";
import { DateRangeFilter } from "./components/DateRangeFilter";
import { DateRange } from "react-day-picker";
import { getCRMHeaders, getCRMUser } from "@/utils/crm";
import { useSocket } from "@/context/SocketContext";
import { LeadAlertPopup } from "@/components/crm/LeadAlertPopup";

const AllLeadsCRM = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [user, setUser] = useState<any>(null);
    const [leads, setLeads] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [typeFilter, setTypeFilter] = useState("all");
    const [assignedToFilter, setAssignedToFilter] = useState("");
    const [dateRange, setDateRange] = useState<DateRange | undefined>();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedLead, setSelectedLead] = useState<any>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [viewLead, setViewLead] = useState<any>(null);
    const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebar();
    const { socket } = useSocket();
    const [isSyncing, setIsSyncing] = useState(false);

    // Pagination state
    const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 50, pages: 1 });

    useEffect(() => {
        const crmUser = getCRMUser();
        if (!crmUser) {
            navigate("/crm");
            return;
        }
        setUser(crmUser);
    }, [navigate]);

    const fetchAllLeads = async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            if (searchTerm) params.append("search", searchTerm);
            if (statusFilter !== "all") params.append("status", statusFilter);
            if (typeFilter !== "all") params.append("type", typeFilter);
            if (assignedToFilter) params.append("assignedTo", assignedToFilter);
            if (dateRange?.from) params.append("dateFrom", dateRange.from.toISOString());
            if (dateRange?.to) params.append("dateTo", dateRange.to.toISOString());

            // Set a higher limit for "All Leads" to show more data since we merge manually
            params.append("limit", "100");

            const headers = getCRMHeaders(user, true);

            const response = await fetch(getApiUrl(`/api/crm/consolidated?${params}`), { 
                headers: getCRMHeaders(user, true) 
            });

            const data = await readJsonResponse(response);
            
            if (data.success && Array.isArray(data.data)) {
                setLeads(data.data);
                setPagination(data.pagination);
            } else {
                throw new Error(data.message || "Failed to fetch consolidated leads");
            }

        } catch (error) {
            console.error("Error fetching all leads:", error);
            toast({ variant: "destructive", title: "Error", description: "Failed to fetch consolidated leads" });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchAllLeads();
            // Automatically trigger sync on refresh/load
            handleBulkMerge();
        }
    }, [user]);

    // Keep selected lead in sync with fetched data for auto-update
    useEffect(() => {
        if (leads.length > 0) {
            if (selectedLead) {
                const updated = leads.find((l: any) => l._id === selectedLead._id || l.leadId === selectedLead.leadId);
                if (updated) setSelectedLead(updated);
            }
            if (viewLead) {
                const updated = leads.find((l: any) => l._id === viewLead._id || l.leadId === viewLead.leadId);
                if (updated) setViewLead(updated);
            }
        }
    }, [leads]);

    // Socket listener for real-time lead updates
    useEffect(() => {
        const handleRefreshLeads = () => {
            console.log("[AllLeadsCRM] Refreshing leads due to custom event...");
            fetchAllLeads();
        };

        window.addEventListener("crm_refresh_leads", handleRefreshLeads);
        return () => {
            window.removeEventListener("crm_refresh_leads", handleRefreshLeads);
        };
    }, [user]);

    const handleExportCSV = async () => {
        try {
            const params = new URLSearchParams();
            if (searchTerm) params.append("search", searchTerm);
            if (statusFilter !== "all") params.append("status", statusFilter);
            if (typeFilter !== "all") params.append("type", typeFilter);
            if (assignedToFilter) params.append("assignedTo", assignedToFilter);
            if (dateRange?.from) params.append("dateFrom", dateRange.from.toISOString());
            if (dateRange?.to) params.append("dateTo", dateRange.to.toISOString());

            const response = await fetch(getApiUrl(`/api/crm/bookings/export?${params}`), {
                headers: getCRMHeaders(user)
            });

            if (!response.ok) throw new Error('Export failed');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `all-leads-${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Export error:', error);
            toast({
                variant: "destructive",
                title: "Export Failed",
                description: "Could not download CSV file"
            });
        }
    };

    const handleBulkMerge = async () => {
        setIsSyncing(true);
        try {
            const response = await fetch(getApiUrl('/api/crm/whatsapp/bulk-sync'), {
                method: 'POST',
                headers: getCRMHeaders(user)
            });
            const data = await readJsonResponse(response);
            if (data.success) {
                toast({
                    title: "Sync Complete",
                    description: `Processed ${data.count || 0} leads from WhatsApp.`,
                });
                fetchAllLeads();
            } else {
                throw new Error(data.message || 'Sync failed');
            }
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Sync Error",
                description: error.message
            });
        } finally {
            setIsSyncing(false);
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
                    filters={{
                        searchTerm,
                        statusFilter,
                        typeFilter,
                        assignedToFilter,
                        dateRange: dateRange ? { from: dateRange.from, to: dateRange.to } : null
                    }}
                />
            )}

            <div className={`transition-all duration-300 ${isSidebarOpen ? "lg:pl-64" : "lg:pl-0"}`}>
                <CRMHeader toggleSidebar={toggleSidebar} user={user} />

                <div className="bg-gradient-to-r from-orange-600 to-amber-500 text-white p-6 shadow-lg">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold flex items-center gap-2">
                                <ListFilter className="w-8 h-8" />
                                All Leads CRM
                            </h1>
                            <p className="text-orange-100 opacity-90 mt-1">Consolidated view of all services: Darshan, Puja, Astro, Prasadam, etc.</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <Button
                                onClick={handleBulkMerge}
                                disabled={isSyncing || isLoading}
                                variant="outline"
                                className="bg-white/10 hover:bg-white/20 border-white/30 text-white backdrop-blur-sm"
                            >
                                <RefreshCw className={`w-4 h-4 mr-2 ${isSyncing ? "animate-spin" : ""}`} />
                                Merge WhatsApp Leads
                            </Button>
                            <Button
                                onClick={fetchAllLeads}
                                disabled={isLoading || isSyncing}
                                variant="secondary"
                                className="bg-white/20 hover:bg-white/30 border-none text-white backdrop-blur-sm"
                            >
                                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                                Refresh Data
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="p-4 md:p-6 space-y-6">
                    {/* Filters Section */}
                    <div className="bg-white dark:bg-card rounded-xl shadow-sm border p-4 md:p-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input
                                    placeholder="Search Name, Email, Mobile..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>

                            <Select value={typeFilter} onValueChange={setTypeFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Service Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Services</SelectItem>
                                    <SelectItem value="darshan">Darshan</SelectItem>
                                    <SelectItem value="puja">Puja</SelectItem>
                                    <SelectItem value="prasadam">Prasadam</SelectItem>
                                    <SelectItem value="astro">Astro</SelectItem>
                                    <SelectItem value="chadhawa">Chadhawa</SelectItem>
                                    <SelectItem value="yatra">Yatra</SelectItem>
                                </SelectContent>
                            </Select>

                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="new">New</SelectItem>
                                    <SelectItem value="contacted">Contacted</SelectItem>
                                    <SelectItem value="follow-up">Follow-up</SelectItem>
                                    <SelectItem value="converted">Converted</SelectItem>
                                    <SelectItem value="won">Won</SelectItem>
                                    <SelectItem value="lost">Lost</SelectItem>
                                    <SelectItem value="cancelled">Cancelled</SelectItem>
                                </SelectContent>
                            </Select>

                            <Input
                                placeholder="Assigned To..."
                                value={assignedToFilter}
                                onChange={(e) => setAssignedToFilter(e.target.value)}
                            />

                            <div className="lg:col-span-1">
                                <DateRangeFilter date={dateRange} setDate={setDateRange} className="w-full" />
                            </div>

                            <Button onClick={fetchAllLeads} className="bg-orange-600 hover:bg-orange-700 w-full sm:w-auto">
                                <Search className="w-4 h-4 mr-2" /> Search
                            </Button>
                            <Button variant="outline" onClick={handleExportCSV} className="w-full sm:w-auto">
                                <Download className="w-4 h-4 mr-2" />
                                Export CSV
                            </Button>
                        </div>
                    </div>

                    {/* Table Section */}
                    {isLoading && leads.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 animate-pulse">
                            <RefreshCw className="w-12 h-12 text-orange-400 animate-spin mb-4" />
                            <p className="text-gray-500 font-medium">Fetching leads from all services...</p>
                        </div>
                    ) : (
                        <AllLeadsTable
                            leads={leads}
                            onRefresh={fetchAllLeads}
                            onEdit={(lead) => {
                                setSelectedLead(lead);
                                setIsFormOpen(true);
                            }}
                            onView={(lead) => {
                                setViewLead(lead);
                                setIsDetailsOpen(true);
                            }}
                            user={user}
                            pagination={pagination}
                        />
                    )}
                </div>

                <LeadAlertPopup />

                {isFormOpen && (
                    <LeadFormModal
                        isOpen={isFormOpen}
                        onClose={() => {
                            setIsFormOpen(false);
                            setSelectedLead(null);
                        }}
                        onSuccess={() => {
                            setIsFormOpen(false);
                            setSelectedLead(null);
                            fetchAllLeads();
                        }}
                        lead={selectedLead}
                        serviceType={selectedLead?.type || "darshan"}
                        endpoint={selectedLead?.source === 'order' ? '/api/orders' : '/api/crm/bookings'}
                    />
                )}

                {isDetailsOpen && viewLead && (
                    <LeadDetailsModal
                        isOpen={isDetailsOpen}
                        onClose={() => {
                            setIsDetailsOpen(false);
                            setViewLead(null);
                        }}
                        lead={viewLead}
                        onUpdate={() => {
                            fetchAllLeads();
                        }}
                    />
                )}
            </div>
        </div>
    );
};

export default AllLeadsCRM;
