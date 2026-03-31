import { useState } from "react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

interface NextActionCellProps {
    /** ISO date string — actionDate (Booking) OR dueDate (Lead) */
    date?: string | null;
    /** actionType (Booking) OR action (Lead) */
    actionType?: string | null;
    notes?: string | null;
    /** Max characters before truncating. Default: 60 */
    maxChars?: number;
    /** When true, shows red colour for dates within 3 days */
    urgencyHighlight?: boolean;
}

const NOTE_MAX = 60;

const NextActionCell = ({
    date,
    actionType,
    notes,
    maxChars = NOTE_MAX,
    urgencyHighlight = true,
}: NextActionCellProps) => {
    const [open, setOpen] = useState(false);

    if (!date) {
        return <span className="text-sm text-gray-400">-</span>;
    }

    // Urgency colour for date
    let dateColour = "text-blue-600";
    if (urgencyHighlight) {
        const diffDays = Math.ceil(
            (new Date(date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
        );
        if (diffDays < 3) dateColour = "text-red-600";
    }

    const formattedDate = new Date(date).toLocaleDateString("en-IN");
    const cleanType = actionType?.replace(/-/g, " ") || "";
    const isTruncated = notes && notes.length > maxChars;
    const displayNotes = isTruncated ? notes!.slice(0, maxChars).trimEnd() + "…" : notes;

    return (
        <div className="text-sm min-w-0">
            {/* Date */}
            <div className={`font-medium ${dateColour}`}>{formattedDate}</div>

            {/* Action type */}
            {cleanType && (
                <div className="text-xs text-gray-500 capitalize mt-0.5">{cleanType}</div>
            )}

            {/* Notes with View more */}
            {notes && (
                <div className="mt-1">
                    {isTruncated ? (
                        <Popover open={open} onOpenChange={setOpen}>
                            <PopoverTrigger asChild>
                                <button
                                    className="text-left w-full focus:outline-none group"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <span className="text-xs text-gray-600 italic">
                                        {displayNotes}
                                    </span>
                                    <span className="ml-1 text-[10px] font-semibold text-orange-500 group-hover:text-orange-600 whitespace-nowrap underline underline-offset-2">
                                        View more
                                    </span>
                                </button>
                            </PopoverTrigger>
                            <PopoverContent
                                className="max-w-xs text-sm text-gray-700 leading-relaxed shadow-lg"
                                side="top"
                                align="start"
                            >
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                                    Notes
                                </p>
                                <p className="text-sm text-gray-800 whitespace-pre-wrap">{notes}</p>
                            </PopoverContent>
                        </Popover>
                    ) : (
                        <span className="text-xs text-gray-600 italic">{notes}</span>
                    )}
                </div>
            )}
        </div>
    );
};

export default NextActionCell;
