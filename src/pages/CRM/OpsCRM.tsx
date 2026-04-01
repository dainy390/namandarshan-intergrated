import { getApiUrl, readJsonResponse } from "@/utils/api";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, RefreshCw, Plus, Search, Upload, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import OpsTable from "./components/OpsTable";
import OpsFormModal from "./components/OpsFormModal";
import CSVImportModal from "./components/CSVImportModal";
import OpsSidebar from "./components/OpsSidebar";
import CRMHeader from "./components/CRMHeader";
import LeadDetailsModal from "./components/LeadDetailsModal";
import { useNavigate } from "react-router-dom";
import { useSidebar } from "@/hooks/useSidebar";

import { DateRangeFilter } from "./components/DateRangeFilter";
import { DateRange } from "react-day-picker";
import { getCRMHeaders } from "@/utils/crm";

const OpsCRM = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [user, setUser] = useState<any>(null);
    const [fulfillments, setFulfillments] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [isImportOpen, setIsImportOpen] = useState(false);
    const [autoRefresh, setAutoRefresh] = useState(true);
    const [refreshInterval, setRefreshInterval] = useState(30);
    const [countdown, setCountdown] = useState(30);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [viewLead, setViewLead] = useState(null);
    const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebar("opsSidebarOpen");
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" } | null>({ key: "createdAt", direction: "desc" });
    const [assignedToFilter, setAssignedToFilter] = useState("");
    const [dateRange, setDateRange] = useState<DateRange | undefined>();

    const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, pages: 1 });

    useEffect(() => {
        const opsUser = localStorage.getItem("opsUser");
        if (!opsUser) {
            navigate("/ops/login");
            return;
        }
        setUser(JSON.parse(opsUser));
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("opsUser");
        navigate("/ops/login");
    };

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            // OPS shows all converted/won bookings regardless of type
            if (statusFilter !== "all") {
                params.append("status", statusFilter);
            } else {
                // Default to showing converted/won and completed statuses for ops
                params.append("status", "converted/won");
            }
            if (searchTerm) params.append("search", searchTerm);
            if (assignedToFilter) params.append("assignedTo", assignedToFilter);
            if (dateRange?.from) params.append("dateFrom", dateRange.from.toISOString());
            if (dateRange?.to) params.append("dateTo", dateRange.to.toISOString());
            if (sortConfig) {
                params.append("sort", `${sortConfig.direction === "desc" ? "-" : ""}${sortConfig.key}`);
            }

            // Fetch from both endpoints
            const headers = getCRMHeaders(user, true);
            const [bookingsRes, ordersRes] = await Promise.allSettled([
                fetch(getApiUrl(`/api/crm/bookings?${params}`), { headers }),
                fetch(getApiUrl(`/api/orders?${params}`), { headers })
            ]);

            let mergedData: any[] = [];
            let totalCount = 0;

            // Process Bookings
            if (bookingsRes.status === 'fulfilled') {
                const data = await readJsonResponse(bookingsRes.value);
                if (data.success && Array.isArray(data.data)) {
                    mergedData = [...mergedData, ...data.data.map((item: any) => ({ ...item, source: 'booking' }))];
                    totalCount += data.pagination?.total || 0;
                }
            }

            // Process Orders
            if (ordersRes.status === 'fulfilled') {
                const data = await readJsonResponse(ordersRes.value);
                if (data.success && Array.isArray(data.data)) {
                    // Normalize order data to match booking structure if needed
                    const normalizedOrders = data.data.map((item: any) => ({
                        ...item,
                        source: 'order',
                        serviceName: item.prasadamTitle, // Map title to serviceName for display
                        type: 'prasadam' // Ensure type is set
                    }));
                    mergedData = [...mergedData, ...normalizedOrders];
                    totalCount += data.pagination?.total || 0;
                }
            }

            // Client-side sorting for merged list
            if (sortConfig) {
                mergedData.sort((a, b) => {
                    const aValue = a[sortConfig.key] || '';
                    const bValue = b[sortConfig.key] || '';
                    if (sortConfig.direction === 'asc') {
                        return aValue > bValue ? 1 : -1;
                    } else {
                        return aValue < bValue ? 1 : -1;
                    }
                });
            }

            setFulfillments(mergedData as any);
            setPagination({ ...pagination, total: totalCount });
            return mergedData;

        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to fetch fulfilment data" });
            return null;
        } finally {
            setIsLoading(false);
        }
    };

    const handleExportCSV = async () => {
        try {
            const params = new URLSearchParams();
            if (statusFilter !== "all") {
                params.append("status", statusFilter);
            } else {
                params.append("status", "converted/won");
            }
            if (searchTerm) params.append("search", searchTerm);
            if (assignedToFilter) params.append("assignedTo", assignedToFilter);
            if (dateRange?.from) params.append("dateFrom", dateRange.from.toISOString());
            if (dateRange?.to) params.append("dateTo", dateRange.to.toISOString());

            const response = await fetch(getApiUrl(`/api/crm/bookings/export?${params}`), {
                headers: {
                    "x-user-id": user.userId || user.id || user._id
                }
            });

            if (!response.ok) throw new Error('Export failed');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `ops-fulfillments-${new Date().toISOString().split('T')[0]}.csv`;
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

    useEffect(() => { if (user) fetchData(); }, [user, sortConfig]);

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

    const handleFilter = () => {
        fetchData();
    };

    const handleSort = (key: string) => {
        setSortConfig((current) => {
            if (current?.key === key) {
                return { key, direction: current.direction === "asc" ? "desc" : "asc" };
            }
            return { key, direction: "desc" };
        });
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {user && (
                <OpsSidebar
                    user={user}
                    onLogout={handleLogout}
                    isOpen={isSidebarOpen}
                    onToggle={toggleSidebar}
                />
            )}

            <div className={`transition-all duration-300 ${isSidebarOpen ? "lg:pl-64" : "lg:pl-0"}`}>
                {/* Header */}
                <CRMHeader toggleSidebar={toggleSidebar} user={user} />
                <div className="bg-white border-b p-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">⚙ Ops / Fulfilment CRM</h1>
                    </div>
                </div>

                {/* Controls */}
                <div className="p-4 md:p-6">
                    <div className="bg-white rounded-lg shadow p-4 mb-6">
                        <div className="flex flex-col md:grid md:grid-cols-4 gap-4">
                            {/* Search */}
                            <div className="flex-1 w-full">
                                <Input
                                    placeholder="Search ID, Email, Pandit..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full"
                                />
                            </div>

                            {/* Status Filter */}
                            <div className="w-full">
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="All Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="converted/won">Converted/Won</SelectItem>
                                        <SelectItem value="in-progress">In Progress</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                        <SelectItem value="maybe later">Maybe Later</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <Input
                                placeholder="Assigned To..."
                                value={assignedToFilter}
                                onChange={(e) => setAssignedToFilter(e.target.value)}
                                className="w-full"
                            />
                            <div className="w-full">
                                <DateRangeFilter date={dateRange} setDate={setDateRange} className="bg-white w-full" />
                            </div>

                            {/* Search Button */}
                            <Button onClick={handleFilter} className="bg-orange-500 hover:bg-orange-600 w-full">
                                Search
                            </Button>

                            {/* Actions */}
                            <div className="flex flex-col md:flex-row gap-2 w-full md:col-span-3">
                                {/* Import CSV */}
                                <Button onClick={() => setIsImportOpen(true)} className="bg-blue-600 hover:bg-blue-700 w-full md:w-auto">
                                    <Upload className="w-4 h-4 mr-2" />
                                    Import CSV
                                </Button>

                                <Button variant="outline" onClick={handleExportCSV} className="w-full md:w-auto">
                                    <Download className="w-4 h-4 mr-2" />
                                    Export CSV
                                </Button>

                                {/* Manual Add */}
                                <Button onClick={() => setIsFormOpen(true)} className="bg-green-600 hover:bg-green-700 w-full md:w-auto">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Manual Add
                                </Button>
                            </div>
                        </div>

                        {/* Auto-refresh Controls */}
                        <div className="flex flex-col md:flex-row items-center justify-between border-t pt-4 mt-4 gap-4">
                            <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={autoRefresh}
                                        onChange={(e) => {
                                            setAutoRefresh(e.target.checked);
                                            if (e.target.checked) setCountdown(refreshInterval);
                                        }}
                                        className="w-4 h-4"
                                    />
                                    <span className="text-sm font-medium">Auto-refresh</span>
                                </label>
                                <Select
                                    value={refreshInterval.toString()}
                                    onValueChange={(val) => {
                                        setRefreshInterval(parseInt(val));
                                        setCountdown(parseInt(val));
                                    }}
                                    disabled={!autoRefresh}
                                >
                                    <SelectTrigger className="w-32">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="15">15s</SelectItem>
                                        <SelectItem value="30">30s</SelectItem>
                                        <SelectItem value="60">60s</SelectItem>
                                        <SelectItem value="120">120s</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                                {autoRefresh && <span className="text-sm text-gray-600 whitespace-nowrap">Next refresh in {countdown}s</span>}
                                <Button onClick={fetchData} disabled={isLoading} variant="outline" size="sm" className="w-full md:w-auto">
                                    <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                                    Refresh
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Data Table */}
                    <OpsTable
                        data={fulfillments}
                        onRefresh={fetchData}
                        onView={(item) => {
                            setViewLead(item);
                            setIsDetailsOpen(true);
                        }}
                        onEdit={(item) => {
                            setSelectedItem(item);
                            setIsFormOpen(true);
                        }}
                        sortConfig={sortConfig}
                        onSort={handleSort}
                        pagination={pagination}
                    />

                    {/* Form Modal */}
                    {isFormOpen && (
                        <OpsFormModal
                            isOpen={isFormOpen}
                            onClose={() => {
                                setIsFormOpen(false);
                                setSelectedItem(null);
                            }}
                            onSuccess={() => {
                                setIsFormOpen(false);
                                setSelectedItem(null);
                                fetchData();
                            }}
                            item={selectedItem}
                        />
                    )}

                    {/* CSV Import Modal */}
                    {isImportOpen && (
                        <CSVImportModal
                            isOpen={isImportOpen}
                            onClose={() => setIsImportOpen(false)}
                            onSuccess={() => {
                                setIsImportOpen(false);
                                fetchData();
                            }}
                            serviceType="ops"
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
                            onUpdate={async () => {
                                const newData = await fetchData();
                                if (newData && viewLead) {
                                    const updated = newData.find((item: any) => 
                                        (item._id && item._id === viewLead._id) || 
                                        (item.leadId && item.leadId === viewLead.leadId)
                                    );
                                    if (updated) setViewLead(updated);
                                }
                            }}
                            isOps={true}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default OpsCRM;
