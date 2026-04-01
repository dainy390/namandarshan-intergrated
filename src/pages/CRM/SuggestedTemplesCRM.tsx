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
import { Trash2, CheckCircle, Eye, Clock, User, MapPin, Home } from "lucide-react";

const SuggestedTemplesCRM = () => {
    const navigate = useNavigate();
    const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebar();
    const [user, setUser] = useState<any>(null);
    const [temples, setTemples] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const crmUser = getCRMUser();
        if (!crmUser) {
            navigate("/crm");
            return;
        }
        setUser(crmUser);
        fetchTemples(crmUser);
    }, []);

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
                image: p.image && p.image.startsWith('http') ? p.image : getApiUrl(p.image),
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

                <div className="p-6">
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    ⛩️ Suggested Temples
                                </h1>
                                <p className="text-sm text-gray-500 mt-1">Review and manage temples contributed by the devotee community.</p>
                            </div>
                            <Badge variant="outline" className="px-4 py-1 text-sm font-bold bg-orange-50 text-orange-700 border-orange-200">
                                {temples.length} Pending Actions
                            </Badge>
                        </div>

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
                                    ) : temples.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-20 text-gray-400 font-medium">No new suggestions found.</TableCell>
                                        </TableRow>
                                    ) : (
                                        temples.map((temple) => (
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
