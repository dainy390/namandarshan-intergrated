import { getApiUrl, readJsonResponse } from "@/utils/api";
import MobileBookingCard from "@/components/crm/MobileBookingCard";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, Star, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import NotesDialog from "@/components/crm/NotesDialog";
import TakeLeadCell from "@/components/crm/TakeLeadCell";
import NextActionCell from "@/components/crm/NextActionCell";
import WhatsAppChatModal from "./WhatsAppChatModal";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getCRMHeaders, getCRMUser, normalizeCRMRole } from "@/utils/crm";

interface OpsTableProps {
    data: any[];
    onRefresh: () => void;
    onEdit: (item: any) => void;
    onView?: (item: any) => void;
    sortConfig?: { key: string; direction: "asc" | "desc" } | null;
    onSort?: (key: string) => void;
    pagination?: { total: number; page: number; limit: number; pages: number };
}

const OpsTable = ({ data, onRefresh, onEdit, onView, sortConfig, onSort, pagination }: OpsTableProps) => {
    const { toast } = useToast();
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [chattingLead, setChattingLead] = useState<any | null>(null);
    const [sendingFeedback, setSendingFeedback] = useState<string | null>(null);
    const [updatingTripStatus, setUpdatingTripStatus] = useState<string | null>(null);
    const user = getCRMUser();

    const handleSendFeedback = async (item: any) => {
        setSendingFeedback(item._id);
        try {
            const token = localStorage.getItem('opsToken') || localStorage.getItem('crmToken');
            const userId = user?.userId || user?._id;
            const response = await fetch(getApiUrl(`/api/crm/bookings/${item._id}/send-feedback`), {
                method: "POST",
                headers: getCRMHeaders(user, true)
            });
            const result = await readJsonResponse(response);
            if (result.success) {
                toast({ title: "Success", description: "Feedback email sent successfully." });
                onRefresh();
            } else {
                toast({ variant: "destructive", title: "Error", description: result.message || "Failed to send feedback email." });
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to send feedback email." });
        } finally {
            setSendingFeedback(null);
        }
    };

    const handleTripStatusChange = async (item: any, val: string) => {
        setUpdatingTripStatus(item._id);
        try {
            const token = localStorage.getItem('opsToken') || localStorage.getItem('crmToken');
            const isCompleted = val === "Yes";
            const response = await fetch(getApiUrl(`/api/crm/bookings/${item._id}`), {
                method: "PUT",
                headers: getCRMHeaders(user, true),
                body: JSON.stringify({ isTripCompleted: isCompleted })
            });
            const result = await readJsonResponse(response);
            if (result.success) {
                toast({ title: "Updated", description: `Trip marked as ${isCompleted ? 'completed' : 'not completed'}` });
                onRefresh();
            } else {
                toast({ variant: "destructive", title: "Error", description: result.message || "Failed to update trip status." });
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to update trip status." });
        } finally {
            setUpdatingTripStatus(null);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            const response = await fetch(getApiUrl(`/api/crm/bookings/${id}`), {
                method: "DELETE",
                headers: getCRMHeaders(user),
            });
            const result = await readJsonResponse(response);
            if (result.success) {
                toast({ title: "Success", description: "Fulfilment deleted successfully" });
                onRefresh();
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to delete" });
        } finally {
            setDeletingId(null);
        }
    };

    const getStatusColor = (status: string) => {
        const colors: any = {
            pending: "bg-yellow-100 text-yellow-800",
            confirmed: "bg-blue-100 text-blue-800",
            "in-progress": "bg-purple-100 text-purple-800",
            completed: "bg-green-100 text-green-800",
            cancelled: "bg-red-100 text-red-800",
            "maybe later": "bg-pink-100 text-pink-800",
        };
        return colors[status] || "bg-gray-100 text-gray-800";
    };

    const renderRating = (rating: number = 0) => {
        return (
            <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={`w-4 h-4 ${star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                    />
                ))}
            </div>
        );
    };

    const renderSortIcon = (key: string) => {
        if (!sortConfig || sortConfig.key !== key) return null;
        return sortConfig.direction === "asc" ? " ↑" : " ↓";
    };

    const handleSort = (key: string) => {
        if (onSort) onSort(key);
    };

    const getSerialNo = (index: number) => {
        if (!pagination) return index + 1;
        const { total, page, limit } = pagination;
        // If sorting by createdAt DESC (newest first), reverse the numbering
        if (sortConfig?.key === "createdAt" && sortConfig.direction === "desc") {
            return total - ((page - 1) * limit) - index;
        }
        // Default or ASC: sequential
        return ((page - 1) * limit) + index + 1;
    };

    if (data.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow p-12 text-center">
                <p className="text-gray-500 text-lg">No fulfilment records found</p>
                <p className="text-gray-400 text-sm mt-2">Click "Manual Add" to create a fulfilment record</p>
            </div>
        );
    }

    return (
        <>
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gray-50">
                                <TableHead className="font-semibold">S.NO</TableHead>
                                <TableHead onClick={() => handleSort("userDetails.name")} className="font-semibold cursor-pointer hover:bg-gray-100">LEAD INFO{renderSortIcon("userDetails.name")}</TableHead>
                                <TableHead onClick={() => handleSort("createdAt")} className="font-semibold cursor-pointer hover:bg-gray-100">CREATED AT{renderSortIcon("createdAt")}</TableHead>
                                <TableHead onClick={() => handleSort("bookingDetails.date")} className="font-semibold cursor-pointer hover:bg-gray-100">PAYMENT DATE{renderSortIcon("bookingDetails.date")}</TableHead>
                                <TableHead onClick={() => handleSort("bookingDetails.amount")} className="font-semibold cursor-pointer hover:bg-gray-100">RECEIVED (₹){renderSortIcon("bookingDetails.amount")}</TableHead>
                                <TableHead className="font-semibold">PAYMENT MODE</TableHead>
                                <TableHead onClick={() => handleSort("serviceName")} className="font-semibold cursor-pointer hover:bg-gray-100">SERVICE DETAILS{renderSortIcon("serviceName")}</TableHead>
                                <TableHead className="font-semibold">HOTEL & TAXI</TableHead>
                                <TableHead className="font-semibold">EXTRA SERVICES</TableHead>
                                <TableHead onClick={() => handleSort("assignedTo")} className="font-semibold cursor-pointer hover:bg-gray-100">TAKE LEAD / ASSIGNED TO{renderSortIcon("assignedTo")}</TableHead>
                                <TableHead className="font-semibold">NEXT ACTION</TableHead>
                                <TableHead className="font-semibold cursor-pointer hover:bg-gray-100">TRIP COMPLETED</TableHead>

                                <TableHead onClick={() => handleSort("status")} className="font-semibold cursor-pointer hover:bg-gray-100">STATUS / SOURCE{renderSortIcon("status")}</TableHead>
                                <TableHead onClick={() => handleSort("bookingDetails.panditPayment")} className="font-semibold cursor-pointer hover:bg-gray-100">PANDIT PAYMENT{renderSortIcon("bookingDetails.panditPayment")}</TableHead>
                                <TableHead onClick={() => handleSort("bookingDetails.rating")} className="font-semibold cursor-pointer hover:bg-gray-100">RATING{renderSortIcon("bookingDetails.rating")}</TableHead>
                                <TableHead className="font-semibold">ACTION</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data.map((item: any, index: number) => {
                                return (
                                    <TableRow key={item._id} className="hover:bg-gray-50">
                                        <TableCell className="font-medium">{getSerialNo(index)}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="font-medium">{item.userDetails?.name || "N/A"}</span>
                                                <span className="text-xs text-gray-500">{item.userDetails?.mobile || "N/A"}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-xs text-gray-500">
                                            {item.createdAt ? new Date(item.createdAt).toLocaleString("en-IN") : "-"}
                                        </TableCell>
                                        <TableCell>{item.bookingDetails?.date ? new Date(item.bookingDetails.date).toLocaleDateString("en-IN") : "-"}</TableCell>
                                        <TableCell className="font-semibold text-green-600">₹{item.bookingDetails?.amount || 0}</TableCell>
                                        <TableCell>
                                            <span className="text-xs font-medium px-2 py-1 bg-gray-100 rounded-full">
                                                {item.bookingDetails?.paymentMode || "N/A"}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="text-sm font-medium">{item.serviceName || "N/A"}</span>
                                                <span className="text-xs text-gray-500 capitalize">{item.type || "-"}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col gap-1 text-xs">
                                                <div>🏨 {item.bookingDetails?.hotel || "No"}</div>
                                                <div>🚖 {item.bookingDetails?.taxi || "No"}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-xs text-gray-500 whitespace-normal break-words min-w-[150px]">
                                                {item.bookingDetails?.extraServices || "-"}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <TakeLeadCell
                                                bookingId={item._id}
                                                assignedTo={item.assignedTo}
                                                performanceOwnerUserId={item.performanceOwnerUserId}
                                                onUpdate={onRefresh}
                                                type="merged"
                                                leadName={item.userDetails?.name}
                                                serviceType={item.serviceName || item.type}
                                                bookingType={item.source || item.leadInformation?.source || "CRM"}
                                                contactNumber={item.userDetails?.whatsapp || item.userDetails?.mobile}
                                                currentStatus={item.status}
                                                modelType="booking"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <NextActionCell
                                                date={item.nextAction?.actionDate}
                                                actionType={item.nextAction?.actionType}
                                                notes={item.nextAction?.notes || item.notes}
                                            />
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex flex-col gap-2 min-w-[120px]">
                                                <Select
                                                    value={item.isTripCompleted ? "Yes" : "No"}
                                                    onValueChange={(val) => handleTripStatusChange(item, val)}
                                                    disabled={updatingTripStatus === item._id}
                                                >
                                                    <SelectTrigger className="h-8 text-xs">
                                                        <SelectValue placeholder="No" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="No">No</SelectItem>
                                                        <SelectItem value="Yes">Yes</SelectItem>
                                                    </SelectContent>
                                                </Select>

                                                {item.isTripCompleted && (
                                                    item.feedbackSent ? (
                                                        <span className="inline-flex items-center justify-center px-2 py-1 rounded text-[10px] font-medium bg-green-100 text-green-800">
                                                            Feedback Sent
                                                        </span>
                                                    ) : (
                                                        <>
                                                            <Button
                                                                size="sm"
                                                                className="h-8 text-[10px] w-full bg-blue-600 hover:bg-blue-700 font-semibold"
                                                                onClick={() => handleSendFeedback(item)}
                                                                disabled={sendingFeedback === item._id || !item.userDetails?.email}
                                                            >
                                                                {sendingFeedback === item._id ? "Sending..." : "Send Feedback"}
                                                            </Button>
                                                            {!item.userDetails?.email && (
                                                                <span className="text-[10px] text-red-500 text-center">No Email on file</span>
                                                            )}
                                                        </>
                                                    )
                                                )}
                                            </div>
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex flex-col gap-1 items-start">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                                                    {(item.status || "pending").toUpperCase()}
                                                    {item.status === 'maybe later' && item.maybeLaterDate && (
                                                        <span className="block text-[10px] mt-0.5">
                                                            {new Date(item.maybeLaterDate).toLocaleDateString("en-IN")}
                                                        </span>
                                                    )}
                                                </span>
                                                <span className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold ml-1">
                                                    {item.source || item.leadInformation?.source || "CRM"}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-mono text-xs">
                                            {item.bookingDetails?.panditPayment ? `₹${item.bookingDetails.panditPayment}` : "-"}
                                        </TableCell>
                                        <TableCell>
                                            {renderRating(item.bookingDetails?.rating || 0)}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button variant="ghost" size="sm" onClick={() => setChattingLead(item)} title="WhatsApp Chat">
                                                    <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                                                </Button>
                                                <Button variant="ghost" size="sm" onClick={() => onView?.(item)}>
                                                    <Eye className="w-4 h-4 text-purple-600" />
                                                </Button>
                                                <Button variant="ghost" size="sm" onClick={() => onEdit(item)}>
                                                    <Pencil className="w-4 h-4 text-blue-600" />
                                                </Button>
                                                {normalizeCRMRole(user?.role) !== 'manager' && (
                                                    <Button variant="ghost" size="sm" onClick={() => setDeletingId(item.leadId)}>
                                                        <Trash2 className="w-4 h-4 text-red-600" />
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </div>
            </div >

            <AlertDialog open={!!deletingId} onOpenChange={(open) => !open && setDeletingId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>This will permanently delete the fulfilment record.</AlertDialogDescription>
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

export default OpsTable;
