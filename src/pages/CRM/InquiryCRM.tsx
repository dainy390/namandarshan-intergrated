import { getApiUrl, readJsonResponse } from "@/utils/api";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, RefreshCw, Download, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import LeadFormModal from "./components/LeadFormModal";
import CRMSidebar from "./components/CRMSidebar";
import LeadDetailsModal from "./components/LeadDetailsModal";
import CRMHeader from "./components/CRMHeader";
import { useNavigate } from "react-router-dom";
import { useSidebar } from "@/hooks/useSidebar";
import NotesDialog from "@/components/crm/NotesDialog";
import TakeLeadCell from "@/components/crm/TakeLeadCell";
import NextActionCell from "@/components/crm/NextActionCell";
import MobileBookingCard from "@/components/crm/MobileBookingCard";
import { getCRMHeaders, getCRMUser } from "@/utils/crm";

const InquiryCRM = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [user, setUser] = useState<any>(null);
    const [inquiries, setInquiries] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [selectedLead, setSelectedLead] = useState(null);
    const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebar();

    useEffect(() => {
        const crmUser = getCRMUser();
        if (!crmUser) {
            navigate("/crm");
            return;
        }
        setUser(crmUser);
    }, []);

    const handleExportCSV = async () => {
        try {
            const params = new URLSearchParams();
            params.append("type", "general");
            if (searchTerm) params.append("search", searchTerm);
            if (categoryFilter !== "all") params.append("category", categoryFilter);

            const response = await fetch(getApiUrl(`/api/crm/bookings/export?${params}`), {
                headers: getCRMHeaders(user)
            });

            if (!response.ok) throw new Error('Export failed');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `inquiry-leads-${new Date().toISOString().split('T')[0]}.csv`;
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

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            params.append("type", "general");
            if (searchTerm) params.append("search", searchTerm);
            if (categoryFilter !== "all") params.append("category", categoryFilter);

            const response = await fetch(getApiUrl(`/api/crm/bookings?${params}`), {
                headers: getCRMHeaders(user),
            });
            const data = await readJsonResponse(response);
            if (data.success) setInquiries(data.data);
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to fetch inquiries" });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { if (user) fetchData(); }, [user]);

    // Keep selected lead in sync with fetched data for auto-update
    useEffect(() => {
        if (selectedLead) {
            const updated = inquiries.find((l: any) => l._id === selectedLead._id || l.leadId === selectedLead.leadId);
            if (updated) setSelectedLead(updated);
        }
    }, [inquiries]);

    const getPriorityColor = (priority: string) => {
        const colors: any = { low: "bg-gray-100 text-gray-800", medium: "bg-blue-100 text-blue-800", high: "bg-orange-100 text-orange-800", urgent: "bg-red-100 text-red-800" };
        return colors[priority] || colors.medium;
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
                <div className="bg-gradient-to-r from-teal-600 to-teal-500 text-white p-6">
                    <div>
                        <h1 className="text-3xl font-bold">💬 Inquiry CRM</h1>
                        <p className="text-teal-100">Manage general inquiries and questions</p>
                    </div>
                </div>

                <div className="p-4 md:p-6">
                    <div className="bg-white rounded-lg shadow p-4 mb-6">
                        <div className="flex flex-col md:grid md:grid-cols-4 gap-4">
                            <div className="relative w-full">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 w-full" />
                            </div>
                            <div className="w-full">
                                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                                    <SelectTrigger className="w-full"><SelectValue placeholder="All Categories" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Categories</SelectItem>
                                        <SelectItem value="general">General</SelectItem>
                                        <SelectItem value="pricing">Pricing</SelectItem>
                                        <SelectItem value="availability">Availability</SelectItem>
                                        <SelectItem value="support">Support</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <Button onClick={fetchData} className="bg-teal-600 hover:bg-teal-700 w-full"><Search className="w-4 h-4 mr-2" />Filter</Button>
                            <Button variant="outline" onClick={handleExportCSV} className="w-full">
                                <Download className="w-4 h-4 mr-2" />
                                Export CSV
                            </Button>
                            <Button onClick={() => setIsFormOpen(true)} className="bg-green-600 hover:bg-green-700 w-full"><Plus className="w-4 h-4 mr-2" />Add Inquiry</Button>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        {inquiries.length === 0 ? (
                            <div className="p-12 text-center">
                                <p className="text-gray-500 text-lg">No inquiries found</p>
                                <p className="text-gray-400 text-sm mt-2">Click "Add Inquiry" to create one</p>
                            </div>
                        ) : (
                            <>
                                {/* Mobile View */}
                                <div className="block md:hidden">
                                    {inquiries.map((item: any) => (
                                        <MobileBookingCard
                                            key={item._id}
                                            item={item}
                                            onEdit={() => { setSelectedItem(item); setIsFormOpen(true); }}
                                            onView={() => { setSelectedLead(item); setIsDetailsOpen(true); }}
                                            onRefresh={fetchData}
                                            setDeletingId={() => { }} // Lead delete not implemented here yet
                                        />
                                    ))}
                                </div>

                                {/* Desktop View */}
                                <div className="hidden md:block">
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="bg-gray-50">
                                                <TableHead>ID</TableHead>
                                                <TableHead>NAME</TableHead>
                                                <TableHead>MOBILE</TableHead>
                                                <TableHead>CATEGORY</TableHead>
                                                <TableHead>PRIORITY</TableHead>
                                                <TableHead>STATUS</TableHead>
                                                <TableHead>NEXT ACTION</TableHead>
                                                <TableHead>TAKE LEAD / ASSIGNED TO</TableHead>

                                                <TableHead>CREATED</TableHead>
                                                <TableHead>ACTIONS</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {inquiries.map((item: any) => (
                                                <TableRow key={item._id} className="hover:bg-gray-50 cursor-pointer" onClick={() => { setSelectedItem(item); setIsFormOpen(true); }}>
                                                    <TableCell className="font-medium">{(item._id || '').substring(0, 8)}...</TableCell>
                                                    <TableCell>{item.leadInformation?.name || item.userDetails?.name || "-"}</TableCell>
                                                    <TableCell>📱 {item.contactDetails?.mobile || item.userDetails?.mobile || "-"}</TableCell>
                                                    <TableCell>{item.templeAndDate?.serviceType || item.serviceName || "General"}</TableCell>
                                                    <TableCell>
                                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(item.notes?.priority || "medium")}`}>
                                                            {(item.notes?.priority || "medium").toUpperCase()}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>
                                                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 whitespace-nowrap">
                                                            {(item.currentStage || item.status || "pending").toUpperCase()}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>
                                                        <NextActionCell
                                                            date={item.nextAction?.actionDate}
                                                            actionType={item.nextAction?.actionType}
                                                            notes={item.nextAction?.notes || item.notes}
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <TakeLeadCell
                                                            bookingId={item._id}
                                                            assignedTo={item.assignedTo}
                                                            performanceOwnerUserId={item.performanceOwnerUserId}
                                                            onUpdate={fetchData}
                                                            type="merged"
                                                            leadName={item.leadInformation?.name || item.userDetails?.name}
                                                            serviceType={item.templeAndDate?.serviceType || item.serviceName || "General Inquiry"}
                                                            bookingType={item.contactDetails?.source || "Inquiry"}
                                                            contactNumber={item.contactDetails?.mobile || item.userDetails?.mobile}
                                                            currentStatus={item.currentStage || item.status}
                                                            modelType="booking"
                                                        />
                                                    </TableCell>

                                                    <TableCell className="text-sm text-gray-500">{new Date(item.createdAt || Date.now()).toLocaleString("en-IN")}</TableCell>
                                                    <TableCell>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setSelectedLead(item);
                                                                setIsDetailsOpen(true);
                                                            }}
                                                            className="text-purple-600 hover:text-purple-700"
                                                        >
                                                            👁️ View
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </>
                        )}
                    </div>

                    {isFormOpen && (
                        <LeadFormModal
                            isOpen={isFormOpen}
                            onClose={() => { setIsFormOpen(false); setSelectedItem(null); }}
                            onSuccess={() => { setIsFormOpen(false); setSelectedItem(null); fetchData(); }}
                            lead={selectedItem}
                            serviceType="inquiry"
                            title="General Inquiry"
                            serviceOptions={["General Question", "Pricing Inquiry", "Availability Check", "Technical Support", "Booking Assistance"]}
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
                            }}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default InquiryCRM;
