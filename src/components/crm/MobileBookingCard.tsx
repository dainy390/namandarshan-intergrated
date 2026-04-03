import React from 'react';
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, Eye } from "lucide-react";
import TakeLeadCell from "./TakeLeadCell";
import NextActionCell from "./NextActionCell";
import NotesDialog from "./NotesDialog";
import { getCRMUser, normalizeCRMRole } from "@/utils/crm";

interface MobileBookingCardProps {
    item: any;
    onEdit?: (item: any) => void;
    onView?: (item: any) => void;
    onRefresh: () => void;
    setDeletingId: (id: string) => void;
}

const MobileBookingCard: React.FC<MobileBookingCardProps> = ({ item, onEdit, onView, onRefresh, setDeletingId }) => {
    const user = getCRMUser();

    const getStatusColor = (status: string) => {
        const colors: any = {
            "new lead": "bg-blue-100 text-blue-800",
            new: "bg-blue-100 text-blue-800",
            contacted: "bg-yellow-100 text-yellow-800",
            confirmed: "bg-green-100 text-green-800",
            completed: "bg-gray-100 text-gray-800",
            cancelled: "bg-red-100 text-red-800",
            "maybe later": "bg-pink-100 text-pink-800",
            "in-progress": "bg-purple-100 text-purple-800",
        };
        return colors[status?.toLowerCase()] || "bg-gray-100 text-gray-800";
    };

    return (
        <div className="bg-white rounded-lg shadow p-4 mb-4 border border-gray-100">
            {/* Header: Service Name & Status Badge */}
            <div className="flex justify-between items-start mb-3">
                <div>
                    <h3 className="font-semibold text-gray-800 text-lg">
                        {item.serviceName || "Service"}
                    </h3>
                    <p className="text-xs text-gray-500 uppercase">{item.type || "General"}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium uppercase ${getStatusColor(item.status)}`}>
                        {item.status || "Pending"}
                    </span>
                    {item.status === 'maybe later' && item.maybeLaterDate && (
                        <span className="text-[10px] text-pink-700">
                            {new Date(item.maybeLaterDate).toLocaleDateString("en-IN")}
                        </span>
                    )}
                </div>
            </div>

            {/* Lead Info */}
            <div className="mb-4 pb-3 border-b border-gray-100">
                <p className="font-medium text-gray-900">{item.userDetails?.name || "No Name"}</p>
                <div className="flex gap-3 text-sm mt-1">
                    <a href={`tel:${item.userDetails?.mobile}`} className="text-blue-600 hover:underline flex items-center gap-1">
                        📞 {item.userDetails?.mobile || "N/A"}
                    </a>
                </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm mb-4">
                <div>
                    <span className="text-gray-500 text-xs block">Date</span>
                    <span className="font-medium">
                        {item.bookingDetails?.date ? new Date(item.bookingDetails.date).toLocaleDateString("en-IN") : "-"}
                    </span>
                </div>
                <div>
                    <span className="text-gray-500 text-xs block">Amount</span>
                    <span className="font-medium text-green-600">
                        ₹{item.bookingDetails?.amount || 0}
                    </span>
                </div>
                <div>
                    <span className="text-gray-500 text-xs block">Current Handler</span>
                    <span className="font-medium text-purple-700 block">
                        {item.assignedTo || "Unassigned"}
                    </span>
                    {item.performanceOwnerUserId && item.performanceOwnerUserId !== item.assignedTo && (
                        <span className="text-[11px] text-gray-500">
                            Credit: {item.performanceOwnerUserId}
                        </span>
                    )}
                </div>
                <div>
                    <span className="text-gray-500 text-xs block">Next Action</span>
                    <NextActionCell
                        date={item.nextAction?.actionDate || item.nextAction?.dueDate}
                        actionType={item.nextAction?.actionType || item.nextAction?.action}
                        notes={item.nextAction?.notes || item.notes}
                        maxChars={40}
                    />
                </div>
            </div>

            {/* Actions Row */}
            <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-gray-100 bg-gray-50 -mx-4 -mb-4 p-3 rounded-b-lg">
                <div className="flex gap-2">
                    <TakeLeadCell
                        bookingId={item._id}
                        assignedTo={item.assignedTo}
                        performanceOwnerUserId={item.performanceOwnerUserId}
                        onUpdate={onRefresh}
                        type="action"
                        leadName={item.userDetails?.name}
                        serviceType={item.serviceName || item.type}
                        bookingType={item.source || "Website"}
                        contactNumber={item.userDetails?.mobile || item.userDetails?.whatsapp}
                        currentStatus={item.status}
                        modelType={item.source === 'lead' ? 'lead' : 'booking'}
                    />
                    <NotesDialog
                        initialNotes={item.notes}
                        bookingId={item._id}
                        onUpdate={onRefresh}
                        trigger={
                            <Button variant="outline" size="sm" className="h-8">
                                📝 Notes
                            </Button>
                        }
                    />
                </div>

                <div className="flex gap-1">
                    {onView && (
                        <Button variant="ghost" size="sm" onClick={() => onView(item)} className="h-8 w-8 p-0">
                            <Eye className="w-4 h-4 text-indigo-600" />
                        </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => onEdit?.(item)} className="h-8 w-8 p-0">
                        <Pencil className="w-4 h-4 text-blue-600" />
                    </Button>
                    {normalizeCRMRole(user?.role) !== 'manager' && (
                        <Button variant="ghost" size="sm" onClick={() => setDeletingId(item._id)} className="h-8 w-8 p-0">
                            <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MobileBookingCard;
