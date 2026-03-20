import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSidebar } from "@/hooks/useSidebar";
import { RefreshCw, Search, User, Eye, Clock, Activity, Users, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { getApiUrl, readJsonResponse } from "@/utils/api";
import { getCRMHeaders, getCRMUser } from "@/utils/crm";
import CRMSidebar from "./components/CRMSidebar";
import CRMHeader from "./components/CRMHeader";
import LeadDetailsModal from "./components/LeadDetailsModal";

const DevoteeTrackingCRM = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [user, setUser] = useState<any>(null);
    const [devotees, setDevotees] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedDevotee, setSelectedDevotee] = useState<any>(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebar();

    useEffect(() => {
        const crmUser = getCRMUser();
        if (!crmUser) {
            navigate("/crm");
            return;
        }
        setUser(crmUser);
    }, []);

    const fetchDevotees = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(getApiUrl("/api/user-activity"), {
                headers: getCRMHeaders(user)
            });
            const data = await readJsonResponse(response);

            if (data.success) {
                setDevotees(data.data);
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: data.message || "Failed to fetch devotees",
                });
            }
        } catch (error) {
            console.error("Error fetching devotees:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to fetch devotee activity",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleExportCSV = async () => {
        try {
            const response = await fetch(getApiUrl("/api/user-activity/export"), {
                headers: getCRMHeaders(user)
            });
            if (!response.ok) throw new Error('Export failed');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `devotee-tracking-${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Export error:', error);
            toast({
                variant: "destructive",
                title: "Export Failed",
                description: "Could not download CSV file"
            });
        }
    };

    useEffect(() => {
        if (user) fetchDevotees();
    }, [user]);

    const handleLogout = () => {
        localStorage.removeItem("crmUser");
        navigate("/crm");
    };

    const filteredDevotees = devotees.filter(devotee =>
    (devotee.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        devotee._id?.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const formatTime = (ts: string) => {
        const date = new Date(ts);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
        return date.toLocaleDateString('en-IN');
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-background transition-colors duration-300">
            {user && (
                <CRMSidebar
                    user={user}
                    onLogout={handleLogout}
                    isOpen={isSidebarOpen}
                    onToggle={toggleSidebar}
                />
            )}

            <div className={`transition-all duration-300 ${isSidebarOpen ? "lg:pl-64" : "lg:pl-0"}`}>
                <CRMHeader toggleSidebar={toggleSidebar} user={user} />

                <div className="bg-gradient-to-r from-orange-600 to-orange-500 text-white p-6 dark:from-orange-900 dark:to-orange-800">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-3">
                            <Activity className="w-8 h-8" />
                            Devotee Tracking
                        </h1>
                        <p className="text-orange-100 italic">Monitor live website engagement and devotee preferences</p>
                    </div>
                </div>

                <div className="p-4 md:p-6">
                    <div className="bg-white dark:bg-card dark:border-border rounded-lg shadow p-4 mb-6">
                        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                            <div className="relative w-full md:w-96">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input
                                    placeholder="Search by name or email..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                            <Button
                                onClick={fetchDevotees}
                                disabled={isLoading}
                                variant="outline"
                                className="w-full md:w-auto"
                            >
                                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                                Refresh Activity
                            </Button>
                            <Button
                                onClick={handleExportCSV}
                                variant="outline"
                                className="w-full md:w-auto"
                            >
                                <Download className="w-4 h-4 mr-2" />
                                Export CSV
                            </Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredDevotees.length > 0 ? (
                            filteredDevotees.map((devotee) => (
                                <div
                                    key={devotee._id}
                                    className="bg-white dark:bg-card border border-gray-100 dark:border-border rounded-xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                                    onClick={() => {
                                        // Create a synthetic lead object for the modal
                                        setSelectedDevotee({
                                            leadInformation: { name: devotee.name, email: devotee._id },
                                            customerDetails: { name: devotee.name, email: devotee._id },
                                            userDetails: { name: devotee.name, email: devotee._id },
                                            status: 'active',
                                            _id: devotee.userId || 'devotee',
                                            source: 'tracking'
                                        });
                                        setIsDetailsOpen(true);
                                    }}
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center text-orange-600 dark:text-orange-400">
                                            <User className="w-6 h-6" />
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-[10px] uppercase font-bold text-gray-400 mb-1 flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {formatTime(devotee.timestamp)}
                                            </span>
                                            <div className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
                                                {devotee.count} Actions
                                            </div>
                                        </div>
                                    </div>

                                    <h3 className="text-lg font-bold text-gray-900 dark:text-white truncate mb-1">
                                        {devotee.name || "Anonymous Devotee"}
                                    </h3>
                                    <p className="text-sm text-gray-500 truncate mb-4">{devotee._id}</p>

                                    <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/20 rounded-lg p-3 group-hover:bg-orange-100 dark:group-hover:bg-orange-900/20 transition-colors">
                                        <div className="flex items-center gap-2 mb-1">
                                            <Eye className="w-3.5 h-3.5 text-orange-600" />
                                            <span className="text-[11px] font-bold text-orange-700 uppercase tracking-wider">Latest Action</span>
                                        </div>
                                        <p className="text-sm text-gray-700 dark:text-gray-300 font-medium line-clamp-1">
                                            {devotee.latestActivity}
                                        </p>
                                    </div>

                                    <div className="mt-4 flex justify-between items-center pt-3 border-t border-gray-50 dark:border-border">
                                        <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold group-hover:underline flex items-center gap-1">
                                            View Profile & History
                                            <Activity className="w-3 h-3" />
                                        </span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-full py-20 text-center">
                                <Users className="w-16 h-16 mx-auto text-gray-200 mb-4" />
                                <h3 className="text-xl font-medium text-gray-400">No active devotees found</h3>
                                <p className="text-gray-400 mt-2 italic">Devotee activity will appear here as they browse the site.</p>
                            </div>
                        )}
                    </div>
                </div>

                {isDetailsOpen && selectedDevotee && (
                    <LeadDetailsModal
                        isOpen={isDetailsOpen}
                        onClose={() => {
                            setIsDetailsOpen(false);
                            setSelectedDevotee(null);
                        }}
                        lead={selectedDevotee}
                        onUpdate={() => {
                            fetchDevotees();
                        }}
                    />
                )}
            </div>
        </div>
    );
};

export default DevoteeTrackingCRM;
