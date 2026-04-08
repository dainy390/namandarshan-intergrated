import { getApiUrl, readJsonResponse } from "@/utils/api";
import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { getCRMHeaders, getCRMUser } from "@/utils/crm";
import { Button } from "@/components/ui/button";
import { Pencil, Eye, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import TakeLeadCell from "@/components/crm/TakeLeadCell";
import NextActionCell from "@/components/crm/NextActionCell";
import WhatsAppChatModal from "./WhatsAppChatModal";
import { WhatsAppIcon } from "./WhatsAppIcon";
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

interface Lead {
    _id: string;
    type: string;
    serviceName?: string;
    prasadamTitle?: string;
    userDetails: {
        name: string;
        email?: string;
        mobile?: string;
        whatsapp?: string;
    };
    status: string;
    createdAt: string;
    assignedTo?: string;
    source: 'booking' | 'order' | 'lead';
    leadId?: string;
    bookingDetails?: any;
    totalAmount?: number;
    performanceOwnerUserId?: string;
    nextAction?: {
        action?: string;
        dueDate?: string;
        actionType?: string;
        actionDate?: string;
        notes?: string;
    };
    notes?: string;
}

interface AllLeadsTableProps {
    leads: Lead[];
    onRefresh: () => void;
    onEdit: (lead: Lead) => void;
    onView: (lead: Lead) => void;
    user: any;
    pagination?: { total: number; page: number; limit: number; pages: number };
}

const AllLeadsTable = ({ leads, onRefresh, onEdit, onView, user, pagination }: AllLeadsTableProps) => {
    const { toast } = useToast();
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [chattingLead, setChattingLead] = useState<Lead | null>(null);

    const getSerialNo = (index: number) => {
        if (!pagination || !pagination.total) return index + 1;
        // Reverse numbering: Latest lead (index 0) gets the highest number
        return pagination.total - ((pagination.page - 1) * pagination.limit) - index;
    };

    const handleDelete = async (id: string) => {
        const lead = leads.find(l => l._id === id);
        if (!lead) return;

        const endpoint = lead.source === 'order'
            ? `/api/orders/${id}`
            : lead.source === 'lead'
                ? `/api/crm/leads/${lead.leadId || id}`
                : `/api/crm/bookings/${id}`;

        try {
            const response = await fetch(getApiUrl(endpoint), {
                method: "DELETE",
                headers: getCRMHeaders(user)
            });
            const data = await readJsonResponse(response);

            if (data.success) {
                toast({ title: "Success", description: "Lead deleted successfully" });
                onRefresh();
            } else {
                toast({ variant: "destructive", title: "Error", description: data.message || "Failed to delete" });
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to delete" });
        } finally {
            setDeletingId(null);
        }
    };

    const getStatusColor = (status: string) => {
        const s = (status || 'new').toLowerCase();
        if (s.includes('new')) return "bg-blue-100 text-blue-800";
        if (s.includes('contacted')) return "bg-yellow-100 text-yellow-800";
        if (s.includes('converted') || s.includes('won') || s.includes('delivered')) return "bg-green-100 text-green-800";
        if (s.includes('lost') || s.includes('cancelled')) return "bg-red-100 text-red-800";
        return "bg-gray-100 text-gray-800";
    };

    const getServicePath = (type: string) => {
        const t = (type || 'darshan').toLowerCase();
        if (t === 'darshan') return '/crm/darshan';
        if (t === 'puja') return '/crm/puja';
        if (t === 'astro') return '/crm/astro';
        if (t === 'prasadam' || t === 'prasad') return '/crm/prasadam';
        if (t === 'chadhava' || t === 'chadhawa') return '/crm/chadhawa';
        if (t === 'package' || t === 'yatra') return '/crm/yatra';
        return `/crm/${t}`;
    };

    return (
        <>
            <div className="bg-white dark:bg-card rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gray-50 dark:bg-gray-900/50">
                                <TableHead className="w-[80px]">S.No.</TableHead>
                                <TableHead>CREATED AT</TableHead>
                                <TableHead>DEVOTEE INFO</TableHead>
                                <TableHead>EMAIL</TableHead>
                                <TableHead>MOBILE</TableHead>
                                <TableHead>SERVICE ACQUIRED</TableHead>
                                <TableHead>STATUS</TableHead>
                                <TableHead>NEXT ACTION</TableHead>
                                <TableHead>TAKE LEAD</TableHead>
                                <TableHead className="text-right">ACTIONS</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {leads.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                                        No leads found across all services.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                leads.map((lead, index) => (
                                    <TableRow key={lead._id} className="hover:bg-gray-50 dark:hover:bg-gray-900/50">
                                        <TableCell className="font-medium">{getSerialNo(index)}</TableCell>
                                        <TableCell className="text-xs text-gray-500">
                                            {lead.createdAt ? new Date(lead.createdAt).toLocaleString("en-IN") : "-"}
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-semibold flex items-center gap-2">
                                                {lead.userDetails?.name || "N/A"}
                                                {lead.source === 'lead' && lead.userDetails?.whatsapp && (
                                                    <span className="bg-emerald-50 text-emerald-600 text-[9px] px-1.5 py-0.5 rounded flex items-center gap-1 border border-emerald-200">
                                                        <WhatsAppIcon className="w-2.5 h-2.5" />
                                                        WhatsApp
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-sm">{lead.userDetails?.email || "N/A"}</span>
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-sm">📱 {lead.userDetails?.mobile || lead.userDetails?.whatsapp || "N/A"}</span>
                                        </TableCell>
                                        <TableCell>
                                            <Link
                                                to={getServicePath(lead.type)}
                                                className="text-orange-600 hover:underline font-medium uppercase text-xs flex flex-col"
                                            >
                                                <span>{lead.type}</span>
                                                <span className="text-[10px] text-gray-400 normal-case truncate max-w-[150px]">
                                                    {lead.serviceName || lead.prasadamTitle || ""}
                                                </span>
                                            </Link>
                                        </TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${getStatusColor(lead.status)}`}>
                                                {lead.status || "NEW"}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <NextActionCell
                                                date={lead.nextAction?.actionDate || lead.nextAction?.dueDate}
                                                actionType={lead.nextAction?.actionType || lead.nextAction?.action}
                                                notes={lead.nextAction?.notes || lead.notes}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <TakeLeadCell
                                                bookingId={lead._id}
                                                assignedTo={lead.assignedTo}
                                                performanceOwnerUserId={lead.performanceOwnerUserId}
                                                onUpdate={onRefresh}
                                                type="merged"
                                                leadName={lead.userDetails?.name}
                                                serviceType={lead.serviceName || lead.prasadamTitle || lead.type}
                                                bookingType={lead.source}
                                                contactNumber={lead.userDetails?.mobile || lead.userDetails?.whatsapp}
                                                currentStatus={lead.status}
                                                modelType={lead.source === 'lead' ? 'lead' : 'booking'}
                                                endpoint={
                                                    lead.source === 'order'
                                                        ? `/api/orders/${lead._id}`
                                                        : lead.source === 'lead'
                                                            ? `/api/crm/leads/${lead.leadId || lead._id}`
                                                            : `/api/crm/bookings/${lead._id}`
                                                }
                                            />
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-1">
                                                <Button variant="ghost" size="icon" onClick={() => setChattingLead(lead)} title="WhatsApp Chat">
                                                    <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                                                </Button>
                                                <Button variant="ghost" size="icon" onClick={() => onView(lead)}>
                                                    <Eye className="w-4 h-4 text-purple-600" />
                                                </Button>
                                                {user?.role === 'master_admin' && (
                                                    <Button variant="ghost" size="icon" onClick={() => setDeletingId(lead._id)}>
                                                        <Trash2 className="w-4 h-4 text-red-600" />
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            <AlertDialog open={!!deletingId} onOpenChange={(open) => !open && setDeletingId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete this lead data. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deletingId && handleDelete(deletingId)} className="bg-red-600 hover:bg-red-700">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            {chattingLead && (
                <WhatsAppChatModal
                    isOpen={!!chattingLead}
                    onClose={() => setChattingLead(null)}
                    lead={chattingLead}
                />
            )}
        </>
    );
};

export default AllLeadsTable;
