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
import LeadDetailsModal from "./components/LeadDetailsModal";
import CRMHeader from "./components/CRMHeader";
import { useSidebar } from "@/hooks/useSidebar";
import NotesDialog from "@/components/crm/NotesDialog";
import TakeLeadCell from "@/components/crm/TakeLeadCell";
import MobileBookingCard from "@/components/crm/MobileBookingCard";

const ChadhawaCRM = () => {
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
    }, [user]);

    const fetchLeads = async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            params.append("type", "chadhava");
            if (searchTerm) params.append("search", searchTerm);
            if (statusFilter !== "all") params.append("status", statusFilter);

            const response = await fetch(getApiUrl(`/api/crm/bookings?${params}`));
            const data = await response.json();
            if (data.success) setLeads(data.data);
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to fetch chadhawa bookings" });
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
            new: "bg-blue-100 text-blue-800",
            contacted: "bg-yellow-100 text-yellow-800",
            "follow-up": "bg-purple-100 text-purple-800",
            converted: "bg-green-100 text-green-800",
            lost: "bg-red-100 text-red-800"
        };
        return colors[status] || "bg-gray-100 text-gray-800";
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
                <div className="bg-gradient-to-r from-pink-600 to-pink-500 text-white p-6">
                    <div>
                        <h1 className="text-3xl font-bold">🕉️ Chadhawa CRM</h1>
                        <p className="text-pink-100">Manage chadhawa offerings and bookings</p>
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
                                        <SelectItem value="new">New</SelectItem>
                                        <SelectItem value="contacted">Contacted</SelectItem>
                                        <SelectItem value="follow-up">Follow-up</SelectItem>
                                        <SelectItem value="converted">Converted</SelectItem>
                                        <SelectItem value="lost">Lost</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <Button onClick={fetchLeads} disabled={isLoading} className="bg-pink-600 hover:bg-pink-700 w-full">
                                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                                {isLoading ? "Loading..." : "Search"}
                            </Button>
                            <Button onClick={() => setIsFormOpen(true)} className="bg-green-600 hover:bg-green-700 w-full">
                                <Plus className="w-4 h-4 mr-2" />
                                Add Chadhawa
                            </Button>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        {/* Mobile View */}
                        <div className="block md:hidden p-4">
                            {leads.length === 0 ? (
                                <p className="text-center text-gray-500">No chadhawa bookings found.</p>
                            ) : (
                                leads.map((lead: any) => (
                                    <MobileBookingCard
                                        key={lead._id}
                                        item={lead}
                                        onEdit={() => { setSelectedLead(lead); setIsFormOpen(true); }}
                                        onView={() => { setViewLead(lead); setIsDetailsOpen(true); }}
                                        onRefresh={fetchLeads}
                                        setDeletingId={() => { }} // Delete not implemented here
                                    />
                                ))
                            )}
                        </div>

                        {/* Desktop View */}
                        <div className="hidden md:block">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>ID</TableHead>
                                        <TableHead>CREATED AT</TableHead>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Mobile</TableHead>
                                        <TableHead>Temple</TableHead>
                                        <TableHead>Chadhawa Type</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Next Action</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Assigned To</TableHead>
                                        <TableHead>Taken Status</TableHead>
                                        <TableHead>Take Lead</TableHead>
                                        <TableHead>Notes</TableHead>
                                        <TableHead>Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {leads.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={9} className="text-center text-gray-500 py-8">
                                                No chadhawa bookings found. Click "Add Chadhawa" to create one.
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
                                                <TableCell>{lead.serviceName || "N/A"}</TableCell>
                                                <TableCell>{lead.bookingDetails?.darshanType || lead.type || "Standard"}</TableCell>
                                                <TableCell>{lead.bookingDetails?.date ? new Date(lead.bookingDetails.date).toLocaleDateString('en-IN') : (lead.createdAt ? new Date(lead.createdAt).toLocaleDateString('en-IN') : "N/A")}</TableCell>
                                                <TableCell className="font-semibold">₹{lead.bookingDetails?.amount || 0}</TableCell>
                                                <TableCell>
                                                    {lead.nextAction?.actionDate ? (
                                                        <div className="text-sm">
                                                            <div className="font-medium text-blue-600">{new Date(lead.nextAction.actionDate).toLocaleDateString('en-IN')}</div>
                                                            <div className="text-xs text-gray-500 capitalize">{lead.nextAction.actionType?.replace('-', ' ')}</div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-sm text-gray-400">-</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${getStatusColor(lead.status)}`}>
                                                        {(lead.status || 'pending').toUpperCase()}
                                                    </span>
                                                </TableCell>
                                                <TableCell>{lead.assignedTo || "Unassigned"}</TableCell>
                                                <TableCell>
                                                    <TakeLeadCell
                                                        bookingId={lead._id}
                                                        assignedTo={lead.assignedTo}
                                                        onUpdate={fetchLeads}
                                                        type="status"
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <TakeLeadCell
                                                        bookingId={lead._id}
                                                        assignedTo={lead.assignedTo}
                                                        onUpdate={fetchLeads}
                                                        type="action"
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <NotesDialog
                                                        initialNotes={lead.notes}
                                                        bookingId={lead._id}
                                                        onUpdate={fetchLeads}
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
                                serviceType="chadhawa"
                                title="Chadhawa Booking"
                                serviceOptions={["Standard Chadhawa", "Premium Chadhawa", "Special Occasion", "Annual Chadhawa", "Festival Chadhawa"]}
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
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChadhawaCRM;
