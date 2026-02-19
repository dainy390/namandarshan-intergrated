import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";

interface ConversionDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data: any) => Promise<void>;
    lead: any;
}

const ConversionDetailsModal = ({ isOpen, onClose, onConfirm, lead }: ConversionDetailsModalProps) => {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        amount: lead?.bookingDetails?.amount || "",
        paymentMode: lead?.bookingDetails?.paymentMode || "Online",
        taxi: lead?.bookingDetails?.taxi || "No",
        hotel: lead?.bookingDetails?.hotel || "No",
        extraServices: lead?.bookingDetails?.extraServices || "",
    });

    const [enableTaxi, setEnableTaxi] = useState(lead?.bookingDetails?.taxi && lead?.bookingDetails?.taxi !== "No");
    const [enableHotel, setEnableHotel] = useState(lead?.bookingDetails?.hotel && lead?.bookingDetails?.hotel !== "No");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await onConfirm({
                ...formData,
                taxi: enableTaxi ? formData.taxi : "No",
                hotel: enableHotel ? formData.hotel : "No",
            });
        } catch (error) {
            console.error("Failed to update conversion details:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-md bg-white dark:bg-card">
                <DialogHeader>
                    <DialogTitle>🎉 Conversion Details</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="amount">Amount Received (₹)</Label>
                            <Input
                                id="amount"
                                type="number"
                                placeholder="0.00"
                                value={formData.amount}
                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="paymentMode">Payment Mode</Label>
                            <Select
                                value={formData.paymentMode}
                                onValueChange={(value) => setFormData({ ...formData, paymentMode: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select mode" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Online">Online</SelectItem>
                                    <SelectItem value="Cash">Cash</SelectItem>
                                    <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                                    <SelectItem value="UPI">UPI</SelectItem>
                                    <SelectItem value="Other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-4 border p-3 rounded-md">
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="enableTaxi"
                                checked={enableTaxi}
                                onCheckedChange={(checked) => setEnableTaxi(checked as boolean)}
                            />
                            <Label htmlFor="enableTaxi" className="cursor-pointer">Include Taxi Service</Label>
                        </div>
                        {enableTaxi && (
                            <Input
                                placeholder="Taxi Details (e.g. Innova, Sedan)"
                                value={formData.taxi}
                                onChange={(e) => setFormData({ ...formData, taxi: e.target.value })}
                            />
                        )}

                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="enableHotel"
                                checked={enableHotel}
                                onCheckedChange={(checked) => setEnableHotel(checked as boolean)}
                            />
                            <Label htmlFor="enableHotel" className="cursor-pointer">Include Hotel Stay</Label>
                        </div>
                        {enableHotel && (
                            <Input
                                placeholder="Hotel Name / Type"
                                value={formData.hotel}
                                onChange={(e) => setFormData({ ...formData, hotel: e.target.value })}
                            />
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="extraServices">Extra Services / Notes</Label>
                        <Textarea
                            id="extraServices"
                            placeholder="Any additional requirements..."
                            value={formData.extraServices}
                            onChange={(e) => setFormData({ ...formData, extraServices: e.target.value })}
                        />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isLoading} className="bg-green-600 hover:bg-green-700 text-white">
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Confirm & Convert
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default ConversionDetailsModal;
