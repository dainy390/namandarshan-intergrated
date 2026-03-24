import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { StickyNote } from "lucide-react";
<<<<<<< HEAD
import { getApiUrl, readJsonResponse } from "@/utils/api";
import { getCRMHeaders, getCRMUser } from "@/utils/crm";
=======
import { getApiUrl } from "@/utils/api";
import { getCRMHeaders } from "@/utils/crm";
>>>>>>> staging

interface NotesDialogProps {
    initialNotes: string;
    bookingId: string;
    onUpdate: () => void;
    trigger?: React.ReactNode;
    endpoint?: string; // Optional custom endpoint
}

const NotesDialog = ({ initialNotes, bookingId, onUpdate, trigger, endpoint }: NotesDialogProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [notes, setNotes] = useState(initialNotes || "");
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const user = getCRMUser();
            // Use provided endpoint or fallback to default booking endpoint
            const apiEndpoint = endpoint || `/api/crm/bookings/${bookingId}`;
            const response = await fetch(getApiUrl(`/api/crm/bookings/${bookingId}`), {
                method: "PUT",
<<<<<<< HEAD
                headers: getCRMHeaders(user, true),
=======
                headers: getCRMHeaders(undefined, true),
>>>>>>> staging
                body: JSON.stringify({ notes }),
            });

            const data = await readJsonResponse(response);

            if (data.success) {
                toast({
                    title: "Success",
                    description: "Notes updated successfully",
                });
                onUpdate();
                setIsOpen(false);
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: data.message || "Failed to update notes",
                });
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to update notes",
            });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                {trigger || (
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <StickyNote className="h-4 w-4 text-gray-500" />
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Update Notes</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <Textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Add notes here..."
                        className="min-h-[150px]"
                    />
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsOpen(false)}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving ? "Saving..." : "Save Notes"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default NotesDialog;
