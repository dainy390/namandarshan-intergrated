import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { getApiUrl, readJsonResponse } from "@/utils/api";
import { useState } from "react";
import { getCRMHeaders, getCRMUser, getCRMUserId } from "@/utils/crm";
import NextActionModal from "./NextActionModal";

interface TakeLeadCellProps {
    bookingId: string;
    assignedTo?: string;
    performanceOwnerUserId?: string;
    onUpdate: () => void;
    type: "status" | "action" | "merged";
    endpoint?: string; // Optional custom endpoint
    /** Lead/devotee name for display in the Next Action modal */
    leadName?: string;
    /** Current service type */
    serviceType?: string;
    /** Current booking type */
    bookingType?: string;
    /** Contact number */
    contactNumber?: string;
    /** Current status */
    currentStatus?: string;
    /**
     * Model type used to determine nextAction field shape.
     * "lead" → { action, dueDate, notes }
     * "booking" → { actionType, actionDate, notes }
     * Defaults to "booking".
     */
    modelType?: "lead" | "booking";
}

const TakeLeadCell = ({
    bookingId,
    assignedTo,
    performanceOwnerUserId,
    onUpdate,
    type,
    endpoint,
    leadName,
    serviceType,
    bookingType,
    contactNumber,
    currentStatus,
    modelType = "booking",
}: TakeLeadCellProps) => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [showNextActionModal, setShowNextActionModal] = useState(false);
    const [nextActionEndpoint, setNextActionEndpoint] = useState("");

    // Get current user details from localStorage
    const user = getCRMUser();

    // Check if assignedTo has a value and is not "Unassigned"
    const isTaken = !!assignedTo && assignedTo !== "Unassigned";

    const handleTakeLead = async () => {
        const userId = getCRMUserId(user);

        if (!userId) {
            toast({
                variant: "destructive",
                title: "Authentication Error",
                description: "You must be logged in to take a lead.",
            });
            return;
        }

        setLoading(true);
        try {
            // Use provided endpoint or fallback to default booking endpoint
            const targetEndpoint = endpoint || `/api/crm/bookings/${bookingId}`;
            const body = {
                assignedTo: userId,
                performanceOwnerUserId: userId,
                performanceOwnerName: user?.agentName || userId,
            };

            const response = await fetch(getApiUrl(targetEndpoint), {
                method: "PUT",
                headers: getCRMHeaders(user, true),
                body: JSON.stringify(body),
            });

            const data = await readJsonResponse(response);

            if (data.success) {
                toast({
                    title: "Lead Taken! 🎯",
                    description: "Now set your next action to proceed.",
                });
                // Store endpoint for NextActionModal and open it
                setNextActionEndpoint(targetEndpoint);
                setShowNextActionModal(true);
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: data.message || "Failed to update lead.",
                });
            }
        } catch (error) {
            console.error("Take Lead Error:", error);
            toast({
                variant: "destructive",
                title: "Request Failed",
                description: "Could not connect to the server.",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleNextActionSuccess = () => {
        setShowNextActionModal(false);
        onUpdate(); // Refresh the table
    };

    const renderButton = () => (
        <Button
            size="sm"
            onClick={handleTakeLead}
            disabled={loading}
            className="bg-green-600 hover:bg-green-700 text-white font-bold text-xs px-3 shadow-md transition-all active:scale-95 whitespace-nowrap"
        >
            {loading ? "Taking..." : "Take Lead!"}
        </Button>
    );

    if (type === "status") {
        return (
            <span
                className={`px-3 py-1 rounded-full text-xs font-bold text-white shadow-sm whitespace-nowrap ${
                    isTaken ? "bg-red-500" : "bg-green-500"
                }`}
            >
                {isTaken ? "Taken" : "Still Available"}
            </span>
        );
    }

    // Merged type
    if (type === "merged") {
        const assignedDisplay = isTaken ? (
            <div className="flex flex-col">
                <span className="font-medium text-purple-700">{assignedTo}</span>
                {performanceOwnerUserId &&
                    performanceOwnerUserId !== assignedTo &&
                    performanceOwnerUserId.toLowerCase() !== "agent" &&
                    performanceOwnerUserId.toLowerCase() !== "pandit" && (
                        <span className="text-[11px] text-gray-500">
                            Credit: {performanceOwnerUserId}
                        </span>
                    )}
            </div>
        ) : (
            renderButton()
        );

        return (
            <>
                {assignedDisplay}
                {showNextActionModal && (
                    <NextActionModal
                        isOpen={showNextActionModal}
                        recordId={bookingId}
                        endpoint={nextActionEndpoint}
                        modelType={modelType}
                        leadName={leadName}
                        serviceType={serviceType}
                        bookingType={bookingType}
                        contactNumber={contactNumber}
                        currentStatus={currentStatus}
                        onSuccess={handleNextActionSuccess}
                    />
                )}
            </>
        );
    }

    // Action type (plain button)
    if (isTaken) {
        return <span className="text-gray-400 font-bold text-lg select-none">-</span>;
    }

    return (
        <>
            {renderButton()}
            {showNextActionModal && (
                <NextActionModal
                    isOpen={showNextActionModal}
                    recordId={bookingId}
                    endpoint={nextActionEndpoint}
                    modelType={modelType}
                    leadName={leadName}
                    serviceType={serviceType}
                    bookingType={bookingType}
                    contactNumber={contactNumber}
                    currentStatus={currentStatus}
                    onSuccess={handleNextActionSuccess}
                />
            )}
        </>
    );
};

export default TakeLeadCell;
