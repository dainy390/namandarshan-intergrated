import { getApiUrl, readJsonResponse } from "@/utils/api";
import { getCRMHeaders, getCRMUser } from "@/utils/crm";
import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import ConversionDetailsModal from "./ConversionDetailsModal";

interface DarshanFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    booking?: any | null;
}

const DarshanFormModal = ({ isOpen, onClose, onSuccess, booking }: DarshanFormModalProps) => {
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showConversionModal, setShowConversionModal] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        mobile: "",
        temple: "",
        darshanType: "",
        preferredDate: "",
        assignedTo: "",
        status: "new lead",
        notes: "",
        nextActionDate: "",
        nextActionType: "",
        nextActionNotes: "",
        source: "website",
        referredBy: "",
    });

    useEffect(() => {
        if (booking) {
            setFormData({
                name: booking.userDetails?.name || booking.leadInformation?.name || "",
                email: booking.userDetails?.email || booking.leadInformation?.email || "",
                mobile: booking.userDetails?.mobile || booking.userDetails?.whatsapp || booking.contactDetails?.mobile || "",
                temple: booking.serviceName || booking.templeAndDate?.temple || "",
                darshanType: booking.bookingDetails?.darshanType || booking.templeAndDate?.serviceType || "",
                preferredDate: booking.bookingDetails?.date?.split("T")[0] || booking.templeAndDate?.preferredDate?.split("T")[0] || "",
                assignedTo: booking.assignedTo || "",
                status: booking.status || booking.currentStage || "new lead",
                notes: booking.bookingDetails?.message || booking.notes || "",
                nextActionDate: booking.nextAction?.actionDate?.split("T")[0] || "",
                nextActionType: booking.nextAction?.actionType || "",
                nextActionNotes: booking.nextAction?.notes || "",
                source: booking.source || booking.leadInformation?.source || "website",
                referredBy: booking.referredBy || booking.leadInformation?.referredBy || "",
            });
        }
    }, [booking]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const currentStatus = booking?.status || booking?.currentStage || "new lead";
        if (formData.status === "converted/won" && currentStatus !== "converted/won") {
            setShowConversionModal(true);
            return;
        }

        // Validate Next Action fields if stage is not "not interested"
        if (formData.status !== "not interested") {
            const hasActionDate = !!formData.nextActionDate;
            const hasActionType = !!formData.nextActionType;
            const hasNotes = !!formData.notes.trim() || !!formData.nextActionNotes.trim();

            if (!hasActionDate || !hasActionType || !hasNotes) {
                toast({ 
                    variant: "destructive", 
                    title: "Missing Details", 
                    description: "Action Date, Action Type, and Notes are mandatory unless the status is 'Not Interested'." 
                });
                return;
            }
        }

        await doSubmit();
    };

    const doSubmit = async (extraData: any = null) => {
        setIsSubmitting(true);

        // Use bookings schema format to match existing MongoDB data
        const payload = {
            type: "darshan",
            serviceName: formData.temple,
            serviceId: formData.darshanType || "",
            userDetails: {
                name: formData.name,
                email: formData.email,
                mobile: formData.mobile,
                whatsapp: formData.mobile,
            },
            bookingDetails: {
                date: formData.preferredDate,
                darshanType: formData.darshanType,
                message: formData.notes || "",
                ...(extraData || {})
            },
            nextAction: formData.nextActionDate ? {
                actionDate: formData.nextActionDate,
                actionType: formData.nextActionType,
                notes: formData.nextActionNotes
            } : undefined,
            status: formData.status || "pending",
            assignedTo: formData.assignedTo,
            source: formData.source,
            referredBy: formData.referredBy,
        };

        // Get user for RBAC
        const user = getCRMUser();

        try {
            const url = booking
                ? `/api/crm/bookings/${booking._id}`
                : "/api/crm/bookings";
            const method = booking ? "PUT" : "POST";

            const response = await fetch(getApiUrl(url), {
                method,
                headers: getCRMHeaders(user, true),
                body: JSON.stringify(payload),
            });

            const data = await readJsonResponse(response);

            if (data.success) {
                toast({
                    title: "Success",
                    description: booking
                        ? "Darshan booking updated successfully"
                        : "Darshan booking created successfully",
                });
                onSuccess();
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: data.message || "Failed to save booking",
                });
            }
        } catch (error) {
            console.error("Error saving booking:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to save booking",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>
                        {booking ? "Edit Darshan Booking" : "New Darshan Booking"}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Devotee Information */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-sm text-gray-700">Devotee Information</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="name">Name *</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="mobile">Mobile *</Label>
                                <Input
                                    id="mobile"
                                    value={formData.mobile}
                                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="col-span-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Temple & Darshan Details */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-sm text-gray-700">Temple & Darshan Details</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="temple">Temple *</Label>
                                <Input
                                    id="temple"
                                    value={formData.temple}
                                    onChange={(e) => setFormData({ ...formData, temple: e.target.value })}
                                    required
                                    placeholder="Enter temple name"
                                />
                            </div>
                            <div>
                                <Label htmlFor="darshanType">Darshan Type *</Label>
                                <Input
                                    id="darshanType"
                                    value={formData.darshanType}
                                    onChange={(e) => setFormData({ ...formData, darshanType: e.target.value })}
                                    required
                                    placeholder="Enter type (e.g. VIP, General)"
                                />
                            </div>
                            <div>
                                <Label htmlFor="preferredDate">Preferred Date *</Label>
                                <Input
                                    id="preferredDate"
                                    type="date"
                                    value={formData.preferredDate}
                                    onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* Assignment & Status */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-sm text-gray-700">Assignment & Status</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="assignedTo">Assigned To</Label>
                                <Input
                                    id="assignedTo"
                                    value={formData.assignedTo}
                                    onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                                    placeholder="Agent name"
                                />
                            </div>
                            <div>
                                <Label htmlFor="status">Status</Label>
                                <Select value={formData.status} onValueChange={(val) => setFormData({ ...formData, status: val })}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="new lead">New Lead</SelectItem>
                                        <SelectItem value="contacted">Contacted</SelectItem>
                                        <SelectItem value="not reachable">Not Reachable</SelectItem>
                                        <SelectItem value="interested">Interested</SelectItem>
                                        <SelectItem value="follow-up schedule">Follow-up Schedule</SelectItem>
                                        <SelectItem value="proposal shared">Proposal Shared</SelectItem>
                                        <SelectItem value="negotiation">Negotiation</SelectItem>
                                        <SelectItem value="converted/won">Converted/Won</SelectItem>
                                        <SelectItem value="not interested">Not Interested</SelectItem>
                                        <SelectItem value="lost">Lost</SelectItem>
                                        <SelectItem value="duplicate/invalid">Duplicate/Invalid</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>

                    {/* Source Information */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-sm text-gray-700">Source Information</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="source">Lead Source</Label>
                                <Select value={formData.source} onValueChange={(val) => setFormData({ ...formData, source: val })}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="website">Website</SelectItem>
                                        <SelectItem value="call">Call</SelectItem>
                                        <SelectItem value="whatsapp">WhatsApp</SelectItem>
                                        <SelectItem value="referral">Referral</SelectItem>
                                        <SelectItem value="travel agent">Travel Agent</SelectItem>
                                        <SelectItem value="social media">Social Media</SelectItem>
                                        <SelectItem value="direct">Direct</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            {formData.source === 'referral' && (
                                <div>
                                    <Label htmlFor="referredBy">Referred By</Label>
                                    <Input
                                        id="referredBy"
                                        value={formData.referredBy}
                                        onChange={(e) => setFormData({ ...formData, referredBy: e.target.value })}
                                        placeholder="Name of referrer"
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Next Action */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-sm text-gray-700">Next Action</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="nextActionDate">Action Date {formData.status !== 'not interested' && <span className="text-red-500">*</span>}</Label>
                                <Input
                                    id="nextActionDate"
                                    type="date"
                                    value={formData.nextActionDate}
                                    onChange={(e) => setFormData({ ...formData, nextActionDate: e.target.value })}
                                />
                            </div>
                            <div>
                                <Label htmlFor="nextActionType">Action Type {formData.status !== 'not interested' && <span className="text-red-500">*</span>}</Label>
                                <Select value={formData.nextActionType} onValueChange={(val) => setFormData({ ...formData, nextActionType: val })}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select action type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="call">📞 Call</SelectItem>
                                        <SelectItem value="email">✉️ Email</SelectItem>
                                        <SelectItem value="whatsapp">💬 WhatsApp</SelectItem>
                                        <SelectItem value="follow-up">🔄 Follow-up</SelectItem>
                                        <SelectItem value="send-proposal">📋 Send Proposal</SelectItem>
                                        <SelectItem value="meeting">🤝 Meeting</SelectItem>
                                        <SelectItem value="other">⚙️ Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="col-span-2">
                                <Label htmlFor="nextActionNotes">Action Notes {formData.status !== 'not interested' && <span className="text-red-500">*</span>}</Label>
                                <Textarea
                                    id="nextActionNotes"
                                    value={formData.nextActionNotes}
                                    onChange={(e) => setFormData({ ...formData, nextActionNotes: e.target.value })}
                                    placeholder="Details about the next action..."
                                    rows={2}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Notes */}
                    <div>
                        <Label htmlFor="notes">Notes {formData.status !== 'not interested' && !formData.nextActionNotes && <span className="text-red-500">*</span>}</Label>
                        <Textarea
                            id="notes"
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            placeholder="Any special requests or requirements..."
                            rows={3}
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-orange-600 hover:bg-orange-700"
                        >
                            {isSubmitting ? "Saving..." : booking ? "Update Booking" : "Create Booking"}
                        </Button>
                    </div>
                </form>
            </DialogContent>

            {showConversionModal && (
                <ConversionDetailsModal
                    isOpen={showConversionModal}
                    onClose={() => setShowConversionModal(false)}
                    lead={booking || { bookingDetails: {} }}
                    onConfirm={async (data) => {
                        await doSubmit(data);
                        setShowConversionModal(false);
                        onClose();
                    }}
                />
            )}
        </Dialog>
    );
};

export default DarshanFormModal;
