import { getApiUrl, readJsonResponse } from "@/utils/api";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RefreshCw, Plus, Search, Download, Eye } from "lucide-react";
import LeadFormModal from "./components/LeadFormModal";
import CRMSidebar from "./components/CRMSidebar";
import CRMHeader from "./components/CRMHeader";
import LeadDetailsModal from "./components/LeadDetailsModal";
import MobileBookingCard from "@/components/crm/MobileBookingCard";
import NotesDialog from "@/components/crm/NotesDialog";
import TakeLeadCell from "@/components/crm/TakeLeadCell";
import NextActionCell from "@/components/crm/NextActionCell";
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

import { useSidebar } from "@/hooks/useSidebar";

import { DateRangeFilter } from "./components/DateRangeFilter";
import { DateRange } from "react-day-picker";
import { getCRMHeaders, getCRMUser } from "@/utils/crm";

const PrasadamCRM = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [user, setUser] = useState<any>(null);
    const [leads, setLeads] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedLead, setSelectedLead] = useState(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [viewLead, setViewLead] = useState(null);
    const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebar();

    // Auto-refresh state
    const [autoRefresh, setAutoRefresh] = useState(true);
    const [refreshInterval, setRefreshInterval] = useState(30);
    const [countdown, setCountdown] = useState(30);
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" } | null>({ key: "createdAt", direction: "desc" });
    const [assignedToFilter, setAssignedToFilter] = useState("");
    const [dateRange, setDateRange] = useState<DateRange | undefined>();
    const [deletingId, setDeletingId] = useState<string | null>(null);

    useEffect(() => {
        const crmUser = getCRMUser();
        if (!crmUser) {
            navigate("/crm");
            return;
        }
        setUser(crmUser);
    }, []);

    useEffect(() => {
        if (user) fetchLeads();
    }, [user, sortConfig]);

    // Keep selected lead in sync with fetched data for auto-update
    useEffect(() => {
        if (selectedLead) {
            const updated = leads.find((l: any) => l._id === selectedLead._id || l.leadId === selectedLead.leadId);
            if (updated) setSelectedLead(updated);
        }
        if (viewLead) {
            const updated = leads.find((l: any) => l._id === viewLead._id || l.leadId === viewLead.leadId);
            if (updated) setViewLead(updated);
        }
    }, [leads]);

    const fetchLeads = async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            params.append("type", "prasadam");
            if (searchTerm) params.append("search", searchTerm);
            if (statusFilter !== "all") params.append("status", statusFilter);
            if (assignedToFilter) params.append("assignedTo", assignedToFilter);
            if (dateRange?.from) params.append("dateFrom", dateRange.from.toISOString());
            if (dateRange?.to) params.append("dateTo", dateRange.to.toISOString());
            if (sortConfig) {
                params.append("sort", `${sortConfig.direction === "desc" ? "-" : ""}${sortConfig.key}`);
            }

            // Fetch from BOTH endpoints
            const headers = getCRMHeaders(user, true);

            const [ordersRes, bookingsRes] = await Promise.allSettled([
                fetch(getApiUrl(`/api/orders?${params}`), { headers }),
                fetch(getApiUrl(`/api/crm/bookings?${params}`), { headers })
            ]);

            let mergedLeads: any[] = [];

            // Process Orders
            if (ordersRes.status === 'fulfilled' && ordersRes.value.ok) {
                const ordersData = await readJsonResponse(ordersRes.value);
                if (ordersData.success && Array.isArray(ordersData.data)) {
                    mergedLeads = [...mergedLeads, ...ordersData.data.map((item: any) => ({ ...item, source: 'order' }))];
                }
            }

            // Process Bookings
            if (bookingsRes.status === 'fulfilled' && bookingsRes.value.ok) {
                const bookingsData = await readJsonResponse(bookingsRes.value);
                if (bookingsData.success && Array.isArray(bookingsData.data)) {
                    mergedLeads = [...mergedLeads, ...bookingsData.data.map((item: any) => ({ ...item, source: 'booking' }))];
                }
            }

            // Client-side sort because we merged two paginated sources (simplified)
            // Ideally backend should handle this, but for now we merge and sort.
            if (sortConfig) {
                mergedLeads.sort((a, b) => {
                    const aValue = sortConfig.key.split('.').reduce((o, i) => o?.[i], a);
                    const bValue = sortConfig.key.split('.').reduce((o, i) => o?.[i], b);

                    if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
                    if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
                    return 0;
                });
            }

            setLeads(mergedLeads as any);

        } catch (error) {
            console.error("Error fetching leads:", error);
            toast({ variant: "destructive", title: "Error", description: "Failed to fetch prasadam data" });
        } finally {
            setIsLoading(false);
        }
    };

    const handleExportCSV = async () => {
        try {
            const params = new URLSearchParams();
            params.append("type", "prasadam");
            if (searchTerm) params.append("search", searchTerm);
            if (statusFilter !== "all") params.append("status", statusFilter);
            if (assignedToFilter) params.append("assignedTo", assignedToFilter);
            if (dateRange?.from) params.append("dateFrom", dateRange.from.toISOString());
            if (dateRange?.to) params.append("dateTo", dateRange.to.toISOString());
            if (sortConfig) {
                params.append("sort", `${sortConfig.direction === "desc" ? "-" : ""}${sortConfig.key}`);
            }

            const response = await fetch(getApiUrl(`/api/crm/bookings/export?${params}`), {
                headers: getCRMHeaders(user)
            });

            if (!response.ok) throw new Error('Export failed');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `prasadam-leads-${new Date().toISOString().split('T')[0]}.csv`;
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

    const handleLogout = () => {
        localStorage.removeItem("crmUser");
        navigate("/crm");
    };

    const getStatusColor = (status: string) => {
        const colors: any = {
            pending: "bg-blue-100 text-blue-800",
            confirmed: "bg-yellow-100 text-yellow-800",
            shipped: "bg-purple-100 text-purple-800",
            delivered: "bg-green-100 text-green-800",
            cancelled: "bg-red-100 text-red-800"
        };
        return colors[status] || "bg-gray-100 text-gray-800";
    };

    const handleSort = (key: string) => {
        setSortConfig((current) => {
            if (current?.key === key) {
                return { key, direction: current.direction === "asc" ? "desc" : "asc" };
            }
            return { key, direction: "desc" };
        });
    };

    const renderSortIcon = (key: string) => {
        if (!sortConfig || sortConfig.key !== key) return null;
        return sortConfig.direction === "asc" ? " ↑" : " ↓";
    };

    const handleDelete = async (id: string) => {
        const itemToDelete = leads.find((l: any) => l._id === id);
        const endpoint = itemToDelete?.['source'] === 'order'
            ? `/api/orders/${id}`
            : `/api/crm/bookings/${id}`; // Changed from /bookings/${id} to /api/crm/bookings/${id} to capture correct route

        try {
            const response = await fetch(getApiUrl(endpoint), {
                method: "DELETE",
                headers: {
                    ...getCRMHeaders(user)
                }
            });
            if (response.ok) {
                toast({ title: "Success", description: "Item deleted successfully" });
                fetchLeads();
            } else {
                toast({ title: "Error", description: "Failed to delete item", variant: "destructive" });
            }
        } catch (error) {
            toast({ title: "Error", description: "Failed to delete item", variant: "destructive" });
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {user && (
                <CRMSidebar
                    user={user}
                    onLogout={handleLogout}
                    isOpen={isSidebarOpen}
                    onToggle={toggleSidebar}
                />
            )}

            <div className={`transition-all duration-300 ${isSidebarOpen ? "lg:pl-64" : "lg:pl-0"}`}>
                <CRMHeader toggleSidebar={toggleSidebar} user={user} />
                <div className="bg-gradient-to-r from-lime-600 to-lime-500 text-white p-6">
                    <div>
                        <h1 className="text-3xl font-bold">🍜 Prasadam CRM</h1>
                        <p className="text-lime-100">Manage prasadam orders and deliveries</p>
                    </div>
                </div>

                <div className="p-4 md:p-6">
                    <div className="bg-white rounded-lg shadow p-4 mb-6">
                        <div className="flex flex-col md:grid md:grid-cols-4 gap-4">
                            <div className="relative w-full">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    placeholder="Search..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10 w-full"
                                />
                            </div>
                            <div className="w-full">
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="All Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="confirmed">Confirmed</SelectItem>
                                        <SelectItem value="shipped">Shipped</SelectItem>
                                        <SelectItem value="delivered">Delivered</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <Input
                                placeholder="Assigned To..."
                                value={assignedToFilter}
                                onChange={(e) => setAssignedToFilter(e.target.value)}
                                className="bg-white w-full"
                            />
                            <div className="w-full">
                                <DateRangeFilter date={dateRange} setDate={setDateRange} className="bg-white w-full" />
                            </div>
                            <Button onClick={fetchLeads} disabled={isLoading} className="bg-lime-600 hover:bg-lime-700 w-full">
                                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                                {isLoading ? "Loading..." : "Search"}
                            </Button>
                            <Button variant="outline" onClick={handleExportCSV} className="w-full">
                                <Download className="w-4 h-4 mr-2" />
                                Export CSV
                            </Button>
                            <Button onClick={() => setIsFormOpen(true)} className="bg-green-600 hover:bg-green-700 w-full">
                                <Plus className="w-4 h-4 mr-2" />
                                Add Prasadam
                            </Button>
                        </div>
                    </div>

                    {/* Mobile View */}
                    <div className="block md:hidden">
                        {leads.map((lead: any) => (
                            <MobileBookingCard
                                key={lead._id}
                                item={lead}
                                onView={(item) => {
                                    setViewLead(item);
                                    setIsDetailsOpen(true);
                                }}
                                onRefresh={fetchLeads}
                                setDeletingId={setDeletingId}
                            />
                        ))}
                    </div>

                    <div className="hidden md:block bg-white rounded-lg shadow overflow-hidden overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead onClick={() => handleSort("_id")} className="cursor-pointer hover:bg-gray-100">ID{renderSortIcon("_id")}</TableHead>
                                    <TableHead onClick={() => handleSort("createdAt")} className="cursor-pointer hover:bg-gray-100">CREATED AT{renderSortIcon("createdAt")}</TableHead>
                                    <TableHead onClick={() => handleSort("userDetails.name")} className="cursor-pointer hover:bg-gray-100">Name{renderSortIcon("userDetails.name")}</TableHead>
                                    <TableHead>Mobile</TableHead>
                                    <TableHead onClick={() => handleSort("prasadamTitle")} className="cursor-pointer hover:bg-gray-100">Prasadam{renderSortIcon("prasadamTitle")}</TableHead>
                                    <TableHead>Quantity</TableHead>
                                    <TableHead onClick={() => handleSort("totalAmount")} className="cursor-pointer hover:bg-gray-100">Amount{renderSortIcon("totalAmount")}</TableHead>
                                    <TableHead onClick={() => handleSort("status")} className="cursor-pointer hover:bg-gray-100">Status{renderSortIcon("status")}</TableHead>
                                    <TableHead>Next Action</TableHead>
                                    <TableHead>Take Lead / Assigned To</TableHead>

                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {leads.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={13} className="text-center text-gray-500 py-8">
                                            No prasadam orders found. Click "Add Prasadam" to create one.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    leads.map((lead: any) => (
                                        <TableRow key={lead._id}>
                                            <TableCell className="font-mono text-sm">{lead._id?.substring(0, 8)}...</TableCell>
                                            <TableCell className="text-xs text-gray-500">
                                                {lead.createdAt ? new Date(lead.createdAt).toLocaleString("en-IN") : "-"}
                                            </TableCell>
                                            <TableCell className="font-medium">{lead.userDetails?.name || "N/A"}</TableCell>
                                            <TableCell>{lead.userDetails?.mobile || lead.userDetails?.whatsapp || "N/A"}</TableCell>
                                            <TableCell>{lead.serviceName || lead.prasadamTitle || "N/A"}</TableCell>
                                            <TableCell>{lead.bookingDetails?.quantity || lead.quantity || "1"}</TableCell>
                                            <TableCell className="font-semibold">₹{lead.bookingDetails?.amount || lead.totalAmount || 0}</TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(lead.status)}`}>
                                                    {(lead.status || 'pending').toUpperCase()}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <NextActionCell
                                                    date={lead.nextAction?.actionDate}
                                                    actionType={lead.nextAction?.actionType}
                                                    notes={lead.nextAction?.notes || lead.notes}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <TakeLeadCell
                                                    bookingId={lead._id}
                                                    assignedTo={lead.assignedTo}
                                                    performanceOwnerUserId={lead.performanceOwnerUserId}
                                                    onUpdate={fetchLeads}
                                                    type="merged"
                                                    leadName={lead.userDetails?.name}
                                                    serviceType={lead.serviceName || lead.prasadamTitle || "Prasadam Order"}
                                                    bookingType={lead.source || "Website"}
                                                    contactNumber={lead.userDetails?.mobile || lead.userDetails?.whatsapp}
                                                    currentStatus={lead.status}
                                                    modelType="booking"
                                                    endpoint={lead.source === 'order' ? `/api/orders/${lead._id}` : `/api/crm/bookings/${lead._id}`}
                                                />
                                            </TableCell>


                                            <TableCell>
                                                    <div className="flex gap-2">
                                                        <Button
                                                            onClick={() => {
                                                                setViewLead(lead);
                                                                setIsDetailsOpen(true);
                                                            }}
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-purple-600 hover:text-purple-700"
                                                            title="View Details"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>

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
                                fetchLeads();
                            }}
                            lead={selectedLead}
                            serviceType="prasadam"
                            title="Prasadam Order"
                            serviceOptions={["Tirupati Laddu", "Temple Modak", "Panchamrit", "Kheer Prasad", "Mixed Prasadam", "Festival Special", "Custom Prasadam"]}
                            endpoint={selectedLead?.source === 'order' ? '/api/orders' : '/api/crm/bookings'}
                        />
                    )}

                    {/* Lead Details Modal */}
                    {isDetailsOpen && viewLead && (
                        <LeadDetailsModal
                            isOpen={isDetailsOpen}
                            onClose={() => {
                                setIsDetailsOpen(false);
                                setViewLead(null);
                            }}
                            lead={viewLead}
                            onUpdate={() => {
                                fetchLeads();
                            }}
                        />
                    )}

                    {/* Delete Confirmation Dialog */}
                    <AlertDialog
                        open={!!deletingId}
                        onOpenChange={(open) => !open && setDeletingId(null)}
                    >
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the prasadam order.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                    onClick={() => deletingId && handleDelete(deletingId)}
                                    className="bg-red-600 hover:bg-red-700"
                                >
                                    Delete
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </div>
        </div>
    );
};

export default PrasadamCRM;
