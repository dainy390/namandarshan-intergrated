import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Send, Mail, Image as ImageIcon, Plus, Info, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { getCRMHeaders, getCRMUser, normalizeCRMRole } from "@/utils/crm";
import { getApiUrl, readJsonResponse } from "@/utils/api";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import CRMHeader from "./components/CRMHeader";
import CRMSidebar from "./components/CRMSidebar";
import { useSidebar } from "@/hooks/useSidebar";

const NewsletterManager = () => {
    const { toast } = useToast();
    const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebar();
    const [user, setUser] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isTestSending, setIsTestSending] = useState(false);
    const [newsletters, setNewsletters] = useState([]);
    const [testEmail, setTestEmail] = useState("");
    const [isUploading, setIsUploading] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        pamphletUrl: "",
        content: "",
    });
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [newsletterIdToDelete, setNewsletterIdToDelete] = useState<string | null>(null);

    useEffect(() => {
        const crmUser = localStorage.getItem("crmUser");
        if (crmUser) {
            const parsedUser = JSON.parse(crmUser);
            setUser(parsedUser);
            fetchNewsletters(parsedUser);
        }
    }, []);

    const fetchNewsletters = async (currentUser: any) => {
        setIsLoading(true);
        try {
            const response = await fetch(getApiUrl("/api/newsletter/all"), {
                headers: getCRMHeaders(currentUser),
            });
            const data = await readJsonResponse(response);
            if (data.success) {
                setNewsletters(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch newsletters:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const uploadData = new FormData();
        uploadData.append("pamphlet", file);

        try {
            const response = await fetch(getApiUrl("/api/newsletter/upload"), {
                method: "POST",
                headers: {
                    ...getCRMHeaders(user),
                },
                body: uploadData,
            });
            const data = await readJsonResponse(response);
            if (data.success) {
                setFormData(prev => ({ ...prev, pamphletUrl: data.url }));
                toast({
                    title: "Upload Success",
                    description: "Pamphlet uploaded successfully.",
                });
            } else {
                throw new Error(data.message);
            }
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Upload Failed",
                description: error.message || "Failed to upload image.",
            });
        } finally {
            setIsUploading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("crmUser");
        window.location.href = "/crm";
    };

    const handleCreateDraft = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title || !formData.pamphletUrl) {
            toast({
                variant: "destructive",
                title: "Validation Error",
                description: "Title and Pamphlet URL are required.",
            });
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch(getApiUrl("/api/newsletter/create"), {
                method: "POST",
                headers: {
                    ...getCRMHeaders(user),
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(formData),
            });
            const data = await readJsonResponse(response);
            if (data.success) {
                toast({
                    title: "Success",
                    description: "Newsletter draft created successfully.",
                });
                setFormData({ title: "", pamphletUrl: "", content: "" });
                fetchNewsletters(user);
            } else {
                throw new Error(data.message);
            }
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message || "Failed to create newsletter.",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleSendTest = async (newsletterId: string) => {
        if (!testEmail) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Please enter a test recipient email.",
            });
            return;
        }

        setIsTestSending(true);
        try {
            const response = await fetch(getApiUrl("/api/newsletter/test"), {
                method: "POST",
                headers: {
                    ...getCRMHeaders(user),
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email: testEmail, newsletterId }),
            });
            const data = await readJsonResponse(response);
            if (data.success) {
                toast({
                    title: "Test Sent",
                    description: `Test email sent to ${testEmail}`,
                });
            } else {
                throw new Error(data.message);
            }
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message || "Failed to send test email.",
            });
        } finally {
            setIsTestSending(false);
        }
    };

    const confirmDelete = async () => {
        if (!newsletterIdToDelete) return;

        try {
            const response = await fetch(getApiUrl(`/api/newsletter/${newsletterIdToDelete}`), {
                method: "DELETE",
                headers: getCRMHeaders(user),
            });
            const data = await readJsonResponse(response);
            if (data.success) {
                toast({
                    title: "Deleted",
                    description: "Newsletter campaign deleted successfully.",
                });
                fetchNewsletters(user);
            } else {
                throw new Error(data.message);
            }
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message || "Failed to delete newsletter.",
            });
        } finally {
            setIsDeleteDialogOpen(false);
            setNewsletterIdToDelete(null);
        }
    };

    const handleDeleteClick = (id: string) => {
        setNewsletterIdToDelete(id);
        setIsDeleteDialogOpen(true);
    };

    const normalizedRole = normalizeCRMRole(user?.role);

    if (normalizedRole !== "master_admin") {
        return <div className="p-10 text-center">Unauthorized. Master Admin only.</div>;
    }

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

                <div className="p-4 md:p-6 space-y-6">
                    {/* Header Card */}
                    <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-6 rounded-xl shadow-lg">
                        <div className="flex items-center gap-4">
                            <Link to="/crm/dashboard">
                                <Button variant="ghost" className="text-white hover:bg-white/20">
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Back
                                </Button>
                            </Link>
                            <div>
                                <h1 className="text-3xl font-bold">🗞️ Newsletter Manager</h1>
                                <p className="text-purple-100 italic">Weekly Spiritual Updates & Divine Journeys</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Editor Section */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 p-6">
                                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                    <Plus className="w-5 h-5 text-purple-600" />
                                    New Newsletter
                                </h2>

                                <form onSubmit={handleCreateDraft} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="title">Newsletter Title (Email Subject)</Label>
                                        <Input
                                            id="title"
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            placeholder="e.g., Weekly Divine Updates - March Week 4"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-4">
                                        <Label htmlFor="pamphletUrl">Pamphlet / Image</Label>
                                        <div className="flex flex-col gap-3">
                                            <div className="flex gap-2">
                                                <Input
                                                    id="pamphletUrl"
                                                    value={formData.pamphletUrl}
                                                    onChange={(e) => setFormData({ ...formData, pamphletUrl: e.target.value })}
                                                    placeholder="https://example.com/image.jpg or /images/..."
                                                    required
                                                />
                                                <div className="relative">
                                                    <Input
                                                        type="file"
                                                        id="fileUpload"
                                                        className="hidden"
                                                        accept="image/*"
                                                        onChange={handleFileUpload}
                                                        disabled={isUploading}
                                                    />
                                                    <Button 
                                                        type="button" 
                                                        variant="outline" 
                                                        onClick={() => document.getElementById('fileUpload')?.click()}
                                                        disabled={isUploading}
                                                    >
                                                        {isUploading ? (
                                                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                                                        ) : (
                                                            <ImageIcon className="w-4 h-4 mr-2" />
                                                        )}
                                                        {isUploading ? "Uploading..." : "Upload Local"}
                                                    </Button>
                                                </div>
                                            </div>
                                            
                                            {formData.pamphletUrl && (
                                                <div className="mt-2 p-2 border rounded-lg bg-gray-50 dark:bg-gray-900 flex flex-col items-center">
                                                    <p className="text-xs text-gray-500 mb-2">Preview:</p>
                                                    <img 
                                                        src={formData.pamphletUrl.startsWith('http') ? formData.pamphletUrl : `http://localhost:5001${formData.pamphletUrl}`} 
                                                        alt="Pamphlet Preview" 
                                                        className="max-h-48 rounded shadow-sm"
                                                        onError={(e) => {
                                                            (e.target as HTMLImageElement).src = 'https://placehold.co/600x400?text=Invalid+Image+URL';
                                                        }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="content">Additional Text (Optional)</Label>
                                        <Textarea
                                            id="content"
                                            value={formData.content}
                                            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                            placeholder="Enter brief description or updates..."
                                            rows={4}
                                        />
                                    </div>

                                    <Button type="submit" disabled={isLoading} className="w-full bg-purple-600 hover:bg-purple-700 text-white py-6 text-lg font-bold shadow-md transform active:scale-95 transition-all">
                                        {isLoading ? "Saving..." : "Create Weekly Draft"}
                                    </Button>
                                </form>
                            </div>

                            {/* History Table */}
                            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 p-6">
                                <h2 className="text-xl font-bold mb-6">Campaign History</h2>
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Title</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead>Stats (Sent/Success)</TableHead>
                                                <TableHead>Created At</TableHead>
                                                <TableHead>Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {newsletters.map((n: any) => (
                                                <TableRow key={n._id}>
                                                    <TableCell className="font-medium">{n.title}</TableCell>
                                                    <TableCell>
                                                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                                            n.status === 'sent' ? 'bg-green-100 text-green-700' : 
                                                            n.status === 'scheduled' ? 'bg-blue-100 text-blue-700' : 
                                                            'bg-gray-100 text-gray-700'
                                                        }`}>
                                                            {n.status}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell>
                                                        {n.stats?.totalSent > 0 ? (
                                                            <span className="text-xs">{n.stats.totalSent} / {n.stats.successCount}</span>
                                                        ) : "-"}
                                                    </TableCell>
                                                    <TableCell className="text-xs text-gray-500">
                                                        {new Date(n.createdAt).toLocaleDateString()}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <Button 
                                                                variant="outline" 
                                                                size="sm"
                                                                onClick={() => handleSendTest(n._id)}
                                                                disabled={isTestSending}
                                                            >
                                                                <Send className="w-3 h-3 mr-1" />
                                                                Test
                                                            </Button>
                                                            <Button 
                                                                variant="ghost" 
                                                                size="sm"
                                                                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                                                onClick={() => handleDeleteClick(n._id)}
                                                            >
                                                                <Trash2 className="w-3 h-3" />
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                            {newsletters.length === 0 && (
                                                <TableRow>
                                                    <TableCell colSpan={5} className="text-center py-10 text-gray-400">
                                                        No newsletters created yet.
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </div>
                        </div>

                        {/* Right Sidebar Info */}
                        <div className="space-y-6">
                            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 p-6">
                                <h3 className="font-bold flex items-center gap-2 mb-4">
                                    <Info className="w-5 h-5 text-blue-500" />
                                    Automation Info
                                </h3>
                                <div className="space-y-4 text-sm text-gray-600">
                                    <p>
                                        The system automatically sends the **latest draft/scheduled** newsletter every **Monday at 8:00 AM IST**.
                                    </p>
                                    <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                                        <strong>Active Recipient Stats:</strong>
                                        <ul className="mt-2 list-disc list-inside space-y-1">
                                            <li>Website Users</li>
                                            <li>CRM Leads</li>
                                            <li>Bookings/Orders</li>
                                        </ul>
                                    </div>
                                    <p className="p-2 bg-yellow-50 text-yellow-800 rounded text-xs">
                                        ⚠️ Ensure you have at least one newsletter in "draft" or "scheduled" status before Monday morning.
                                    </p>
                                </div>
                            </div>

                            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 p-6">
                                <h3 className="font-bold mb-4">🧪 Send Global Test</h3>
                                <div className="space-y-3">
                                    <Label>Test Recipient</Label>
                                    <Input 
                                        type="email" 
                                        placeholder="your@email.com" 
                                        value={testEmail}
                                        onChange={(e) => setTestEmail(e.target.value)}
                                    />
                                    <p className="text-[10px] text-gray-400">
                                        Use the "Test" button in the table to send a specific newsletter to this address.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the newsletter campaign draft and its history.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};

export default NewsletterManager;
