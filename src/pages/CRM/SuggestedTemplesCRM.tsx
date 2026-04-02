import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { getApiUrl } from "@/utils/api";
import { getCRMHeaders, getCRMUser } from "@/utils/crm";
import CRMHeader from "./components/CRMHeader";
import CRMSidebar from "./components/CRMSidebar";
import { useSidebar } from "@/hooks/useSidebar";
import { Trash2, CheckCircle, Eye, Clock, User, MapPin, Home, RefreshCw, Zap, Search, ListFilter } from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const SuggestedTemplesCRM = () => {
    const navigate = useNavigate();
    const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebar();
    const [user, setUser] = useState<any>(null);
    const [temples, setTemples] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAutoSync, setIsAutoSync] = useState(true);
    const [refreshInterval, setRefreshInterval] = useState(30);
    const [countdown, setCountdown] = useState(30);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const crmUser = getCRMUser();
        if (!crmUser) {
            navigate("/crm");
            return;
        }
        setUser(crmUser);
        fetchTemples(crmUser);
    }, []);

    // Auto-Sync Effect
    useEffect(() => {
        if (!isAutoSync || !user) {
            setCountdown(refreshInterval);
            return;
        }

        const timer = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    fetchTemples(user);
                    return refreshInterval;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isAutoSync, user, refreshInterval]);

    const fetchTemples = async (currentUser: any) => {
        setIsLoading(true);
        try {
            // Fetch only temple suggestions from the backend directly
            const response = await fetch(getApiUrl("/api/posts?postType=temple_suggestion"), {
                headers: getCRMHeaders(currentUser)
            });
            const data = await response.json();
            
            // Map the data to a uniform structure for the table
            const mappedData = data.map((p: any) => ({
                id: p._id || p.id,
                name: p.templeName || "Sacred Temple",
                description: p.description,
                location: p.placeName ? `${p.placeName}${p.stateName ? ', ' + p.stateName : ''}` : "Sacred Location",
                addedByName: p.userName || "Blessed Devotee",
                addedByEmail: p.userEmail || "Not Provided",
                image: (p.image && typeof p.image === 'string') 
                    ? (p.image.startsWith('http') ? p.image : getApiUrl(p.image)) 
                    : null,
                createdAt: p.createdAt,
                isApproved: p.isApproved || false,
                slug: p.slug
            }));
            
            setTemples(mappedData);
        } catch (error) {
            console.error("Error fetching suggestions:", error);
            toast.error("Failed to load suggested temples");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to remove this suggestion?")) return;
        
        try {
            const response = await fetch(getApiUrl(`/api/posts/${id}`), {
                method: "DELETE",
                headers: getCRMHeaders(user)
            });
            if (response.ok) {
                toast.success("Suggestion removed successfully");
                setTemples(temples.filter(t => t.id !== id));
            }
        } catch (error) {
            toast.error("Failed to delete suggestion");
        }
    };

    const handleApprove = async (temple: any) => {
        try {
            // In a real scenario, this might create a record in the 'temples' collection
            const response = await fetch(getApiUrl(`/api/posts/${temple.id}`), {
                method: "PUT",
                headers: {
                    ...getCRMHeaders(user),
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ isApproved: true })
            });
            if (response.ok) {
                toast.success(`'${temple.name}' has been approved!`);
                fetchTemples(user);
            }
        } catch (error) {
            toast.error("Approval failed");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
            <CRMSidebar 
                user={user} 
                onLogout={() => { localStorage.removeItem("crmUser"); navigate("/crm"); }} 
                isOpen={isSidebarOpen} 
                onToggle={toggleSidebar} 
            />

            <div className={`transition-all duration-300 ${isSidebarOpen ? "lg:pl-64" : "lg:pl-0"}`}>
                <CRMHeader toggleSidebar={toggleSidebar} user={user} />

                <div className="bg-gradient-to-r from-orange-600 to-amber-500 text-white p-6 shadow-lg">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold flex items-center gap-2">
                                ⛩️ Suggested Temples (Social)
                            </h1>
                            <p className="text-orange-100 opacity-90 mt-1">
                                Pending Reviews: <span className="font-bold">{temples.length}</span>
                            </p>
                        </div>
                        <Button
                            onClick={() => fetchTemples(user)}
                            disabled={isLoading}
                            variant="secondary"
                            className="bg-white/20 hover:bg-white/30 border-none text-white backdrop-blur-sm"
                        >
                            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                            Sync Active
                        </Button>
                    </div>
                </div>

                <div className="p-4 md:p-6 space-y-6">
                    {/* Search & Stats Section */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border p-4 md:p-6">
                        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                            <div className="relative w-full md:w-96">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    placeholder="Search by Temple, Place, or Contributor..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent focus:ring-2 focus:ring-orange-500 transition-all outline-none"
                                />
                            </div>
                            
                            <div className="flex gap-2 w-full md:w-auto">
                                <Button variant="outline" className="flex-1 md:flex-none">
                                    <ListFilter className="w-4 h-4 mr-2" />
                                    Filter Social
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Auto-refresh Controls - The "Thik" Bar */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border p-4 md:p-6">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                            <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={isAutoSync}
                                        onChange={(e) => {
                                            setIsAutoSync(e.target.checked);
                                            if (e.target.checked) setCountdown(refreshInterval);
                                        }}
                                        className="w-4 h-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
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
                                    disabled={!isAutoSync}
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
                                {isAutoSync && (
                                    <span className="text-sm text-orange-600 dark:text-orange-400 font-mono font-bold animate-pulse">
                                        Next refresh in {countdown}s
                                    </span>
                                )}

                                <Button
                                    onClick={() => fetchTemples(user)}
                                    disabled={isLoading}
                                    variant="outline"
                                    size="sm"
                                    className="w-full md:w-auto border-orange-200 hover:bg-orange-50 text-orange-600"
                                >
                                    <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                                    Refresh Now
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">

                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-gray-50/50 dark:bg-gray-900/50">
                                    <TableRow>
                                        <TableHead className="w-[150px]">Image</TableHead>
                                        <TableHead className="w-[200px]">Contributor (Name/Email)</TableHead>
                                        <TableHead>Temple & Place</TableHead>
                                        <TableHead className="w-[300px]">Description</TableHead>
                                        <TableHead>Submitted On</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {isLoading ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-20 text-gray-400">Loading sacred data...</TableCell>
                                        </TableRow>
                                    ) : temples.filter(temple => 
                                        temple.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                        temple.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                        temple.addedByName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                        temple.addedByEmail?.toLowerCase().includes(searchTerm.toLowerCase())
                                    ).length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-20 text-gray-400 font-medium">No results match your search.</TableCell>
                                        </TableRow>
                                    ) : (
                                        temples.filter(temple => 
                                            temple.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                            temple.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                            temple.addedByName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                            temple.addedByEmail?.toLowerCase().includes(searchTerm.toLowerCase())
                                        ).map((temple) => (
                                            <TableRow key={temple.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/20 transition-colors">
                                                <TableCell>
                                                    <div className="w-20 h-20 rounded-lg bg-orange-100 flex items-center justify-center overflow-hidden border border-orange-200">
                                                        {temple.image ? (
                                                            <img src={temple.image} alt={temple.name} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <Home className="w-8 h-8 text-orange-400" />
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col gap-1">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-[10px] text-blue-700 font-bold">
                                                                {temple.addedByName?.charAt(0) || "D"}
                                                            </div>
                                                            <span className="text-sm font-bold text-gray-900 dark:text-white">{temple.addedByName}</span>
                                                        </div>
                                                        <div className="text-xs text-blue-600 font-medium ml-8">{temple.addedByEmail}</div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="space-y-1">
                                                        <div className="font-bold text-gray-900 dark:text-white text-base">{temple.name}</div>
                                                        <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400">
                                                            <MapPin className="w-3.5 h-3.5 text-sacred-orange" />
                                                            {temple.location}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 italic leading-relaxed">
                                                        "{temple.description}"
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                                        <Clock className="w-3.5 h-3.5" />
                                                        {new Date(temple.createdAt).toLocaleDateString()}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Button variant="ghost" size="icon" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50" onClick={() => navigate(`/devotee-wall`)}>
                                                            <Eye className="w-4 h-4" />
                                                        </Button>
                                                        <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(temple.id)}>
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SuggestedTemplesCRM;
