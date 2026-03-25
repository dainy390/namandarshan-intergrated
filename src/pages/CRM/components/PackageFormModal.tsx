import { getApiUrl, readJsonResponse } from "@/utils/api";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import ConversionDetailsModal from "./ConversionDetailsModal";
import { getCRMHeaders, getCRMUser } from "@/utils/crm";

const PackageFormModal = ({ isOpen, onClose, onSuccess, package: pkg }: any) => {
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showConversionModal, setShowConversionModal] = useState(false);
    const [formData, setFormData] = useState({
        name: "", email: "", mobile: "", packageName: "", travelDate: "", travelers: "1",
        adults: "1", children: "0", assignedTo: "", status: "new lead", notes: "",
        nextActionDate: "", nextActionType: "", nextActionNotes: "",
        source: "website", referredBy: ""
    });

    useEffect(() => {
        if (pkg) {
            setFormData({
                name: pkg.leadInformation?.name || pkg.userDetails?.name || "",
                email: pkg.leadInformation?.email || pkg.userDetails?.email || "",
                mobile: pkg.contactDetails?.mobile || pkg.userDetails?.mobile || pkg.userDetails?.whatsapp || "",
                packageName: pkg.templeAndDate?.temple || pkg.templeAndDate?.serviceType || pkg.serviceName || "",
                travelDate: pkg.templeAndDate?.preferredDate?.split("T")[0] || (pkg.bookingDetails?.date ? new Date(pkg.bookingDetails.date).toISOString().split("T")[0] : ""),
                travelers: pkg.notes?.travelers || pkg.bookingDetails?.numberOfPeople?.toString() || "1",
                adults: pkg.notes?.adults || "1",
                children: pkg.notes?.children || "0",
                assignedTo: pkg.assignedTo || "",
                status: pkg.currentStage || pkg.status || "new lead",
                notes: pkg.notes?.notes || (typeof pkg.notes === 'string' ? pkg.notes : "") || "",
                nextActionDate: pkg.nextAction?.actionDate?.split("T")[0] || "",
                nextActionType: pkg.nextAction?.actionType || "",
                nextActionNotes: pkg.nextAction?.notes || "",
                source: pkg.source || pkg.leadInformation?.source || "website",
                referredBy: pkg.referredBy || pkg.leadInformation?.referredBy || ""
            });
        }

    }, [pkg]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const currentStatus = pkg?.status || pkg?.currentStage || "new lead";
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
        const payload = {
            type: "yatra",
            serviceName: formData.packageName,
            userDetails: {
                name: formData.name,
                email: formData.email,
                mobile: formData.mobile,
                whatsapp: formData.mobile
            },
            bookingDetails: {
                date: formData.travelDate,
                numberOfPeople: formData.travelers,
                adults: formData.adults,
                children: formData.children,
                ...(extraData || {})
            },
            status: formData.status,
            assignedTo: formData.assignedTo,
            source: formData.source,
            referredBy: formData.referredBy,
            notes: formData.notes,
            nextAction: formData.nextActionDate ? {
                actionDate: formData.nextActionDate,
                actionType: formData.nextActionType,
                notes: formData.nextActionNotes
            } : undefined
        };

        try {
            const url = pkg ? `/api/crm/bookings/${pkg._id}` : "/api/crm/bookings";
            const response = await fetch(getApiUrl(url), {
                method: pkg ? "PUT" : "POST",
                headers: getCRMHeaders(getCRMUser(), true),
                body: JSON.stringify(payload)
            });
            const data = await readJsonResponse(response);
            if (data.success) {
                toast({ title: "Success", description: pkg ? "Package updated" : "Package created" });
                onSuccess();
            } else {
                toast({ variant: "destructive", title: "Error", description: data.message || "Failed to save" });
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to save" });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{pkg ? "Edit" : "New"} Yatra Inquiry</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        <h3 className="font-semibold text-sm">Customer Information</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div><Label>Name *</Label><Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required /></div>
                            <div><Label>Mobile *</Label><Input value={formData.mobile} onChange={(e) => setFormData({ ...formData, mobile: e.target.value })} required /></div>
                            <div className="col-span-2"><Label>Email</Label><Input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} /></div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="font-semibold text-sm">Yatra Details</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Select Yatra/Package *</Label>
                                <Select value={formData.packageName} onValueChange={(val) => setFormData({ ...formData, packageName: val })}>
                                    <SelectTrigger><SelectValue placeholder="Select yatra" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Char Dham Yatra">Char Dham Yatra</SelectItem>
                                        <SelectItem value="Shirdi Darshan">Shirdi Darshan</SelectItem>
                                        <SelectItem value="Kedarnath Trek">Kedarnath Trek</SelectItem>
                                        <SelectItem value="Vaishno Devi">Vaishno Devi</SelectItem>
                                        <SelectItem value="South India Temples">South India Temples</SelectItem>
                                        <SelectItem value="Ayodhya-Varanasi-Prayagraj">Ayodhya-Varanasi-Prayagraj</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div><Label>Travel Date *</Label><Input type="date" value={formData.travelDate} onChange={(e) => setFormData({ ...formData, travelDate: e.target.value })} required /></div>
                            <div><Label>Adults</Label><Input type="number" min="1" value={formData.adults} onChange={(e) => setFormData({ ...formData, adults: e.target.value, travelers: (parseInt(e.target.value) + parseInt(formData.children)).toString() })} /></div>
                            <div><Label>Children</Label><Input type="number" min="0" value={formData.children} onChange={(e) => setFormData({ ...formData, children: e.target.value, travelers: (parseInt(formData.adults) + parseInt(e.target.value)).toString() })} /></div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="font-semibold text-sm">Assignment & Status</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div><Label>Assigned To</Label><Input value={formData.assignedTo} onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })} /></div>
                            <div>
                                <Label>Status</Label>
                                <Select value={formData.status} onValueChange={(val) => setFormData({ ...formData, status: val })}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="new lead">New Lead</SelectItem>
                                        <SelectItem value="contacted">Contacted</SelectItem>
                                        <SelectItem value="confirmed">Confirmed</SelectItem>
                                        <SelectItem value="converted/won">Converted/Won</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="font-semibold text-sm">Source Information</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Lead Source</Label>
                                <Select value={formData.source} onValueChange={(val) => setFormData({ ...formData, source: val })}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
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
                                    <Label>Referred By</Label>
                                    <Input value={formData.referredBy} onChange={(e) => setFormData({ ...formData, referredBy: e.target.value })} placeholder="Name of referrer" />
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="font-semibold text-sm">Next Action</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Action Date {formData.status !== 'not interested' && <span className="text-red-500">*</span>}</Label>
                                <Input type="date" value={formData.nextActionDate} onChange={(e) => setFormData({ ...formData, nextActionDate: e.target.value })} />
                            </div>
                            <div>
                                <Label>Action Type {formData.status !== 'not interested' && <span className="text-red-500">*</span>}</Label>
                                <Select value={formData.nextActionType} onValueChange={(val) => setFormData({ ...formData, nextActionType: val })}>
                                    <SelectTrigger><SelectValue placeholder="Select action type" /></SelectTrigger>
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
                                <Label>Action Notes {formData.status !== 'not interested' && <span className="text-red-500">*</span>}</Label>
                                <Textarea value={formData.nextActionNotes} onChange={(e) => setFormData({ ...formData, nextActionNotes: e.target.value })} placeholder="Details about the next action..." rows={2} />
                            </div>
                        </div>
                    </div>

                    <div>
                        <Label>Notes {formData.status !== 'not interested' && !formData.nextActionNotes && <span className="text-red-500">*</span>}</Label>
                        <Textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} rows={3} />
                    </div>

                    <div className="flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting} className="bg-green-600 hover:bg-green-700">
                            {isSubmitting ? "Saving..." : pkg ? "Update" : "Create"}
                        </Button>
                    </div>
                </form>
            </DialogContent>

            {showConversionModal && (
                <ConversionDetailsModal
                    isOpen={showConversionModal}
                    onClose={() => setShowConversionModal(false)}
                    lead={pkg || { bookingDetails: {} }}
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

export default PackageFormModal;
