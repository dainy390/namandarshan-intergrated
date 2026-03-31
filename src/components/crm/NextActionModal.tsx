import { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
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
import { getApiUrl } from "@/utils/api";
import { getCRMHeaders, getCRMUser } from "@/utils/crm";
import { CalendarCheck, AlertTriangle } from "lucide-react";

interface NextActionModalProps {
    isOpen: boolean;
    /** The record ID to update (leadId for Lead model, _id for Booking model) */
    recordId: string;
    /** The full API endpoint, e.g. /api/crm/leads/LEAD000001 or /api/crm/bookings/abc123 */
    endpoint: string;
    /** Whether this is a Lead model (uses action/dueDate) or Booking model (uses actionType/actionDate) */
    modelType: "lead" | "booking";
    /** Lead/devotee name for display */
    leadName?: string;
    onSuccess: () => void;
}

const ACTION_TYPES = [
    { value: "call", label: "📞 Call" },
    { value: "whatsapp", label: "💬 WhatsApp" },
    { value: "email", label: "✉️ Email" },
    { value: "follow-up", label: "🔄 Follow-up" },
    { value: "send-proposal", label: "📋 Send Proposal" },
    { value: "meeting", label: "🤝 Meeting" },
    { value: "other", label: "⚙️ Other" },
];

const NextActionModal = ({
    isOpen,
    recordId,
    endpoint,
    modelType,
    leadName,
    onSuccess,
}: NextActionModalProps) => {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [actionType, setActionType] = useState("");
    const [actionDate, setActionDate] = useState("");
    const [notes, setNotes] = useState("");

    // Get today's date in YYYY-MM-DD for min date
    const today = new Date().toISOString().split("T")[0];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!actionType || !actionDate || !notes.trim()) {
            toast({
                variant: "destructive",
                title: "All Fields Required",
                description:
                    "Please fill in the action type, date, and notes to proceed.",
            });
            return;
        }

        setIsLoading(true);
        const user = getCRMUser();

        try {
            // Build the nextAction payload based on model type
            const nextAction =
                modelType === "lead"
                    ? {
                        action: actionType,
                        dueDate: actionDate,
                        notes: notes.trim(),
                    }
                    : {
                        actionType: actionType,
                        actionDate: actionDate,
                        notes: notes.trim(),
                    };

            const response = await fetch(getApiUrl(endpoint), {
                method: "PUT",
                headers: getCRMHeaders(user, true),
                body: JSON.stringify({ nextAction }),
            });

            const data = await response.json();

            if (data.success) {
                toast({
                    title: "Next Action Set ✓",
                    description: `Follow-up scheduled for ${new Date(actionDate).toLocaleDateString("en-IN")}`,
                });
                onSuccess();
            } else {
                toast({
                    variant: "destructive",
                    title: "Save Failed",
                    description: data.message || "Could not save next action.",
                });
            }
        } catch (error) {
            console.error("NextActionModal error:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to save next action.",
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog
            open={isOpen}
            // Prevent closing by clicking outside or pressing Escape — agent MUST fill this
            onOpenChange={() => { }}
        >
            <DialogContent
                className="max-w-md"
                // Remove close button by overriding default
                onInteractOutside={(e) => e.preventDefault()}
                onEscapeKeyDown={(e) => e.preventDefault()}
            >
                <DialogHeader>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="bg-orange-100 rounded-full p-2">
                            <CalendarCheck className="h-6 w-6 text-orange-600" />
                        </div>
                        <div>
                            <DialogTitle className="text-lg">
                                Set Your Next Action
                            </DialogTitle>
                            <DialogDescription className="text-sm mt-0.5">
                                {leadName ? (
                                    <>
                                        You've taken{" "}
                                        <span className="font-semibold text-foreground">
                                            {leadName}
                                        </span>
                                        's lead.
                                    </>
                                ) : (
                                    "You've taken this lead."
                                )}{" "}
                                Schedule your next action to proceed.
                            </DialogDescription>
                        </div>
                    </div>

                    {/* Warning banner */}
                    <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800 mt-2">
                        <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0 text-amber-600" />
                        <span>
                            You <strong>must</strong> fill this before continuing. Every lead requires a follow-up plan.
                        </span>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                    {/* Action Type */}
                    <div className="space-y-1.5">
                        <Label htmlFor="nextActionType">
                            Action Type <span className="text-red-500">*</span>
                        </Label>
                        <Select value={actionType} onValueChange={setActionType}>
                            <SelectTrigger id="nextActionType" className="w-full">
                                <SelectValue placeholder="What will you do?" />
                            </SelectTrigger>
                            <SelectContent>
                                {ACTION_TYPES.map((a) => (
                                    <SelectItem key={a.value} value={a.value}>
                                        {a.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Due Date */}
                    <div className="space-y-1.5">
                        <Label htmlFor="nextActionDate">
                            Due Date <span className="text-red-500">*</span>
                        </Label>
                        <Input
                            id="nextActionDate"
                            type="date"
                            min={today}
                            value={actionDate}
                            onChange={(e) => setActionDate(e.target.value)}
                            required
                        />
                    </div>

                    {/* Notes */}
                    <div className="space-y-1.5">
                        <Label htmlFor="nextActionNotes">
                            Notes <span className="text-red-500">*</span>
                        </Label>
                        <Textarea
                            id="nextActionNotes"
                            placeholder="What's the plan? (e.g. Call to discuss temple dates, share pricing...)"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={3}
                            required
                        />
                    </div>

                    <Button
                        type="submit"
                        disabled={isLoading || !actionType || !actionDate || !notes.trim()}
                        className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold"
                    >
                        {isLoading ? "Saving..." : "Save Next Action & Continue →"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default NextActionModal;
