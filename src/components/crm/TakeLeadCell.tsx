import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { getApiUrl, readJsonResponse } from "@/utils/api";
import { useState } from "react";
import { getCRMHeaders, getCRMUser, getCRMUserId } from "@/utils/crm";

interface TakeLeadCellProps {
    bookingId: string;
    assignedTo?: string;
    performanceOwnerUserId?: string;
    onUpdate: () => void;
    type: "status" | "action" | "merged";
    endpoint?: string; // Optional custom endpoint
}

const TakeLeadCell = ({ bookingId, assignedTo, performanceOwnerUserId, onUpdate, type, endpoint }: TakeLeadCellProps) => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);

    // Get current user details from localStorage
    // Fallback to empty object if not found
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
<<<<<<< HEAD
                body: JSON.stringify(body),
=======
                body: JSON.stringify({
                    assignedTo: userId,
                    performanceOwnerUserId: userId,
                    performanceOwnerName: user?.agentName || userId,
                }),
>>>>>>> staging
            });

            const data = await readJsonResponse(response);

            if (data.success) {
                toast({
                    title: "Success",
                    description: "Lead successfully assigned to you!",
                });
                onUpdate();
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

    if (type === "status") {
        return (
            <span
                className={`px-3 py-1 rounded-full text-xs font-bold text-white shadow-sm whitespace-nowrap ${isTaken ? "bg-red-500" : "bg-green-500"
                    }`}
            >
                {isTaken ? "Taken" : "Still Available"}
            </span>
        );
    }

    // Action Type
    if (type === "merged") {
        if (isTaken) {
            return (
                <div className="flex flex-col">
                    <span className="font-medium text-purple-700">
                        {assignedTo}
                    </span>
<<<<<<< HEAD
                    {performanceOwnerUserId && 
                     performanceOwnerUserId !== assignedTo && 
                     performanceOwnerUserId.toLowerCase() !== 'agent' && 
                     performanceOwnerUserId.toLowerCase() !== 'pandit' && (
=======
                    {performanceOwnerUserId && performanceOwnerUserId !== assignedTo && (
>>>>>>> staging
                        <span className="text-[11px] text-gray-500">
                            Credit: {performanceOwnerUserId}
                        </span>
                    )}
                </div>
            );
        }
        return (
            <Button
                size="sm"
                onClick={handleTakeLead}
                disabled={loading}
                className="bg-green-600 hover:bg-green-700 text-white font-bold text-xs px-3 shadow-md transition-all active:scale-95 whitespace-nowrap"
            >
                {loading ? "Taking..." : "Take Lead!"}
            </Button>
        );
    }

    if (isTaken) {
        return <span className="text-gray-400 font-bold text-lg select-none">-</span>;
    }

    return (
        <Button
            size="sm"
            onClick={handleTakeLead}
            disabled={loading}
            className="bg-green-600 hover:bg-green-700 text-white font-bold text-xs px-3 shadow-md transition-all active:scale-95 whitespace-nowrap"
        >
            {loading ? "Taking..." : "Take Lead!"}
        </Button>
    );
};

export default TakeLeadCell;
