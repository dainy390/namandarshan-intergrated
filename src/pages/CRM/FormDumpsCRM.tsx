import { getApiUrl, readJsonResponse } from "@/utils/api";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, RefreshCw, FileWarning, CheckCircle2, Clock, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import CRMSidebar from "./components/CRMSidebar";
import CRMHeader from "./components/CRMHeader";
import { useSidebar } from "@/hooks/useSidebar";
import { getCRMHeaders } from "@/utils/crm";

interface FormDump {
    _id: string;
    sessionId: string;
    formType: string;
    formData: Record<string, any>;
    serviceName: string;
    pageUrl: string;
    status: "in_progress" | "abandoned" | "converted";
    userAgent: string;
    createdAt: string;
    updatedAt: string;
}

const FormDumpsCRM = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [user, setUser] = useState<any>(null);
    const [dumps, setDumps] = useState<FormDump[]>([]);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [activeTab, setActiveTab] = useState<"abandoned" | "converted">("abandoned");
    const [typeFilter, setTypeFilter] = useState("all");
    const [expandedRow, setExpandedRow] = useState<string | null>(null);
    const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebar();

    useEffect(() => {
        const crmUser = localStorage.getItem("crmUser");
        if (!crmUser) {
            navigate("/crm");
            return;
        }
        setUser(JSON.parse(crmUser));
    }, []);

    const handleExportCSV = async () => {
        try {
            const params = new URLSearchParams();
            params.append("status", activeTab === "abandoned" ? "abandoned" : "converted");
            if (typeFilter !== "all") params.append("formType", typeFilter);

            const response = await fetch(getApiUrl(`/api/form-dumps/export?${params}`), {
                headers: getCRMHeaders(user)
            });
            if (!response.ok) throw new Error('Export failed');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `form-dumps-${activeTab}-${new Date().toISOString().split('T')[0]}.csv`;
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

    const handleLogout = () => {
        localStorage.removeItem("crmUser");
        navigate("/crm");
    };

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            // "abandoned" tab shows both in_progress and abandoned; "converted" tab shows converted
            params.append("status", activeTab === "abandoned" ? "abandoned" : "converted");
            if (typeFilter !== "all") params.append("formType", typeFilter);
            params.append("limit", "200");

            const response = await fetch(getApiUrl(`/api/form-dumps?${params}`), {
                headers: getCRMHeaders(user)
            });
            const data = await readJsonResponse(response);

            let results = data.data || [];

            // Also fetch in_progress for abandoned tab
            if (activeTab === "abandoned") {
                const params2 = new URLSearchParams();
                params2.append("status", "in_progress");
                if (typeFilter !== "all") params2.append("formType", typeFilter);
                params2.append("limit", "200");
                const response2 = await fetch(getApiUrl(`/api/form-dumps?${params2}`), {
                    headers: getCRMHeaders(user)
                });
                const data2 = await readJsonResponse(response2);
                results = [...results, ...(data2.data || [])];
                // Sort by updatedAt descending
                results.sort((a: FormDump, b: FormDump) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
            }

            // Client-side search filter
            if (searchTerm.trim()) {
                const term = searchTerm.toLowerCase();
                results = results.filter((d: FormDump) => {
                    const fd = d.formData || {};
                    return (
                        (fd.name || "").toLowerCase().includes(term) ||
                        (fd.phone || fd.whatsapp || fd.mobile || "").includes(term) ||
                        (fd.email || "").toLowerCase().includes(term) ||
                        (d.serviceName || "").toLowerCase().includes(term)
                    );
                });
            }

            setDumps(results);
            setTotal(results.length);
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to fetch form dumps" });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (user) fetchData();
    }, [user, activeTab, typeFilter]);

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "abandoned":
                return <span className="px-2 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">ABANDONED</span>;
            case "in_progress":
                return <span className="px-2 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-700">IN PROGRESS</span>;
            case "converted":
                return <span className="px-2 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">CONVERTED</span>;
            default:
                return <span className="px-2 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700">{status.toUpperCase()}</span>;
        }
    };

    const getFormTypeBadge = (type: string) => {
        const colors: Record<string, string> = {
            darshan: "bg-orange-100 text-orange-700",
            puja: "bg-purple-100 text-purple-700",
            yatra: "bg-blue-100 text-blue-700",
            astro: "bg-indigo-100 text-indigo-700",
            chadhava: "bg-pink-100 text-pink-700",
            prasadam: "bg-teal-100 text-teal-700",
            general: "bg-gray-100 text-gray-700",
        };
        return (
            <span className={`px-2 py-1 rounded-full text-xs font-bold ${colors[type] || colors.general}`}>
                {type.toUpperCase()}
            </span>
        );
    };

    const extractContact = (fd: Record<string, any>) => {
        return {
            name: fd.name || "-",
            phone: fd.phone || fd.whatsapp || fd.mobile || "-",
            email: fd.email || "-",
        };
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleString("en-IN", {
            day: "2-digit", month: "short", year: "numeric",
            hour: "2-digit", minute: "2-digit",
        });
    };

    const abandonedCount = dumps.filter(d => d.status === "abandoned" || d.status === "in_progress").length;
    const convertedCount = dumps.filter(d => d.status === "converted").length;

    return (
        <div className="min-h-screen bg-gray-50">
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

                {/* Header */}
                <div className="bg-gradient-to-r from-violet-600 to-purple-500 text-white p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold">📋 Form Dumps</h1>
                            <p className="text-violet-100">Track submitted and abandoned form data</p>
                        </div>
                        <Button
                            onClick={fetchData}
                            className="bg-white/20 hover:bg-white/30 text-white border-0"
                            disabled={isLoading}
                        >
                            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                            Refresh
                        </Button>
                        <Button
                            onClick={handleExportCSV}
                            className="bg-white/20 hover:bg-white/30 text-white border-0 ml-2"
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Export CSV
                        </Button>
                    </div>
                </div>

                <div className="p-4 md:p-6">
                    {/* Tabs */}
                    <div className="flex gap-2 mb-4">
                        <button
                            onClick={() => setActiveTab("abandoned")}
                            className={`flex items-center gap-2 px-5 py-3 rounded-lg font-bold text-sm transition-all ${activeTab === "abandoned"
                                ? "bg-red-500 text-white shadow-lg"
                                : "bg-white text-gray-600 hover:bg-red-50 border"
                                }`}
                        >
                            <FileWarning className="w-4 h-4" />
                            Abandoned Leads
                            <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${activeTab === "abandoned" ? "bg-white/20" : "bg-red-100 text-red-700"}`}>
                                {activeTab === "abandoned" ? total : ""}
                            </span>
                        </button>
                        <button
                            onClick={() => setActiveTab("converted")}
                            className={`flex items-center gap-2 px-5 py-3 rounded-lg font-bold text-sm transition-all ${activeTab === "converted"
                                ? "bg-green-500 text-white shadow-lg"
                                : "bg-white text-gray-600 hover:bg-green-50 border"
                                }`}
                        >
                            <CheckCircle2 className="w-4 h-4" />
                            Submitted
                            <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${activeTab === "converted" ? "bg-white/20" : "bg-green-100 text-green-700"}`}>
                                {activeTab === "converted" ? total : ""}
                            </span>
                        </button>
                    </div>

                    {/* Filters */}
                    <div className="bg-white rounded-lg shadow p-4 mb-6">
                        <div className="flex flex-col md:grid md:grid-cols-3 gap-4">
                            <div className="relative w-full">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input
                                    placeholder="Search by name, phone, email..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10 w-full"
                                />
                            </div>
                            <Select value={typeFilter} onValueChange={setTypeFilter}>
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="All Form Types" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Types</SelectItem>
                                    <SelectItem value="darshan">Darshan</SelectItem>
                                    <SelectItem value="puja">Puja</SelectItem>
                                    <SelectItem value="yatra">Yatra</SelectItem>
                                    <SelectItem value="astro">Astro</SelectItem>
                                    <SelectItem value="chadhava">Chadhava</SelectItem>
                                    <SelectItem value="prasadam">Prasadam</SelectItem>
                                    <SelectItem value="general">General</SelectItem>
                                </SelectContent>
                            </Select>
                            <Button onClick={fetchData} className="bg-violet-600 hover:bg-violet-700 w-full">
                                <Search className="w-4 h-4 mr-2" />Filter
                            </Button>
                        </div>
                    </div>

                    {/* Results */}
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        {isLoading ? (
                            <div className="p-12 text-center">
                                <RefreshCw className="w-8 h-8 animate-spin mx-auto text-violet-500 mb-3" />
                                <p className="text-gray-500">Loading...</p>
                            </div>
                        ) : dumps.length === 0 ? (
                            <div className="p-12 text-center">
                                <p className="text-gray-500 text-lg">No {activeTab === "abandoned" ? "abandoned" : "submitted"} form data found</p>
                                <p className="text-gray-400 text-sm mt-2">
                                    {activeTab === "abandoned"
                                        ? "When users start filling forms and leave without submitting, they'll appear here"
                                        : "Successfully submitted form entries will appear here"
                                    }
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Mobile View */}
                                <div className="block md:hidden divide-y">
                                    {dumps.map((dump) => {
                                        const contact = extractContact(dump.formData || {});
                                        return (
                                            <div key={dump._id} className="p-4 space-y-2" onClick={() => setExpandedRow(expandedRow === dump._id ? null : dump._id)}>
                                                <div className="flex items-center justify-between">
                                                    <span className="font-bold text-gray-900">{contact.name}</span>
                                                    {getStatusBadge(dump.status)}
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                                    <span>📱 {contact.phone}</span>
                                                    <span>•</span>
                                                    {getFormTypeBadge(dump.formType)}
                                                </div>
                                                <div className="text-sm text-gray-500">{dump.serviceName || "-"}</div>
                                                <div className="flex items-center gap-1 text-xs text-gray-400">
                                                    <Clock className="w-3 h-3" />
                                                    {formatDate(dump.updatedAt)}
                                                </div>
                                                {expandedRow === dump._id && (
                                                    <div className="mt-3 p-3 bg-gray-50 rounded-lg text-sm space-y-1">
                                                        <p className="font-semibold text-gray-700 mb-2">All Form Data:</p>
                                                        {Object.entries(dump.formData || {}).map(([key, value]) => (
                                                            <div key={key} className="flex justify-between">
                                                                <span className="text-gray-500 capitalize">{key}:</span>
                                                                <span className="text-gray-800 font-medium">{String(value) || "-"}</span>
                                                            </div>
                                                        ))}
                                                        <div className="pt-2 border-t mt-2">
                                                            <span className="text-gray-500">Page: </span>
                                                            <span className="text-blue-600 text-xs break-all">{dump.pageUrl}</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Desktop View */}
                                <div className="hidden md:block">
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="bg-gray-50">
                                                <TableHead>NAME</TableHead>
                                                <TableHead>PHONE</TableHead>
                                                <TableHead>EMAIL</TableHead>
                                                <TableHead>TYPE</TableHead>
                                                <TableHead>SERVICE</TableHead>
                                                <TableHead>STATUS</TableHead>
                                                <TableHead>TIME</TableHead>
                                                <TableHead>DETAILS</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {dumps.map((dump) => {
                                                const contact = extractContact(dump.formData || {});
                                                const isExpanded = expandedRow === dump._id;
                                                return (
                                                    <>
                                                        <TableRow
                                                            key={dump._id}
                                                            className="hover:bg-gray-50 cursor-pointer"
                                                            onClick={() => setExpandedRow(isExpanded ? null : dump._id)}
                                                        >
                                                            <TableCell className="font-medium">{contact.name}</TableCell>
                                                            <TableCell>📱 {contact.phone}</TableCell>
                                                            <TableCell className="text-sm">{contact.email}</TableCell>
                                                            <TableCell>{getFormTypeBadge(dump.formType)}</TableCell>
                                                            <TableCell className="text-sm max-w-[150px] truncate">{dump.serviceName || "-"}</TableCell>
                                                            <TableCell>{getStatusBadge(dump.status)}</TableCell>
                                                            <TableCell className="text-sm text-gray-500 whitespace-nowrap">{formatDate(dump.updatedAt)}</TableCell>
                                                            <TableCell>
                                                                <Button variant="ghost" size="sm" className="text-violet-600 hover:text-violet-700">
                                                                    {isExpanded ? "▲ Hide" : "▼ View"}
                                                                </Button>
                                                            </TableCell>
                                                        </TableRow>
                                                        {isExpanded && (
                                                            <TableRow key={`${dump._id}-details`}>
                                                                <TableCell colSpan={8} className="bg-violet-50/50 p-4">
                                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                                        {Object.entries(dump.formData || {}).map(([key, value]) => (
                                                                            <div key={key}>
                                                                                <span className="text-xs text-gray-500 uppercase font-bold">{key}</span>
                                                                                <p className="text-sm text-gray-900 font-medium mt-0.5">{String(value) || "-"}</p>
                                                                            </div>
                                                                        ))}
                                                                        <div className="col-span-full">
                                                                            <span className="text-xs text-gray-500 uppercase font-bold">Page URL</span>
                                                                            <p className="text-sm text-blue-600 mt-0.5 break-all">{dump.pageUrl}</p>
                                                                        </div>
                                                                    </div>
                                                                </TableCell>
                                                            </TableRow>
                                                        )}
                                                    </>
                                                );
                                            })}
                                        </TableBody>
                                    </Table>
                                </div>
                            </>
                        )}

                        {/* Footer */}
                        {dumps.length > 0 && (
                            <div className="px-4 py-3 bg-gray-50 border-t text-sm text-gray-500 flex items-center justify-between">
                                <span>Showing {dumps.length} entries</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FormDumpsCRM;
