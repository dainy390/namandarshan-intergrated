import { getApiUrl } from "@/utils/api";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RefreshCw, Plus, Search } from "lucide-react";
import LeadFormModal from "./components/LeadFormModal";
import CRMSidebar from "./components/CRMSidebar";
import CRMHeader from "./components/CRMHeader";
import LeadDetailsModal from "./components/LeadDetailsModal";
import MobileBookingCard from "@/components/crm/MobileBookingCard";
import NotesDialog from "@/components/crm/NotesDialog";
import TakeLeadCell from "@/components/crm/TakeLeadCell";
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
        const crmUser = localStorage.getItem("crmUser");
        if (!crmUser) {
            navigate("/crm");
            return;
        }
        setUser(JSON.parse(crmUser));
    }, []);

    useEffect(() => {
        if (user) fetchLeads();
    }, [user, sortConfig]);

    const fetchLeads = async () => {
        setIsLoading(true);
        try {
            // Params for Bookings API
            const bookingParams = new URLSearchParams();
            bookingParams.append("type", "prasadam");

            // Params for Orders API
            const orderParams = new URLSearchParams();

            // Common params
            if (searchTerm) {
                bookingParams.append("search", searchTerm);
                orderParams.append("search", searchTerm);
            }
            if (statusFilter !== "all") {
                bookingParams.append("status", statusFilter);
                orderParams.append("status", statusFilter);
            }
            if (dateRange?.from) {
                bookingParams.append("dateFrom", dateRange.from.toISOString());
                orderParams.append("dateFrom", dateRange.from.toISOString());
            }
            if (dateRange?.to) {
                bookingParams.append("dateTo", dateRange.to.toISOString());
                orderParams.append("dateTo", dateRange.to.toISOString());
            }
            if (sortConfig) {
                const sortVal = `${sortConfig.direction === "desc" ? "-" : ""}${sortConfig.key}`;
                bookingParams.append("sort", sortVal);
                orderParams.append("sort", sortVal);
            }

            // Booking-specific params
            if (assignedToFilter) bookingParams.append("assignedTo", assignedToFilter);

            const headers = {
                "Content-Type": "application/json",
                "x-user-id": user.userId || user.id || user._id
            };

            const [bookingsResponse, ordersResponse] = await Promise.all([
                fetch(getApiUrl(`/api/crm/bookings?${bookingParams}`), { headers }),
                fetch(getApiUrl(`/api/orders?${orderParams}`), { headers })
            ]);

            const bookingsData = await bookingsResponse.json();
            const ordersData = await ordersResponse.json();

            let combinedLeads: any[] = [];

            if (bookingsData.success && Array.isArray(bookingsData.data)) {
                const bookings = bookingsData.data.map((item: any) => ({ ...item, source: 'booking' }));
                combinedLeads = [...combinedLeads, ...bookings];
            } else if (bookingsData.success) {
                console.warn("Bookings success but data is not array:", bookingsData);
            } else {
                console.error("Bookings fetch failed:", bookingsData);
            }

            if (ordersData.success && Array.isArray(ordersData.data)) {
                // Map Order fields to match Booking schema for consistent display
                const orders = ordersData.data.map((item: any) => ({
                    ...item,
                    source: 'order',
                    serviceName: item?.prasadamTitle, // Map title to serviceName
                    bookingDetails: {
                        quantity: item?.quantity,
                        amount: item?.totalAmount
                    }
                }));
                combinedLeads = [...combinedLeads, ...orders];
            } else if (ordersData.success) {
                console.warn("Orders success but data is not array:", ordersData);
            } else {
                console.error("Orders fetch failed:", ordersData);
            }

            // Client-side sort to ensure merged list is ordered
            combinedLeads.sort((a, b) => {
                const dateA = new Date(a.createdAt).getTime();
                const dateB = new Date(b.createdAt).getTime();
                return sortConfig?.direction === 'asc' ? dateA - dateB : dateB - dateA;
            });

            setLeads(combinedLeads as any);

        } catch (error) {
            console.error("Error fetching leads:", error);
            toast({ variant: "destructive", title: "Error", description: "Failed to fetch prasadam orders" });
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("crmUser");
        navigate("/crm");
    };

    const getStatusColor = (status: string) => {
        const colors: any = {
            "new lead": "bg-blue-100 text-blue-800",
            contacted: "bg-purple-100 text-purple-800",
            interested: "bg-green-100 text-green-800",
            converted: "bg-emerald-100 text-emerald-800",
            won: "bg-emerald-100 text-emerald-800",
            lost: "bg-red-100 text-red-800",
            pending: "bg-yellow-100 text-yellow-800",
            confirmed: "bg-green-100 text-green-800",
            shipped: "bg-indigo-100 text-indigo-800",
            delivered: "bg-teal-100 text-teal-800",
            cancelled: "bg-red-100 text-red-800"
        };
        return colors[status?.toLowerCase()] || "bg-gray-100 text-gray-800";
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
        // Find the item to check its source
        const itemToDelete: any = leads.find((l: any) => l._id === id);
        if (!itemToDelete) return;

        const endpoint = itemToDelete.source === 'order'
            ? `/api/orders/${id}`
            : `/api/crm/bookings/${id}`;

        try {
            const response = await fetch(getApiUrl(endpoint), {
                method: "DELETE",
                headers: {
                    "x-user-id": user.userId || user.id || user._id
                }
            });
            if (response.ok) {
                toast({ title: "Success", description: "Entry deleted successfully" });
                fetchLeads();
            } else {
                toast({ title: "Error", description: "Failed to delete entry", variant: "destructive" });
            }
        } catch (error) {
            toast({ title: "Error", description: "Failed to delete entry", variant: "destructive" });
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
                                        <SelectItem value="new lead">New Lead</SelectItem>
                                        <SelectItem value="contacted">Contacted</SelectItem>
                                        <SelectItem value="interested">Interested</SelectItem>
                                        <SelectItem value="converted/won">Converted/Won</SelectItem>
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
                                onEdit={(item) => {
                                    setSelectedLead(item);
                                    setIsFormOpen(true);
                                }}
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
                                    <TableHead onClick={() => handleSort("serviceName")} className="cursor-pointer hover:bg-gray-100">Prasadam{renderSortIcon("serviceName")}</TableHead>
                                    <TableHead>Quantity</TableHead>
                                    <TableHead onClick={() => handleSort("totalAmount")} className="cursor-pointer hover:bg-gray-100">Amount{renderSortIcon("totalAmount")}</TableHead>
                                    <TableHead onClick={() => handleSort("status")} className="cursor-pointer hover:bg-gray-100">Status{renderSortIcon("status")}</TableHead>
                                    <TableHead>Assigned To</TableHead>
                                    <TableHead>Taken Status</TableHead>
                                    <TableHead>Take Lead</TableHead>
                                    <TableHead>Action</TableHead>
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
                                            <TableCell>{lead.bookingDetails?.quantity || lead.quantity || "-"}</TableCell>
                                            <TableCell className="font-semibold">₹{lead.bookingDetails?.amount || lead.totalAmount || 0}</TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(lead.status)}`}>
                                                    {(lead.status || 'new lead').toUpperCase()}
                                                </span>
                                            </TableCell>
                                            <TableCell>{lead.assignedTo || "Unassigned"}</TableCell>
                                            <TableCell>
                                                <TakeLeadCell
                                                    bookingId={lead._id}
                                                    assignedTo={lead.assignedTo}
                                                    onUpdate={fetchLeads}
                                                    type="status"
                                                    endpoint={lead.source === 'order' ? `/api/orders/${lead._id}` : `/api/crm/bookings/${lead._id}`}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <TakeLeadCell
                                                    bookingId={lead._id}
                                                    assignedTo={lead.assignedTo}
                                                    onUpdate={fetchLeads}
                                                    type="action"
                                                    endpoint={lead.source === 'order' ? `/api/orders/${lead._id}` : `/api/crm/bookings/${lead._id}`}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <NotesDialog
                                                    initialNotes={lead.notes}
                                                    bookingId={lead._id}
                                                    onUpdate={fetchLeads}
                                                    endpoint={lead.source === 'order' ? `/api/orders/${lead._id}` : `/api/crm/bookings/${lead._id}`}
                                                    trigger={
                                                        <div className="cursor-pointer hover:bg-gray-100 p-2 rounded max-w-[150px]">
                                                            {lead.notes ? (
                                                                <p className="text-xs truncate">{lead.notes}</p>
                                                            ) : (
                                                                <span className="text-xs text-gray-400 italic">Add notes...</span>
                                                            )}
                                                        </div>
                                                    }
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
                                                        size="sm"
                                                        className="text-purple-600 hover:text-purple-700"
                                                    >
                                                        👁️ View
                                                    </Button>
                                                    <Button
                                                        onClick={() => {
                                                            setSelectedLead(lead);
                                                            setIsFormOpen(true);
                                                        }}
                                                        variant="outline"
                                                        size="sm"
                                                    >
                                                        Edit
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
                                setIsDetailsOpen(false);
                                setViewLead(null);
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
