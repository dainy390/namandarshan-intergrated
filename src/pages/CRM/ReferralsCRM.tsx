// Referrals CRM Page Components
import { getApiUrl } from "@/utils/api";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { RefreshCw, Search, Link as LinkIcon, Download, ListFilter, Trash2 } from "lucide-react";
import CRMSidebar from "./components/CRMSidebar";
import CRMHeader from "./components/CRMHeader";
import { useSidebar } from "@/hooks/useSidebar";
import { useSocket } from "@/context/SocketContext";
import { getCRMHeaders, getCRMUser } from "@/utils/crm";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const ReferralsCRM = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [user, setUser] = useState<any>(null);
    const [referrals, setReferrals] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
    const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebar();
    const { socket } = useSocket();

    // Auto-refresh state
    const [autoRefresh, setAutoRefresh] = useState(true);
    const [refreshInterval, setRefreshInterval] = useState(30);
    const [countdown, setCountdown] = useState(30);

    useEffect(() => {
        const crmUser = getCRMUser();
        if (!crmUser) {
            navigate("/crm");
            return;
        }
        setUser(crmUser);
    }, [navigate]);

    const fetchReferrals = async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const response = await fetch(getApiUrl("/api/referrals/all"), {
                headers: getCRMHeaders(user, true)
            });
            const data = await response.json();
            if (data.success) {
                setReferrals(data.data || []);
            } else {
                throw new Error(data.error || "Failed to fetch referrals");
            }
        } catch (error) {
            console.error("Error fetching referrals:", error);
            toast({ 
                variant: "destructive", 
                title: "Error", 
                description: error instanceof Error ? error.message : "Failed to fetch referrals" 
            });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (user) fetchReferrals();
    }, [user]);

    // Socket listener for real-time updates
    useEffect(() => {
        if (!socket) return;

        socket.on("crm_updated", (data) => {
            console.log("[Socket] received crm_updated:", data);
            fetchReferrals();
        });

        return () => {
            socket.off("crm_updated");
        };
    }, [socket]);

    // Auto-refresh logic
    useEffect(() => {
        if (!autoRefresh) return;

        const timer = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    fetchReferrals();
                    return refreshInterval;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [autoRefresh, refreshInterval]);

    const handleDelete = async (referralId: string) => {
        if (!confirm("Are you sure you want to delete this referral record?")) return;

        const targetUrl = getApiUrl(`/api/referrals/${referralId}`);
        console.log(`[ReferralsCRM] Attempting to delete: ${targetUrl}`);

        try {
            const response = await fetch(targetUrl, {
                method: "DELETE",
                headers: getCRMHeaders(user, true),
            });

            const data = await response.json();

            if (data.success) {
                toast({
                    title: "Success",
                    description: "Referral deleted successfully",
                });
                fetchReferrals();
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: data.message || "Failed to delete referral",
                });
            }
        } catch (error) {
            console.error("Error deleting referral:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to delete referral",
            });
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("crmUser");
        navigate("/crm");
    };

    const filteredReferrals = referrals
        .filter(ref => 
            (ref.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
             ref.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
             ref.code?.toLowerCase().includes(searchTerm.toLowerCase()))
        )
        .sort((a, b) => {
            const dateA = new Date(a.createdAt || 0).getTime();
            const dateB = new Date(b.createdAt || 0).getTime();
            return sortDirection === "desc" ? dateB - dateA : dateA - dateB;
        });

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-background text-foreground">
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

                <div className="bg-gradient-to-r from-orange-600 to-amber-500 text-white p-6 shadow-lg">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold flex items-center gap-2">
                                <LinkIcon className="w-8 h-8" />
                                Referrals
                            </h1>
                            <p className="text-orange-100 opacity-90 mt-1">
                                Total Referrals: <span className="font-bold">{referrals.length}</span>
                            </p>
                        </div>
                        <Button
                            onClick={fetchReferrals}
                            disabled={isLoading}
                            variant="secondary"
                            className="bg-white/20 hover:bg-white/30 border-none text-white backdrop-blur-sm"
                        >
                            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                            Refresh Data
                        </Button>
                    </div>
                </div>

                <div className="p-4 md:p-6 space-y-6">
                    {/* Filters Section */}
                    <div className="bg-white dark:bg-card rounded-xl shadow-sm border p-4 md:p-6">
                        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                            <div className="relative w-full md:w-96">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input
                                    placeholder="Search by Name, Email, or Code..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                            
                            <div className="flex gap-2 w-full md:w-auto">
                                <Button 
                                    variant="outline" 
                                    onClick={() => setSortDirection(prev => prev === "asc" ? "desc" : "asc")}
                                    className="flex-1 md:flex-none"
                                >
                                    <ListFilter className="w-4 h-4 mr-2" />
                                    Sort: {sortDirection === "desc" ? "Newest" : "Oldest"}
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Auto-refresh Controls */}
                    <div className="bg-white dark:bg-card rounded-xl shadow-sm border p-4 md:p-6">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                            <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={autoRefresh}
                                        onChange={(e) => {
                                            setAutoRefresh(e.target.checked);
                                            if (e.target.checked) setCountdown(refreshInterval);
                                        }}
                                        className="w-4 h-4"
                                    />
                                    <span className="text-sm font-medium">Auto-refresh</span>
                                </label>

                                <Select
                                    value={refreshInterval.toString()}
                                    onValueChange={(val) => {
                                        const newInterval = parseInt(val);
                                        setRefreshInterval(newInterval);
                                        setCountdown(newInterval);
                                    }}
                                    disabled={!autoRefresh}
                                >
                                    <SelectTrigger className="w-32">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="15">15s</SelectItem>
                                        <SelectItem value="30">30s</SelectItem>
                                        <SelectItem value="60">60s</SelectItem>
                                        <SelectItem value="120">120s</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                                {autoRefresh && (
                                    <span className="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                                        Next refresh in {countdown}s
                                    </span>
                                )}

                                <Button
                                    onClick={fetchReferrals}
                                    disabled={isLoading}
                                    variant="outline"
                                    size="sm"
                                    className="w-full md:w-auto"
                                >
                                    <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                                    Refresh Now
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Table Section */}
                    <div className="bg-white dark:bg-card rounded-lg shadow overflow-hidden border transition-colors">
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center py-20 animate-pulse">
                                <RefreshCw className="w-12 h-12 text-orange-400 animate-spin mb-4" />
                                <p className="text-gray-500 font-medium">Fetching referrals...</p>
                            </div>
                        ) : filteredReferrals.length === 0 ? (
                            <div className="py-20 text-center text-gray-500">
                                <div className="text-4xl mb-4 text-gray-300">🔗</div>
                                <p className="text-xl font-medium">No referrals found</p>
                                <p className="mt-1">Try adjusting your search criteria</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-gray-50 dark:bg-gray-900/50">
                                            <TableHead className="font-bold text-gray-700">NAME</TableHead>
                                            <TableHead className="font-bold text-gray-700">EMAIL</TableHead>
                                            <TableHead className="font-bold text-gray-700">REFERRAL CODE</TableHead>
                                            <TableHead className="font-bold text-gray-700 text-center">REFERRAL COUNT</TableHead>
                                            <TableHead className="font-bold text-gray-700 text-center">CONVERSIONS</TableHead>
                                            <TableHead className="font-bold text-gray-700">DATE JOINED</TableHead>
                                            <TableHead className="font-bold text-gray-700 text-center">ACTIONS</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredReferrals.map((referral) => (
                                            <TableRow key={referral._id} className="hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors">
                                                <TableCell className="font-medium">{referral.name || "-"}</TableCell>
                                                <TableCell>{referral.email}</TableCell>
                                                <TableCell>
                                                    <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-md font-mono font-bold text-sm">
                                                        {referral.code}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-center font-bold text-orange-600 font-mono">
                                                    {referral.referralCount || 0}
                                                </TableCell>
                                                <TableCell className="text-center font-bold text-green-600 font-mono">
                                                    {referral.successfulReferrals || 0}
                                                </TableCell>
                                                <TableCell className="text-gray-500 text-sm">
                                                    {referral.createdAt ? new Date(referral.createdAt).toLocaleString("en-IN") : "-"}
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleDelete(referral._id)}
                                                        className="hover:bg-red-50 hover:text-red-600 transition-colors h-8 w-8 p-0"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReferralsCRM;
