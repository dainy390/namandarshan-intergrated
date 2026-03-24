import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRightLeft, RefreshCw, ShieldAlert, UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
<<<<<<< HEAD
import { getApiUrl, readJsonResponse } from "@/utils/api";
=======
import { getApiUrl } from "@/utils/api";
>>>>>>> staging
import { getCRMHeaders, getCRMUser, isManagerOrAbove, normalizeCRMRole } from "@/utils/crm";
import CRMSidebar from "./components/CRMSidebar";
import CRMHeader from "./components/CRMHeader";
import { useSidebar } from "@/hooks/useSidebar";

const LeadTransfers = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebar("leadTransfersSidebarOpen");

    const [user, setUser] = useState<any>(null);
    const [users, setUsers] = useState<any[]>([]);
    const [fromUserId, setFromUserId] = useState("");
    const [toUserId, setToUserId] = useState("");
    const [note, setNote] = useState("");
    const [preview, setPreview] = useState<any>(null);
    const [isLoadingUsers, setIsLoadingUsers] = useState(false);
    const [isLoadingPreview, setIsLoadingPreview] = useState(false);
    const [isTransferring, setIsTransferring] = useState(false);

    useEffect(() => {
        const crmUser = getCRMUser();
        if (!crmUser) {
            navigate("/crm");
            return;
        }

        if (!isManagerOrAbove(crmUser)) {
            toast({
                variant: "destructive",
                title: "Access Denied",
                description: "Only managers, admins, and master admins can transfer assigned leads.",
            });
            navigate("/crm/dashboard");
            return;
        }

        setUser(crmUser);
    }, [navigate, toast]);

    const fetchUsers = async () => {
        if (!user) return;

        setIsLoadingUsers(true);
        try {
            const response = await fetch(getApiUrl("/api/crm/lead-transfers/users"), {
                headers: getCRMHeaders(user),
            });
<<<<<<< HEAD
            const data = await readJsonResponse(response);
=======
            const data = await response.json();
>>>>>>> staging

            if (!data.success) {
                throw new Error(data.message || "Failed to load CRM users");
            }

            setUsers(data.data || []);
        } catch (error: any) {
            console.error("Failed to fetch reassignment users:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message || "Failed to load CRM users",
            });
        } finally {
            setIsLoadingUsers(false);
        }
    };

    const fetchPreview = async (sourceUserId: string) => {
        if (!user || !sourceUserId) {
            setPreview(null);
            return;
        }

        setIsLoadingPreview(true);
        try {
            const response = await fetch(
                getApiUrl(`/api/crm/lead-transfers/preview?fromUserId=${encodeURIComponent(sourceUserId)}`),
                { headers: getCRMHeaders(user) }
            );
<<<<<<< HEAD
            const data = await readJsonResponse(response);
=======
            const data = await response.json();
>>>>>>> staging

            if (!data.success) {
                throw new Error(data.message || "Failed to load transfer preview");
            }

            setPreview(data.data);
        } catch (error: any) {
            console.error("Failed to load transfer preview:", error);
            setPreview(null);
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message || "Failed to load transfer preview",
            });
        } finally {
            setIsLoadingPreview(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchUsers();
        }
    }, [user]);

    useEffect(() => {
        if (!fromUserId) {
            setPreview(null);
            return;
        }

        fetchPreview(fromUserId);
    }, [fromUserId, user]);

    useEffect(() => {
        if (fromUserId && toUserId && fromUserId === toUserId) {
            setToUserId("");
        }
    }, [fromUserId, toUserId]);

    const sourceOptions = users;
    const targetOptions = useMemo(
        () => users.filter((crmUser) => crmUser.isActive && crmUser.userId !== fromUserId),
        [users, fromUserId]
    );

    const selectedSource = useMemo(
        () => users.find((crmUser) => crmUser.userId === fromUserId) || preview?.fromUser || null,
        [users, fromUserId, preview]
    );
    const selectedTarget = useMemo(
        () => users.find((crmUser) => crmUser.userId === toUserId) || null,
        [users, toUserId]
    );

    const handleTransfer = async () => {
        if (!user) return;
        if (!fromUserId || !toUserId) {
            toast({
                variant: "destructive",
                title: "Missing Selection",
                description: "Select both the current handler and the new handler before transferring.",
            });
            return;
        }

        setIsTransferring(true);
        try {
            const response = await fetch(getApiUrl("/api/crm/lead-transfers"), {
                method: "POST",
                headers: getCRMHeaders(user, true),
                body: JSON.stringify({
                    fromUserId,
                    toUserId,
                    note,
                }),
            });
<<<<<<< HEAD
            const data = await readJsonResponse(response);
=======
            const data = await response.json();
>>>>>>> staging

            if (!data.success) {
                throw new Error(data.message || "Failed to transfer assigned leads");
            }

            toast({
                title: "Transfer Complete",
                description: `${data.data.counts.total} records now show ${data.data.toUser.agentName || data.data.toUser.userId} as handler. Performance credit was preserved for ${data.data.performanceCreditBreakdown?.length || 0} original owner(s).`,
            });

            setNote("");
            await fetchPreview(fromUserId);
            await fetchUsers();
        } catch (error: any) {
            console.error("Failed to transfer assigned leads:", error);
            toast({
                variant: "destructive",
                title: "Transfer Failed",
                description: error.message || "Failed to transfer assigned leads",
            });
        } finally {
            setIsTransferring(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("crmUser");
        navigate("/crm");
    };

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

                <div className="bg-gradient-to-r from-slate-900 via-orange-800 to-amber-600 text-white p-6 shadow-lg">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold flex items-center gap-3">
                                <ArrowRightLeft className="w-8 h-8" />
                                Lead Transfer Center
                            </h1>
                            <p className="text-orange-100 mt-1">
                                Move operational handling to another CRM teammate while preserving original performance credit.
                            </p>
                        </div>

                        <Button
                            onClick={fetchUsers}
                            disabled={isLoadingUsers}
                            variant="secondary"
                            className="bg-white/15 text-white hover:bg-white/25"
                        >
                            <RefreshCw className={`w-4 h-4 mr-2 ${isLoadingUsers ? "animate-spin" : ""}`} />
                            Refresh Users
                        </Button>
                    </div>
                </div>

                <div className="p-4 md:p-6 space-y-6">
                    <div className="bg-white dark:bg-card rounded-xl border shadow-sm p-5">
                        <div className="flex items-start gap-3">
                            <ShieldAlert className="w-5 h-5 text-orange-600 mt-0.5" />
                            <div>
                                <h2 className="text-lg font-semibold">How this works</h2>
                                <p className="text-sm text-muted-foreground mt-1">
                                    This tool changes the current handler for assigned bookings, prasadam orders, and legacy CRM leads.
                                    The original CRM user keeps performance credit, the new CRM user gets working access, and both users can still see the record.
                                    Only managers, admins, and master admins can perform this action.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-[1.3fr_1fr] gap-6">
                        <div className="bg-white dark:bg-card rounded-xl border shadow-sm p-5 space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Transfer From</Label>
                                    <Select value={fromUserId} onValueChange={setFromUserId}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select the current lead owner" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {sourceOptions.map((crmUser) => (
                                                <SelectItem key={crmUser.userId} value={crmUser.userId}>
                                                    {crmUser.agentName || crmUser.userId} ({crmUser.userId}){crmUser.isActive ? "" : " - Inactive"}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Transfer To</Label>
                                    <Select value={toUserId} onValueChange={setToUserId}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select the new active handler" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {targetOptions.map((crmUser) => (
                                                <SelectItem key={crmUser.userId} value={crmUser.userId}>
                                                    {crmUser.agentName || crmUser.userId} ({crmUser.userId})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="rounded-lg border bg-muted/20 p-4">
                                    <div className="text-sm text-muted-foreground mb-1">Current Owner</div>
                                    <div className="font-semibold">{selectedSource?.agentName || selectedSource?.userId || "-"}</div>
                                    <div className="text-sm text-muted-foreground">
                                        {selectedSource?.userId || "Select a source user"}
                                    </div>
                                    {selectedSource && (
                                        <div className="mt-2 text-xs">
                                            <span className="inline-flex px-2 py-1 rounded-full bg-slate-100 text-slate-800">
                                                {normalizeCRMRole(selectedSource.role).replace("_", " ").toUpperCase()}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="rounded-lg border bg-muted/20 p-4">
                                    <div className="text-sm text-muted-foreground mb-1">New Handler</div>
                                    <div className="font-semibold">{selectedTarget?.agentName || selectedTarget?.userId || "-"}</div>
                                    <div className="text-sm text-muted-foreground">
                                        {selectedTarget?.userId || "Select a destination user"}
                                    </div>
                                    {selectedTarget && (
                                        <div className="mt-2 text-xs">
                                            <span className="inline-flex px-2 py-1 rounded-full bg-emerald-100 text-emerald-800">
                                                {normalizeCRMRole(selectedTarget.role).replace("_", " ").toUpperCase()}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="rounded-lg border bg-orange-50 border-orange-100 p-4">
                                <div className="text-sm text-orange-700 mb-2">Performance Credit Preserved For</div>
                                {preview?.creditBreakdown?.length ? (
                                    <div className="flex flex-wrap gap-2">
                                        {preview.creditBreakdown.map((entry: any) => (
                                            <span
                                                key={entry.userId}
                                                className="inline-flex px-2.5 py-1 rounded-full bg-white text-orange-800 border border-orange-200 text-sm"
                                            >
                                                {entry.userId}: {entry.count}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-sm text-orange-700">
                                        Select a source user to see whose performance credit will be preserved.
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="transfer-note">Transfer Note</Label>
                                <Textarea
                                    id="transfer-note"
                                    value={note}
                                    onChange={(event) => setNote(event.target.value)}
                                    placeholder="Optional note, for example: agent exited the organization on March 20."
                                    rows={4}
                                />
                            </div>

                            <Button
                                onClick={handleTransfer}
                                disabled={
                                    isTransferring ||
                                    isLoadingPreview ||
                                    !fromUserId ||
                                    !toUserId ||
                                    (preview?.counts?.total ?? 0) === 0
                                }
                                className="w-full h-12 text-base font-semibold bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                            >
                                {isTransferring ? "Updating Handler..." : "Transfer Operational Handling"}
                            </Button>
                        </div>

                        <div className="bg-white dark:bg-card rounded-xl border shadow-sm p-5 space-y-4">
                            <div className="flex items-center gap-2">
                                <Users className="w-5 h-5 text-blue-600" />
                                <h2 className="text-lg font-semibold">Transfer Preview</h2>
                            </div>

                            {!fromUserId && (
                                <div className="text-sm text-muted-foreground rounded-lg border border-dashed p-4">
                                    Select a current owner to preview how many records will move.
                                </div>
                            )}

                            {fromUserId && (
                                <div className="space-y-3">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="rounded-lg border p-4">
                                            <div className="text-sm text-muted-foreground">Bookings</div>
                                            <div className="text-2xl font-bold">{isLoadingPreview ? "..." : preview?.counts?.bookings ?? 0}</div>
                                        </div>
                                        <div className="rounded-lg border p-4">
                                            <div className="text-sm text-muted-foreground">Orders</div>
                                            <div className="text-2xl font-bold">{isLoadingPreview ? "..." : preview?.counts?.orders ?? 0}</div>
                                        </div>
                                        <div className="rounded-lg border p-4">
                                            <div className="text-sm text-muted-foreground">Legacy Leads</div>
                                            <div className="text-2xl font-bold">{isLoadingPreview ? "..." : preview?.counts?.leads ?? 0}</div>
                                        </div>
                                        <div className="rounded-lg border p-4 bg-orange-50 border-orange-100">
                                            <div className="text-sm text-orange-700">Total To Transfer</div>
                                            <div className="text-2xl font-bold text-orange-800">{isLoadingPreview ? "..." : preview?.counts?.total ?? 0}</div>
                                        </div>
                                    </div>

                                    <div className="rounded-lg border bg-muted/20 p-4">
                                        <div className="flex items-center gap-2 font-medium">
                                            <UserPlus className="w-4 h-4 text-emerald-600" />
                                            Destination must be an active CRM user
                                        </div>
                                        <p className="text-sm text-muted-foreground mt-2">
                                            Once transferred, the new user becomes the active handler, while the original user keeps performance credit and still retains visibility in CRM.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LeadTransfers;
