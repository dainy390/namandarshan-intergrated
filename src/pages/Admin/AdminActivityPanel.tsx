import { useState, useEffect } from "react";
import { getApiUrl } from "@/utils/api";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

interface Activity {
    _id: string;
    adminEmail: string;
    actionType: "CREATED" | "UPDATED" | "DELETED";
    targetType: string;
    targetName: string;
    createdAt: string;
}

const AdminActivityPanel = () => {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchActivities();
    }, []);

    const fetchActivities = async () => {
        try {
            setLoading(true);
            const res = await fetch(getApiUrl("/api/admin-activity"));
            if (!res.ok) throw new Error("Failed to fetch activities");
            const data = await res.json();
            setActivities(data.activities || []);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const getActionBadge = (action: string) => {
        switch (action) {
            case "CREATED": return <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-emerald-200">Created</Badge>;
            case "UPDATED": return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-blue-200">Updated</Badge>;
            case "DELETED": return <Badge className="bg-red-100 text-red-800 hover:bg-red-100 border-red-200">Deleted</Badge>;
            default: return <Badge variant="outline">{action}</Badge>;
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold font-display text-slate-900">Admin Activity Log</h1>
                <p className="text-slate-500 mt-2">Track accountability and changes made across the platform.</p>
            </div>
            
            <Card className="border-slate-200 shadow-sm">
                <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
                    <CardTitle className="text-lg text-slate-800">Recent Changes</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="flex justify-center p-12 text-slate-400">
                            <Loader2 className="w-8 h-8 animate-spin" />
                        </div>
                    ) : error ? (
                        <div className="p-8 text-red-600 bg-red-50 text-center">{error}</div>
                    ) : activities.length === 0 ? (
                        <div className="text-center p-12 text-slate-500">
                            No activities logged yet.
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-slate-50/50">
                                    <TableHead className="font-semibold px-6 py-4">Date & Time</TableHead>
                                    <TableHead className="font-semibold">Admin Account</TableHead>
                                    <TableHead className="font-semibold">Action</TableHead>
                                    <TableHead className="font-semibold">Section</TableHead>
                                    <TableHead className="font-semibold">Item</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {activities.map((activity) => (
                                    <TableRow key={activity._id} className="hover:bg-slate-50/80 transition-colors">
                                        <TableCell className="whitespace-nowrap px-6 text-slate-500">
                                            {format(new Date(activity.createdAt), "MMM dd, yyyy HH:mm")}
                                        </TableCell>
                                        <TableCell className="font-medium text-slate-700">
                                            {activity.adminEmail}
                                        </TableCell>
                                        <TableCell>
                                            {getActionBadge(activity.actionType)}
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-sm font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded-md">
                                                {activity.targetType}
                                            </span>
                                        </TableCell>
                                        <TableCell className="font-medium text-slate-900">
                                            {activity.targetName}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminActivityPanel;
