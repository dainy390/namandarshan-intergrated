import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { getApiUrl } from "@/utils/api";
import { useState } from "react";

interface TakeLeadCellProps {
    bookingId: string;
    assignedTo?: string;
    onUpdate: () => void;
    type: "status" | "action" | "merged";
    endpoint?: string; // Optional custom endpoint
}

const TakeLeadCell = ({ bookingId, assignedTo, onUpdate, type, endpoint }: TakeLeadCellProps) => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);

    // Get current user details from localStorage
    // Fallback to empty object if not found
    const user = JSON.parse(localStorage.getItem("crmUser") || "{}");

    // Check if assignedTo has a value and is not "Unassigned"
    const isTaken = !!assignedTo && assignedTo !== "Unassigned";

    const handleTakeLead = async () => {
        if (!user.userId) {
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
            const apiEndpoint = endpoint || `/api/crm/bookings/${bookingId}`;
            const response = await fetch(getApiUrl(apiEndpoint), {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "x-user-id": user.userId,
                },
                // Update assignedTo to the current user's name/username
                body: JSON.stringify({ assignedTo: user.username || user.name || "Agent" }),
            });

            const data = await response.json();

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
                <span className="font-medium text-purple-700">
                    {assignedTo}
                </span>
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
