import { getApiUrl, readJsonResponse } from "@/utils/api";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, RefreshCw, Download, Plus, Search, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
import { useNavigate } from "react-router-dom";
import { useSidebar } from "@/hooks/useSidebar";

import { DateRangeFilter } from "./components/DateRangeFilter";
import { DateRange } from "react-day-picker";
import { getCRMHeaders, getCRMUser } from "@/utils/crm";

const AstroCRM = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [user, setUser] = useState<any>(null);
    const [consultations, setConsultations] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [assignedToFilter, setAssignedToFilter] = useState("");
    const [dateRange, setDateRange] = useState<DateRange | undefined>();
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" } | null>({ key: "createdAt", direction: "desc" });
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [autoRefresh, setAutoRefresh] = useState(true);
    const [refreshInterval, setRefreshInterval] = useState(30);
    const [countdown, setCountdown] = useState(30);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [selectedLead, setSelectedLead] = useState(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebar();

    useEffect(() => {
        const crmUser = getCRMUser();
        if (!crmUser) {
            navigate("/crm");
            return;
        }
        setUser(crmUser);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("crmUser");
        navigate("/crm");
    };

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            params.append("type", "astro");
            if (searchTerm) params.append("search", searchTerm);
            if (statusFilter !== "all") params.append("status", statusFilter);
            if (assignedToFilter) params.append("assignedTo", assignedToFilter);
            if (dateRange?.from) params.append("dateFrom", dateRange.from.toISOString());
            if (dateRange?.to) params.append("dateTo", dateRange.to.toISOString());
            if (sortConfig) {
                params.append("sort", `${sortConfig.direction === "desc" ? "-" : ""}${sortConfig.key}`);
            }
            const response = await fetch(getApiUrl(`/api/crm/bookings?${params}`), {
                headers: getCRMHeaders(user),
            });
            const data = await readJsonResponse(response);
            if (data.success) {
                setConsultations(data.data);
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: data.message || "Failed to fetch leads",
                });
            }
        } catch (error) {
            console.error("Error fetching leads:", error);
            toast({ variant: "destructive", title: "Error", description: "Failed to fetch leads" });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { if (user) fetchData(); }, [user, sortConfig]); // Refetch on sort change
    useEffect(() => {
        if (!autoRefresh) return;
        const timer = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    fetchData();
                    return refreshInterval;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [autoRefresh, refreshInterval]);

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

    const handleExportCSV = async () => {
        try {
            const params = new URLSearchParams();
            params.append("type", "astro");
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
            a.download = `astro-leads-${new Date().toISOString().split('T')[0]}.csv`;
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

    const handleDelete = async (id: string) => {
        try {
            const response = await fetch(getApiUrl(`/api/crm/bookings/${id}`), {
                method: "DELETE",
                headers: getCRMHeaders(user),
            });
            if (response.ok) {
                toast({ title: "Success", description: "Booking deleted successfully" });
                fetchData();
            } else {
                toast({ title: "Error", description: "Failed to delete booking", variant: "destructive" });
            }
        } catch (error) {
            toast({ title: "Error", description: "Failed to delete booking", variant: "destructive" });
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
                <div className="bg-gradient-to-r from-purple-600 to-purple-500 text-white p-6">
                    <div>
                        <h1 className="text-3xl font-bold">⭐ Astro CRM</h1>
                        <p className="text-purple-100">Manage astrology consultations</p>
                    </div>
                </div>

                <div className="p-4 md:p-6">
                    <div className="bg-white rounded-lg shadow p-4 mb-6">
                        <div className="flex flex-col md:grid md:grid-cols-4 gap-4 mb-4">
                            <div className="relative w-full">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 w-full" />
                            </div>
                            <div className="w-full">
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger className="w-full"><SelectValue placeholder="All Status" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="new">New</SelectItem>
                                        <SelectItem value="scheduled">Scheduled</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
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
                            <Button onClick={fetchData} className="bg-purple-600 hover:bg-purple-700 w-full"><Search className="w-4 h-4 mr-2" />Filter</Button>
                            <Button variant="outline" onClick={handleExportCSV} className="w-full">
                                <Download className="w-4 h-4 mr-2" />
                                Export CSV
                            </Button>
                            <Button onClick={() => setIsFormOpen(true)} className="bg-green-600 hover:bg-green-700 w-full"><Plus className="w-4 h-4 mr-2" />Add Consultation</Button>
                        </div>

                        <div className="flex flex-col md:flex-row items-center justify-between border-t pt-4 gap-4">
                            <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
                                <label className="flex items-center gap-2">
                                    <input type="checkbox" checked={autoRefresh} onChange={(e) => { setAutoRefresh(e.target.checked); if (e.target.checked) setCountdown(refreshInterval); }} className="w-4 h-4" />
                                    <span className="text-sm font-medium">Auto-refresh</span>
                                </label>
                                <Select value={refreshInterval.toString()} onValueChange={(val) => { setRefreshInterval(parseInt(val)); setCountdown(parseInt(val)); }} disabled={!autoRefresh}>
                                    <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                                    <SelectContent><SelectItem value="15">15s</SelectItem><SelectItem value="30">30s</SelectItem><SelectItem value="60">60s</SelectItem></SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                                {autoRefresh && <span className="text-sm text-gray-600 whitespace-nowrap">Next refresh in {countdown}s</span>}
                                <Button onClick={fetchData} disabled={isLoading} variant="outline" size="sm" className="w-full md:w-auto">
                                    <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />Refresh
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Mobile View */}
                    <div className="block md:hidden">
                        {consultations.map((item: any) => (
                            <MobileBookingCard
                                key={item._id}
                                item={item}
                                onView={(item) => {
                                    setSelectedLead(item);
                                    setIsDetailsOpen(true);
                                }}
                                onRefresh={fetchData}
                                setDeletingId={setDeletingId}
                            />
                        ))}
                    </div>

                    <div className="hidden md:block bg-white rounded-lg shadow overflow-hidden overflow-x-auto">
                        {consultations.length === 0 ? (
                            <div className="p-12 text-center">
                                <p className="text-gray-500 text-lg">No consultations found</p>
                                <p className="text-gray-400 text-sm mt-2">Click "Add Consultation" to create one</p>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-gray-50">
                                        <TableHead onClick={() => handleSort("leadId")} className="cursor-pointer hover:bg-gray-100">ID{renderSortIcon("leadId")}</TableHead>
                                        <TableHead onClick={() => handleSort("createdAt")} className="cursor-pointer hover:bg-gray-100">CREATED AT{renderSortIcon("createdAt")}</TableHead>
                                        <TableHead onClick={() => handleSort("userDetails.name")} className="cursor-pointer hover:bg-gray-100">CLIENT NAME{renderSortIcon("userDetails.name")}</TableHead>
                                        <TableHead onClick={() => handleSort("userDetails.email")} className="cursor-pointer hover:bg-gray-100">EMAIL{renderSortIcon("userDetails.email")}</TableHead>
                                        <TableHead>MOBILE</TableHead>
                                        <TableHead onClick={() => handleSort("serviceName")} className="cursor-pointer hover:bg-gray-100">CONSULTATION TYPE{renderSortIcon("serviceName")}</TableHead>
                                        <TableHead onClick={() => handleSort("bookingDetails.date")} className="cursor-pointer hover:bg-gray-100">SCHEDULED DATE{renderSortIcon("bookingDetails.date")}</TableHead>
                                        <TableHead onClick={() => handleSort("nextAction.actionDate")} className="cursor-pointer hover:bg-gray-100">NEXT ACTION{renderSortIcon("nextAction.actionDate")}</TableHead>
                                        <TableHead onClick={() => handleSort("status")} className="cursor-pointer hover:bg-gray-100">STATUS{renderSortIcon("status")}</TableHead>
                                        <TableHead>TAKE LEAD / ASSIGNED TO</TableHead>

                                        <TableHead>ACTIONS</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {consultations.map((item: any) => (
                                        <TableRow key={item._id} className="hover:bg-gray-50 cursor-pointer" onClick={() => { setSelectedItem(item); setIsFormOpen(true); }}>
                                            <TableCell className="font-medium">{item._id?.substring(0, 8)}...</TableCell>
                                            <TableCell className="text-xs text-gray-500">
                                                {item.createdAt ? new Date(item.createdAt).toLocaleString("en-IN") : "-"}
                                            </TableCell>
                                            <TableCell>{item.userDetails?.name || "-"}</TableCell>
                                            <TableCell>{item.userDetails?.email || "-"}</TableCell>
                                            <TableCell>📱 {item.userDetails?.whatsapp || item.userDetails?.mobile || "-"}</TableCell>
                                            <TableCell>{item.serviceName || "Astro Consultation"}</TableCell>
                                            <TableCell>{item.bookingDetails?.date ? new Date(item.bookingDetails.date).toLocaleDateString("en-IN") : (item.createdAt ? new Date(item.createdAt).toLocaleDateString("en-IN") : "-")}</TableCell>
                                            <TableCell>
                                                {item.nextAction?.actionDate ? (
                                                    <div className="text-sm">
                                                        <div className="font-medium text-blue-600">{new Date(item.nextAction.actionDate).toLocaleDateString("en-IN")}</div>
                                                        <div className="text-xs text-gray-500 capitalize">{item.nextAction.actionType?.replace('-', ' ')}</div>
                                                        {(item.nextAction?.notes || item.notes) && (
                                                            <div className="text-xs text-gray-600 mt-1 italic line-clamp-2" title={item.nextAction?.notes || item.notes}>
                                                                {item.nextAction?.notes || item.notes}
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-sm text-gray-400">-</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${item.status === 'completed' ? 'bg-green-100 text-green-800' : item.status === 'confirmed' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                    {(item.status || 'pending').toUpperCase()}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <TakeLeadCell
                                                    bookingId={item._id}
                                                    assignedTo={item.assignedTo}
                                                    performanceOwnerUserId={item.performanceOwnerUserId}
                                                    onUpdate={fetchData}
                                                    type="merged"
                                                />
                                            </TableCell>

                                            <TableCell>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedLead(item);
                                                        setIsDetailsOpen(true);
                                                    }}
                                                    className="text-purple-600 hover:text-purple-700"
                                                    title="View Details"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </div>

                    {isFormOpen && (
                        <LeadFormModal
                            isOpen={isFormOpen}
                            onClose={() => { setIsFormOpen(false); setSelectedItem(null); }}
                            onSuccess={() => { setIsFormOpen(false); setSelectedItem(null); fetchData(); }}
                            lead={selectedItem}
                            serviceType="astro"
                            title="Astrology Consultation"
                            serviceOptions={["Horoscope Reading", "Kundli Matching", "Muhurat Selection", "Vastu Consultation", "Gemstone Recommendation"]}
                        />
                    )}

                    {/* Lead Details Modal */}
                    {isDetailsOpen && selectedLead && (
                        <LeadDetailsModal
                            isOpen={isDetailsOpen}
                            onClose={() => {
                                setIsDetailsOpen(false);
                                setSelectedLead(null);
                            }}
                            lead={selectedLead}
                            onUpdate={() => {
                                fetchData();
                                setIsDetailsOpen(false);
                                setSelectedLead(null);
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
                                    This action cannot be undone. This will permanently delete the consultation.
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

export default AstroCRM;
