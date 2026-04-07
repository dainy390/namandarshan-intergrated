import { getApiUrl, readJsonResponse } from "@/utils/api";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { FileText, Calendar, User, Phone, Mail, MapPin, Eye, MessageSquare, Pencil } from "lucide-react";
import { getCRMHeaders, getCRMUser } from "@/utils/crm";
import ActivityTimeline from "./ActivityTimeline";
import DevoteeActivityTimeline from "./DevoteeActivityTimeline";
import InvoiceGeneratorModal from "./InvoiceGeneratorModal";
import ConversionDetailsModal from "./ConversionDetailsModal";
import LeadFormModal from "./LeadFormModal";
import WhatsAppChatModal from "./WhatsAppChatModal";

interface LeadDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    lead: any;
    onUpdate: () => void;
    hideEdit?: boolean;
    isOps?: boolean;
}

const STATUS_OPTIONS = [
    'new lead',
    'contacted',
    'not reachable',
    'interested',
    'follow-up schedule',
    'proposal shared',
    'negotiation',
    'converted/won',
    'not interested',
    'lost',
    'duplicate/invalid',
    'maybe later'
];

const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
        'new lead': 'bg-blue-100 text-blue-800',
        'contacted': 'bg-yellow-100 text-yellow-800',
        'not reachable': 'bg-gray-100 text-gray-800',
        'interested': 'bg-green-100 text-green-800',
        'follow-up schedule': 'bg-purple-100 text-purple-800',
        'proposal shared': 'bg-indigo-100 text-indigo-800',
        'negotiation': 'bg-orange-100 text-orange-800',
        'converted/won': 'bg-emerald-100 text-emerald-800',
        'not interested': 'bg-red-100 text-red-800',
        'lost': 'bg-red-200 text-red-900',
        'duplicate/invalid': 'bg-gray-200 text-gray-900',
        'maybe later': 'bg-pink-100 text-pink-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
};

const LeadDetailsModal = ({ isOpen, onClose, lead, onUpdate, hideEdit = false, isOps = false }: LeadDetailsModalProps) => {
    const { toast } = useToast();
    const [selectedStatus, setSelectedStatus] = useState(lead?.status || lead?.currentStage || 'pending');
    const [isUpdating, setIsUpdating] = useState(false);
    const [showInvoiceModal, setShowInvoiceModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [maybeLaterDate, setMaybeLaterDate] = useState(lead?.maybeLaterDate ? new Date(lead.maybeLaterDate).toISOString().split('T')[0] : "");

    const [showConversionModal, setShowConversionModal] = useState(false);

    // Pandit and Payment State
    const [pandits, setPandits] = useState<any[]>([]);
    const [selectedPandit, setSelectedPandit] = useState<string>(lead?.assignedPandit?._id || lead?.assignedPandit || "unassigned");
    const [payment, setPayment] = useState({
        totalAmount: lead?.paymentTracking?.totalAmount || lead?.bookingDetails?.amount || lead?.pricing?.finalAmount || lead?.pricing?.total || 0,
        paidAmount: lead?.paymentTracking?.paidAmount || 0,
        panditPayoutAmount: lead?.paymentTracking?.panditPayoutAmount || 0,
        panditPayoutStatus: lead?.paymentTracking?.panditPayoutStatus || 'pending'
    });
    const [isUpdatingExtra, setIsUpdatingExtra] = useState(false);
    
    // WhatsApp Chat State
    const [isWhatsappChatOpen, setIsWhatsappChatOpen] = useState(false);
    const [whatsappUserId, setWhatsappUserId] = useState<string | null>(null);

    // Fetch active pandits for assignment
    useEffect(() => {
        if (isOpen) {
            fetch(getApiUrl('/api/pandit/all-active'))
                .then(res => res.json())
                .then(data => setPandits(data || []))
                .catch(err => console.error("Failed to load pandits", err));
        }
    }, [isOpen]);

    const handleUpdateExtraDetails = async () => {
        setIsUpdatingExtra(true);
        try {
            const updatePayload: any = {
                paymentTracking: {
                    totalAmount: payment.totalAmount,
                    paidAmount: payment.paidAmount,
                    remainingAmount: payment.totalAmount - payment.paidAmount,
                    panditPayoutAmount: payment.panditPayoutAmount,
                    panditPayoutStatus: payment.panditPayoutStatus,
                    history: lead?.paymentTracking?.history || []
                }
            };
            if (selectedPandit !== "unassigned") updatePayload.assignedPandit = selectedPandit;

            const user = getCRMUser();
            const id = lead._id || lead.leadId;
            const endpoint = lead.source === 'order' ? `/api/orders/${id}` : lead.source === 'lead' ? `/api/crm/leads/${lead.leadId || id}` : `/api/crm/bookings/${id}`;
            const method = 'PUT';
            
            // Send standard update to existing APIs (leads/bookings routes handle arbitrary payload keys loosely in CRM)
            const body = (lead._id || lead.source === 'order') ? { ...updatePayload, updatedBy: user.userId } : { ...updatePayload, _userId: user.userId };
            
            const response = await fetch(getApiUrl(endpoint), {
                method, headers: getCRMHeaders(user, true), body: JSON.stringify(body)
            });
            const data = await readJsonResponse(response);
            if (data.success) {
                toast({ title: "Details Updated", description: "Pandit & Payment tracking updated successfully." });
                onUpdate();
            } else {
                toast({ variant: "destructive", title: "Update failed", description: data.message });
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to update details" });
        } finally {
            setIsUpdatingExtra(false);
        }
    };


    const handleStatusUpdate = async () => {
        const currentStatus = lead.status || lead.currentStage;
        if (selectedStatus === currentStatus && selectedStatus !== 'maybe later') {
            toast({ variant: "default", title: "No change", description: "Status is already set to this value" });
            return;
        }

        if (selectedStatus === 'maybe later' && !maybeLaterDate) {
            toast({ variant: "destructive", title: "Date Required", description: "Please select a date for Maybe Later status" });
            return;
        }

        if (selectedStatus === 'converted/won') {
            setShowConversionModal(true);
            return;
        }

        await updateStatus(selectedStatus);
    };

    const updateStatus = async (status: string, extraData: any = null) => {
        setIsUpdating(true);
        try {
            // Get user info for activity logging
            const user = getCRMUser();

            // Determine if it's a booking (has _id) or old lead (leadId)
            const id = lead._id || lead.leadId;
            let endpoint = '';

            if (lead.source === 'order') {
                endpoint = `/api/orders/${id}`;
            } else if (lead.source === 'lead') {
                endpoint = `/api/crm/leads/${lead.leadId || id}`;
            } else {
                endpoint = `/api/crm/bookings/${id}`;
            }

            const method = 'PUT';

            // For bookings, we update 'status'. For leads, 'currentStage'.
            const body = (lead._id || lead.source === 'order')
                ? {
                    status: status,
                    updatedBy: user.userId,
                    updatedByName: user.agentName || user.userId,
                    maybeLaterDate: status === 'maybe later' ? maybeLaterDate : undefined,
                    bookingDetails: extraData ? { ...lead.bookingDetails, ...extraData } : undefined
                }
                : {
                    currentStage: status,
                    _userId: user.userId,
                    _userName: user.agentName || user.userId,
                    maybeLaterDate: status === 'maybe later' ? maybeLaterDate : undefined,
                    bookingDetails: extraData ? { ...lead.bookingDetails, ...extraData } : undefined
                };

            const response = await fetch(getApiUrl(endpoint), {
                method,
                headers: getCRMHeaders(user, true),
                body: JSON.stringify(body)
            });

            const data = await readJsonResponse(response);
            if (data.success) {
                toast({
                    title: "Status Updated",
                    description: `Status changed to ${status}`
                });
                onUpdate();
                if (status !== 'converted/won') onClose(); // Close only if not converting (conversion modal closes itself)
                else setShowConversionModal(false);
            } else {
                toast({ variant: "destructive", title: "Update failed", description: data.message });
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to update status" });
        } finally {
            setIsUpdating(false);
        }
    };

    const handleSendFeedback = async () => {
        try {
            const user = getCRMUser();
            const id = lead._id || lead.leadId;
            let endpoint = '';
            
            if (lead.source === 'order') {
                endpoint = `/api/orders/${id}/send-feedback`;
            } else if (lead.source === 'lead') {
                endpoint = `/api/crm/leads/${lead.leadId || id}/send-feedback`;
            } else {
                endpoint = `/api/crm/bookings/${id}/send-feedback`;
            }

            const response = await fetch(getApiUrl(endpoint), {
                method: 'POST',
                headers: getCRMHeaders(user, true),
                body: JSON.stringify({})
            });

            const data = await readJsonResponse(response);
            if (data.success) {
                toast({ title: "Feedback Sent", description: "Feedback request has been sent to the user via Email and WhatsApp." });
            } else {
                toast({ variant: "destructive", title: "Action failed", description: data.message || "Failed to send feedback" });
            }
        } catch (error) {
            console.error("Feedback error:", error);
            toast({ variant: "destructive", title: "Error", description: "Failed to send feedback request." });
        }
    };

    if (!lead) return null;

    // Helper to get safe values
    const getName = () => lead.userDetails?.name || lead.customerDetails?.name || lead.leadInformation?.name || 'N/A';
    const getMobile = () => lead.userDetails?.mobile || lead.customerDetails?.mobile || lead.contactDetails?.mobile || 'N/A';
    const getEmail = () => lead.userDetails?.email || lead.customerDetails?.email || lead.leadInformation?.email || 'N/A';
    const getWhatsapp = () => lead.userDetails?.whatsapp || lead.contactDetails?.whatsapp || 'N/A';
    const getAltPhone = () => lead.contactDetails?.alternatePhone || 'N/A';
    const getAddress = () => lead.userDetails?.address || lead.contactDetails?.address || lead.leadInformation?.address || 'N/A';
    const getSource = () => lead.leadInformation?.source || (lead.source && lead.source !== 'booking' && lead.source !== 'order' ? lead.source : 'N/A');

    const getTemple = () => lead.serviceName || lead.serviceDetails?.temple || lead.templeAndDate?.temple || 'N/A';
    const getServiceType = () => lead.type || lead.serviceType || lead.templeAndDate?.serviceType || 'N/A';
    const getDate = () => {
        const d = lead.bookingDetails?.date || lead.serviceDetails?.serviceDate || lead.templeAndDate?.preferredDate;
        return d ? new Date(d).toLocaleDateString('en-IN') : 'N/A';
    };
    const getSpecificService = () => lead.bookingDetails?.darshanType || lead.bookingDetails?.message || lead.serviceDetails?.specificService || 'N/A';
    const getAmount = () => lead.bookingDetails?.amount || lead.pricing?.finalAmount || lead.pricing?.total || 0;

    const status = lead.status || lead.currentStage || 'pending';

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    {!hideEdit && (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="absolute right-12 top-4 h-4 w-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
                            onClick={() => setIsEditing(true)}
                        >
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Edit</span>
                        </Button>
                    )}
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-bold">Lead/Booking Details</DialogTitle>
                    </DialogHeader>

                    <div className="space-y-6">
                        {/* ID and Status */}
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">ID</p>
                                <p className="text-lg font-mono font-semibold">{lead._id ? lead._id.substring(0, 8) + '...' : lead.leadId}</p>
                            </div>
                            <Badge className={`text-sm px-3 py-1 ${getStatusColor(status)}`}>
                                {(status).toUpperCase()}
                            </Badge>
                        </div>

                        <Separator />

                        {/* Customer Information */}
                        <div>
                            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                                <User className="w-5 h-5" />
                                Customer Information
                            </h3>
                            <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                                <div>
                                    <p className="text-sm text-gray-500">Name</p>
                                    <p className="font-medium">{getName()}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 flex items-center gap-1">
                                        <Phone className="w-3 h-3" /> Mobile
                                    </p>
                                    <p className="font-medium">{getMobile()}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 flex items-center gap-1">
                                        <Mail className="w-3 h-3" /> Email
                                    </p>
                                    <p className="font-medium">{getEmail()}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">WhatsApp</p>
                                    <div className="flex items-center gap-2">
                                        <p className="font-medium">{getWhatsapp()}</p>
                                        {getWhatsapp() !== 'N/A' && (
                                            <Button 
                                                variant="ghost" 
                                                size="sm" 
                                                className="h-6 px-2 text-[10px] bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                                                onClick={() => {
                                                    setWhatsappUserId(getWhatsapp().replace(/[^0-9]/g, ''));
                                                    setIsWhatsappChatOpen(true);
                                                }}
                                            >
                                                <MessageSquare className="w-3 h-3 mr-1" />
                                                Chat
                                            </Button>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Alt Phone</p>
                                    <p className="font-medium">{getAltPhone()}</p>
                                </div>
                                <div className="col-span-2 border-t pt-2">
                                    <p className="text-sm text-gray-500">Address</p>
                                    <p className="font-medium">{getAddress()}</p>
                                </div>
                            </div>
                        </div>

                        {/* Service Details */}
                        <div>
                            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                                <MapPin className="w-5 h-5" />
                                {lead.serviceName === 'AI Kundali Generation' ? 'AI Kundali Birth Details' : 'Service Details'}
                            </h3>
                            <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                                {lead.serviceName === 'AI Kundali Generation' ? (
                                    <>
                                        <div>
                                            <p className="text-sm text-gray-500">Birth Date</p>
                                            <p className="font-medium">{lead.bookingDetails?.birthDate || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Birth Time</p>
                                            <p className="font-medium">{lead.bookingDetails?.birthTime || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Birth Place</p>
                                            <p className="font-medium">{lead.bookingDetails?.birthPlace || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Coordinates</p>
                                            <p className="font-medium">Lat: {lead.bookingDetails?.latitude}, Lng: {lead.bookingDetails?.longitude}</p>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div>
                                            <p className="text-sm text-gray-500">Temple/Service</p>
                                            <p className="font-medium">{getTemple()}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Service Type</p>
                                            <p className="font-medium capitalize">{getServiceType()}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Lead Source</p>
                                            <p className="font-medium capitalize">{getSource()}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500 flex items-center gap-1">
                                                <Calendar className="w-3 h-3" /> Preferred Date
                                            </p>
                                            <p className="font-medium">{getDate()}</p>
                                        </div>
                                        {lead.maybeLaterDate && status === 'maybe later' && (
                                            <div>
                                                <p className="text-sm text-gray-500 flex items-center gap-1">
                                                    <Calendar className="w-3 h-3 text-pink-500" /> Follow-up Date
                                                </p>
                                                <p className="font-medium text-pink-700">
                                                    {new Date(lead.maybeLaterDate).toLocaleDateString('en-IN')}
                                                </p>
                                            </div>
                                        )}
                                        <div>
                                            <p className="text-sm text-gray-500">Specific Details</p>
                                            <p className="font-medium">{getSpecificService()}</p>
                                        </div>
                                    </>
                                )}
                                <div>
                                    <p className="text-sm text-gray-500 flex items-center gap-1">
                                        <User className="w-3 h-3" /> Current Handler
                                    </p>
                                    <p className="font-medium">{lead.assignedTo || 'Unassigned'}</p>
                                    {lead.performanceOwnerUserId && lead.performanceOwnerUserId !== lead.assignedTo && (
                                        <p className="text-xs text-gray-500 mt-1">
                                            Performance Credit: {lead.performanceOwnerUserId}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Next Action Section (Synchronized with Edit Page) */}
                        {lead.nextAction && (lead.nextAction.actionDate || lead.nextAction.dueDate || lead.nextAction.notes) && (
                            <div>
                                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-indigo-600">
                                    <Calendar className="w-5 h-5" />
                                    Scheduled Next Action
                                </h3>
                                <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-lg">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-sm text-gray-500">Action Date</p>
                                            <p className="font-bold text-indigo-900">
                                                {lead.nextAction.actionDate || lead.nextAction.dueDate ? new Date(lead.nextAction.actionDate || lead.nextAction.dueDate).toLocaleDateString('en-IN') : 'N/A'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Action Type</p>
                                            <p className="font-bold text-indigo-900">
                                                {lead.nextAction.actionType || lead.nextAction.action || 'No Action Type'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-3 pt-3 border-t border-indigo-200">
                                        <p className="text-sm text-gray-500 mb-1">Follow-up Notes</p>
                                        <p className="text-sm text-indigo-800 italic">
                                            {lead.nextAction.notes || 'No follow-up notes provided.'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Service Progress (Pandit tracking) */}
                        {lead.serviceProgress && lead.serviceProgress.length > 0 && (
                            <div>
                                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-blue-600">
                                    <MapPin className="w-5 h-5" />
                                    Live Service Progress (Updated by Pandit)
                                </h3>
                                <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg space-y-3">
                                    {lead.serviceProgress.map((prog: any, i: number) => (
                                        <div key={i} className="flex gap-4 items-start">
                                            <div className="w-2 h-2 mt-2 rounded-full bg-blue-500 flex-shrink-0" />
                                            <div>
                                                <p className="font-semibold text-blue-900">{prog.status}</p>
                                                {prog.notes && <p className="text-sm text-blue-700">{prog.notes}</p>}
                                                <p className="text-xs text-blue-400 mt-1">{new Date(prog.timestamp).toLocaleString('en-IN')}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* AI Chat History for Yatra Planner */}
                        {lead.serviceName === 'AI Custom Yatra' && getSpecificService() !== 'N/A' && (
                            <div>
                                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-orange-600">
                                    <MessageSquare className="w-5 h-5" />
                                    AI Chat History
                                </h3>
                                <div className="bg-stone-50 border border-stone-200 p-4 rounded-lg overflow-x-auto">
                                    <pre className="text-sm text-stone-800 whitespace-pre-wrap font-sans leading-relaxed">
                                        {getSpecificService()}
                                    </pre>
                                </div>
                            </div>
                        )}

                        {/* Pricing and Pandit Assignment - Restricted to OPS CRM & Converted/Won Leads */}
                        {isOps && status === 'converted/won' && (
                            <div>
                                <h3 className="text-lg font-semibold mb-3">Service Management & Payments</h3>
                                <div className="bg-orange-50 p-4 rounded-lg space-y-4 border border-orange-100">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-sm text-gray-500 block mb-1">Assign Pandit</label>
                                            <Select value={selectedPandit} onValueChange={setSelectedPandit}>
                                                <SelectTrigger className="bg-white">
                                                    <SelectValue placeholder="Select a Pandit" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value={"unassigned"}>Unassigned</SelectItem>
                                                    {pandits.map(p => (
                                                        <SelectItem key={p._id} value={p._id}>{p.name} ({p.specializations?.join(", ") || 'No Specs'})</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="flex flex-col justify-end">
                                            <Button
                                                onClick={handleUpdateExtraDetails}
                                                disabled={isUpdatingExtra}
                                                className="bg-orange-600 hover:bg-orange-700"
                                            >
                                                {isUpdatingExtra ? 'Saving...' : 'Save Service Details'}
                                            </Button>
                                        </div>
                                    </div>
                                    <Separator className="bg-orange-200" />
                                    <div className="grid grid-cols-3 gap-4 pb-2">
                                        <div>
                                            <label className="text-sm text-gray-500 block mb-1">Total Amount (₹)</label>
                                            <input 
                                                type="number" 
                                                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                value={payment.totalAmount}
                                                onChange={(e) => setPayment(prev => ({ ...prev, totalAmount: Number(e.target.value) }))}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-500 block mb-1">Paid Amount (₹)</label>
                                            <input 
                                                type="number" 
                                                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                value={payment.paidAmount}
                                                onChange={(e) => setPayment(prev => ({ ...prev, paidAmount: Number(e.target.value) }))}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-500 block mb-1">Remaining Amount</label>
                                            <div className="h-10 flex items-center px-3 font-bold text-red-600 text-lg">
                                                ₹{payment.totalAmount - payment.paidAmount}
                                            </div>
                                        </div>
                                    </div>
                                    <Separator className="bg-orange-200" />
                                    <div className="grid grid-cols-2 gap-4 pb-2">
                                        <div>
                                            <label className="text-sm text-gray-500 block mb-1">Pandit Payout Amount (₹)</label>
                                            <input 
                                                type="number" 
                                                className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                value={payment.panditPayoutAmount}
                                                onChange={(e) => setPayment(prev => ({ ...prev, panditPayoutAmount: Number(e.target.value) }))}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-500 block mb-1">Pandit Payout Status</label>
                                            <Select value={payment.panditPayoutStatus} onValueChange={(val) => setPayment(prev => ({ ...prev, panditPayoutStatus: val }))}>
                                                <SelectTrigger className="bg-white">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="pending">Pending</SelectItem>
                                                    <SelectItem value="paid">Paid</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <Separator />

                        {/* Status Management */}
                        <div>
                            <h3 className="text-lg font-semibold mb-3">Update Status</h3>
                            <div className="flex gap-3">
                                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                                    <SelectTrigger className="flex-1">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {STATUS_OPTIONS.map((status) => (
                                            <SelectItem key={status} value={status}>
                                                {status.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Button
                                    onClick={handleStatusUpdate}
                                    disabled={isUpdating || selectedStatus === status}
                                    className="bg-blue-600 hover:bg-blue-700"
                                >
                                    {isUpdating ? 'Updating...' : 'Update Status'}
                                </Button>
                            </div>
                        </div>
                        {selectedStatus === 'maybe later' && (
                            <div className="mt-3">
                                <label className="text-sm font-medium mb-1 block">Follow-up Date</label>
                                <input
                                    type="date"
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    value={maybeLaterDate}
                                    onChange={(e) => setMaybeLaterDate(e.target.value)}
                                />
                            </div>
                        )}
                    </div>

                    <Separator />

                    {/* Website Activity Timeline */}
                    <div>
                        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-orange-600">
                            <Eye className="w-5 h-5" />
                            Website Activity (Devotee)
                        </h3>
                        <DevoteeActivityTimeline email={getEmail()} />
                    </div>

                    <Separator />

                    {/* Activity Timeline */}
                    <div>
                        <h3 className="text-lg font-semibold mb-3">CRM Activity Log (Internal)</h3>
                        <ActivityTimeline activities={lead.activityLog || []} />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 justify-end">
                        {isOps && (
                            <Button
                                onClick={handleSendFeedback}
                                className="bg-orange-600 hover:bg-orange-700"
                            >
                                <MessageSquare className="w-4 h-4 mr-2" />
                                Send Feedback
                            </Button>
                        )}
                        <Button
                            onClick={() => setShowInvoiceModal(true)}
                            className="bg-green-600 hover:bg-green-700"
                        >
                            <FileText className="w-4 h-4 mr-2" />
                            Generate Invoice
                        </Button>
                        <Button variant="outline" onClick={onClose}>
                            Close
                        </Button>
                    </div>
                </DialogContent>
            </Dialog >

            {showInvoiceModal && (
                <InvoiceGeneratorModal
                    isOpen={showInvoiceModal}
                    onClose={() => setShowInvoiceModal(false)}
                    lead={lead}
                    onSuccess={() => {
                        setShowInvoiceModal(false);
                        onUpdate();
                    }}
                />
            )
            }

            {showConversionModal && (
                <ConversionDetailsModal
                    isOpen={showConversionModal}
                    onClose={() => setShowConversionModal(false)}
                    lead={lead}
                    onConfirm={async (data) => {
                        await updateStatus('converted/won', data);
                        setShowConversionModal(false);
                        onClose();
                    }}
                />
            )}

            {isEditing && (
                <LeadFormModal
                    isOpen={isEditing}
                    onClose={() => setIsEditing(false)}
                    onSuccess={() => {
                        setIsEditing(false);
                        onUpdate();
                    }}
                    lead={lead}
                    serviceType={lead.type || (lead.serviceName === 'AI Kundali Generation' ? 'astro' : 'darshan')}
                    endpoint={
                        lead.source === 'order'
                            ? '/api/orders'
                            : lead.source === 'lead'
                                ? '/api/crm/leads'
                                : '/api/crm/bookings'
                    }
                />
            )}

            <WhatsAppChatModal 
                isOpen={isWhatsappChatOpen}
                onClose={() => setIsWhatsappChatOpen(false)}
                userId={whatsappUserId}
            />
        </>
    );
};

export default LeadDetailsModal;
