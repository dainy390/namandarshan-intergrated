import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, Pencil, RefreshCw, ArrowLeft, GitBranch, Users, Crown, Shield, UserCog, User, GripVertical } from "lucide-react";
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
    AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
    AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { getApiUrl, readJsonResponse } from "@/utils/api";
import { getCRMHeaders, getCRMUser, getCRMUserId } from "@/utils/crm";

<<<<<<< HEAD
import { Tree, TreeNode } from "react-organizational-chart";
=======
import { getApiUrl } from "@/utils/api";
import { getCRMHeaders, getCRMUser, getCRMUserId, normalizeCRMRole } from "@/utils/crm";
>>>>>>> staging

// ─── Types ────────────────────────────────────────────────────────────────────
interface CRMUserNode {
    userId: string;
    agentName: string;
    email?: string;
    role: string;
    isActive: boolean;
    reportsTo: string | null;
    lastLogin?: string;
    createdAt: string;
    children?: CRMUserNode[];
}

interface DragState {
    draggedUserId: string | null;
    draggedUserRole: string | null;
    dropTargetId: string | null;
}

interface DragActions {
    onDragStart: (userId: string, role: string) => void;
    onDragEnter: (userId: string) => void;
    onDragLeave: (userId: string) => void;
    onDrop: (userId: string) => void;
}

// ─── Role Config ──────────────────────────────────────────────────────────────
const ROLE_CONFIG: Record<string, { label: string; color: string; bg: string; icon: React.ElementType; rank: number }> = {
    master_admin: { label: "Master Admin", color: "text-purple-700 dark:text-purple-300", bg: "bg-purple-100 dark:bg-purple-900/40 border-purple-300 dark:border-purple-700", icon: Crown, rank: 0 },
    admin:        { label: "Admin",         color: "text-blue-700 dark:text-blue-300",   bg: "bg-blue-100 dark:bg-blue-900/40 border-blue-300 dark:border-blue-700",    icon: Shield, rank: 1 },
    manager:      { label: "Manager",       color: "text-amber-700 dark:text-amber-300", bg: "bg-amber-100 dark:bg-amber-900/40 border-amber-300 dark:border-amber-700", icon: UserCog, rank: 2 },
    agent:        { label: "Agent",         color: "text-green-700 dark:text-green-300", bg: "bg-green-100 dark:bg-green-900/40 border-green-300 dark:border-green-700", icon: User, rank: 3 },
};

const getRoleConfig = (role: string) => ROLE_CONFIG[role] || ROLE_CONFIG.agent;

const normalizeCRMRole = (role?: string) => {
    if (!role) return 'agent';
    const normalized = String(role).trim().toLowerCase();
    return normalized === 'team' ? 'manager' : normalized;
};

// ─── Styled Node Component (The Visual Card) ───────────────────────────────────
const StyledNode = ({ node, onEdit, dragState, dragActions }: { node: CRMUserNode; onEdit: (u: CRMUserNode) => void; dragState: DragState; dragActions: DragActions; }) => {
    const rc = getRoleConfig(node.role);
    const Icon = rc.icon;

    // DnD logic
    const isBeingDragged = dragState.draggedUserId === node.userId;
    const isTarget = dragState.dropTargetId === node.userId;
    const draggedRank = dragState.draggedUserRole ? getRoleConfig(dragState.draggedUserRole).rank : null;
    const myRank = rc.rank;
    const isValidTarget = draggedRank !== null && myRank < draggedRank && dragState.draggedUserId !== node.userId;
    
    // UI states
    const droppableClass = isTarget ? (isValidTarget ? "ring-4 ring-green-500 shadow-xl scale-[1.05]" : "ring-4 ring-red-500 opacity-80 scale-[1.05]") : "";
    const draggingClass = isBeingDragged ? "opacity-30 grayscale saturate-0 scale-95" : "";

    const handleDragStart = (e: React.DragEvent) => {
        dragActions.onDragStart(node.userId, node.role);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault(); 
        e.dataTransfer.dropEffect = isValidTarget ? "move" : "none";
    };

    return (
        <div 
            draggable={true}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnter={(e) => { e.preventDefault(); dragActions.onDragEnter(node.userId); }}
            onDragLeave={() => dragActions.onDragLeave(node.userId)}
            onDrop={(e) => { e.preventDefault(); dragActions.onDrop(node.userId); }}
            className={`group relative inline-flex flex-col items-center p-4 rounded-xl shadow-sm border-2 bg-white dark:bg-gray-900 w-[240px] transition-all hover:shadow-md cursor-grab active:cursor-grabbing ${droppableClass} ${draggingClass}`}
            style={{ borderColor: rc.bg.match(/border-[a-z]+-[0-9]+/)?.[0].replace('border-', '') || '#e5e7eb' }}
        >
            <div className="absolute top-2 left-2 text-gray-300 group-hover:text-gray-500">
                <GripVertical className="w-4 h-4" />
            </div>

            <div className={`w-12 h-12 mb-3 rounded-full flex items-center justify-center border-2 bg-white dark:bg-black/20 ${rc.color.replace('text-', 'border-')}`}>
                <Icon className={`w-6 h-6 ${rc.color}`} />
            </div>

            <div className="text-center w-full">
                <div className="font-bold text-sm text-gray-900 dark:text-gray-100 truncate mb-1">{node.agentName}</div>
                <div className={`mx-auto inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${rc.color} bg-white/80 dark:bg-black/40 border border-current/20`}>
                    {rc.label}
                </div>
            </div>

            {!node.isActive && (
                <div className="absolute top-2 right-2 text-[9px] px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-900/30 text-red-600 border border-red-200 dark:border-red-700">Inactive</div>
            )}

            <Button
                variant="ghost"
                size="icon"
                className="absolute right-[-10px] top-[-10px] opacity-0 group-hover:opacity-100 h-8 w-8 rounded-full bg-white dark:bg-gray-800 shadow-md border border-gray-200 dark:border-gray-700 transition-all hover:scale-110 z-10"
                onClick={(e) => { e.stopPropagation(); onEdit(node); }}
            >
                <Pencil className="w-3.5 h-3.5 text-blue-600" />
            </Button>
        </div>
    );
};

// Recursive Chart Builder
const buildTreeNodes = (nodes: CRMUserNode[], onEdit: (u: CRMUserNode) => void, dragState: DragState, dragActions: DragActions) => {
    return nodes.map(node => (
        <TreeNode key={node.userId} label={<StyledNode node={node} onEdit={onEdit} dragState={dragState} dragActions={dragActions} />}>
            {node.children && node.children.length > 0 ? buildTreeNodes(node.children, onEdit, dragState, dragActions) : null}
        </TreeNode>
    ));
};

// ─── Main AdminPanel ──────────────────────────────────────────────────────────
const AdminPanel = () => {
    const navigate = useNavigate();
    const { toast } = useToast();

    const [tab, setTab] = useState<"tree" | "list">("tree");
    const [users, setUsers] = useState<CRMUserNode[]>([]);
    const [tree, setTree] = useState<CRMUserNode[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    
    // Modal & Form state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<CRMUserNode | null>(null);
    const [deleteUserId, setDeleteUserId] = useState<string | null>(null);
    
    const [formData, setFormData] = useState({
        userId: "", agentName: "", email: "", password: "",
        role: "agent", isActive: true, reportsTo: "",
    });

    const [masterAdminExists, setMasterAdminExists] = useState(false);
    const [adminExists, setAdminExists] = useState(false);

    // DnD State
    const [dragState, setDragState] = useState<DragState>({
        draggedUserId: null,
        draggedUserRole: null,
        dropTargetId: null,
    });

    useEffect(() => {
        const crmUser = localStorage.getItem("crmUser");
<<<<<<< HEAD
        if (!crmUser) { navigate("/crm"); return; }
        const user = getCRMUser();
        if (!user || user.role !== "master_admin") {
            toast({ variant: "destructive", title: "Access Denied", description: "You don't have permission to access this page" });
=======
        if (!crmUser) {
            navigate("/crm");
            return;
        }

        const user = getCRMUser();
        if (!user || user.role !== "master_admin") {
            toast({
                variant: "destructive",
                title: "Access Denied",
                description: "You don't have permission to access this page",
            });
>>>>>>> staging
            navigate("/crm/dashboard");
            return;
        }
        fetchAll();
    }, []);

<<<<<<< HEAD
    const fetchAll = useCallback(async () => {
        setIsLoading(true);
        try {
            const headers = getCRMHeaders(getCRMUser());
            const [usersRes, treeRes] = await Promise.all([
                fetch(getApiUrl("/api/crm/users"), { headers }),
                fetch(getApiUrl("/api/crm/users/hierarchy"), { headers }),
            ]);
            const usersData = await readJsonResponse(usersRes);
            const treeData = await readJsonResponse(treeRes);

            if (usersData.success) {
                setUsers(usersData.data);
                setMasterAdminExists(usersData.data.some((u: CRMUserNode) => normalizeCRMRole(u.role) === "master_admin"));
                setAdminExists(usersData.data.some((u: CRMUserNode) => normalizeCRMRole(u.role) === "admin"));
=======
    const getUserId = () => {
        return getCRMUserId();
    };

    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const userId = getUserId();
            const response = await fetch(getApiUrl("/api/crm/users"), {
                headers: getCRMHeaders({ userId }),
            });
            const data = await response.json();
            if (data.success) {
                setUsers(data.data);
            } else {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: data.message || "Failed to fetch users",
                });
>>>>>>> staging
            }
            if (treeData.success) setTree(treeData.data);
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Failed to fetch users" });
        } finally {
            setIsLoading(false);
        }
    }, [toast]);

    // ─── Drag and Drop Actions ───
    const dragActions: DragActions = {
        onDragStart: (userId, role) => {
            setDragState(prev => ({ ...prev, draggedUserId: userId, draggedUserRole: normalizeCRMRole(role) }));
        },
        onDragEnter: (userId) => {
            setDragState(prev => ({ ...prev, dropTargetId: userId }));
        },
        onDragLeave: (userId) => {
            setDragState(prev => (prev.dropTargetId === userId ? { ...prev, dropTargetId: null } : prev));
        },
        onDrop: async (targetUserId) => {
            const { draggedUserId, draggedUserRole } = dragState;
            setDragState({ draggedUserId: null, draggedUserRole: null, dropTargetId: null });

            if (!draggedUserId || draggedUserId === targetUserId) return;

            const targetUser = users.find(u => u.userId === targetUserId);
            if (!targetUser) return;

            const draggedRank = getRoleConfig(draggedUserRole!).rank;
            const targetRank = getRoleConfig(normalizeCRMRole(targetUser.role)).rank;

            // Strict validation: dropped user MUST be lower rank than target user
            if (targetRank >= draggedRank) {
                toast({ variant: "destructive", title: "Invalid Move", description: "You can only assign a user to someone with a higher rank." });
                return;
            }

            // Call API to update reportsTo
            setIsLoading(true);
            try {
                const headers = { ...getCRMHeaders(getCRMUser(), true), "Content-Type": "application/json" };
                const response = await fetch(getApiUrl(`/api/crm/users/${encodeURIComponent(draggedUserId)}`), {
                    method: "PUT",
                    headers,
                    body: JSON.stringify({ reportsTo: targetUserId }),
                });

                const data = await readJsonResponse(response);
                if (data.success) {
                    toast({ title: "Hierarchy Updated", description: "Successfully updated reporting structure." });
                    fetchAll();
                } else {
                    toast({ variant: "destructive", title: "Error", description: data.message || "Failed to update hierarchy" });
                }
            } catch (error) {
                toast({ variant: "destructive", title: "Error", description: "Connection failed" });
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleRootDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
    };

    const handleRootDrop = async (e: React.DragEvent) => {
        e.preventDefault();
        const { draggedUserId } = dragState;
        setDragState({ draggedUserId: null, draggedUserRole: null, dropTargetId: null });

        if (!draggedUserId) return;

        setIsLoading(true);
        try {
            const headers = { ...getCRMHeaders(getCRMUser(), true), "Content-Type": "application/json" };
            const response = await fetch(getApiUrl(`/api/crm/users/${encodeURIComponent(draggedUserId)}`), {
                method: "PUT",
                headers,
                body: JSON.stringify({ reportsTo: "" }), // Clear reportsTo (top-level)
            });

            const data = await readJsonResponse(response);
            if (data.success) {
                toast({ title: "User detached", description: "User is now at the top level of the hierarchy." });
                fetchAll();
            } else {
                toast({ variant: "destructive", title: "Error", description: data.message });
            }
        } catch {
            toast({ variant: "destructive", title: "Error", description: "Connection failed" });
        } finally {
            setIsLoading(false);
        }
    };

    // ─── Modal Functions ───
    const handleGenerateCredentials = async () => {
        try {
            const response = await fetch(getApiUrl("/api/crm/users/generate-credentials"), {
                method: "POST",
<<<<<<< HEAD
                headers: { ...getCRMHeaders(getCRMUser()), "Content-Type": "application/json" },
                body: JSON.stringify({}),
=======
                headers: {
                    ...getCRMHeaders({ userId }),
                },
>>>>>>> staging
            });
            const data = await readJsonResponse(response);
            if (data.success) {
                setFormData(prev => ({ ...prev, userId: data.credentials.userId, password: data.credentials.password }));
                toast({ title: "Credentials Generated" });
            }
        } catch { toast({ variant: "destructive", title: "Error", description: "Failed to generate credentials" }); }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
<<<<<<< HEAD
            const url = editingUser ? `/api/crm/users/${encodeURIComponent(editingUser.userId)}` : "/api/crm/users";
=======
            const url = editingUser
                ? `/api/crm/users/${encodeURIComponent(editingUser.userId)}`
                : "/api/crm/users";
>>>>>>> staging
            const method = editingUser ? "PUT" : "POST";
            
            // Explicitly ensure reportsTo is correctly passed (empty string means detach)
            const body = { 
                ...formData, 
                reportsTo: formData.reportsTo === "__none__" || !formData.reportsTo ? "" : formData.reportsTo 
            };
            
            const response = await fetch(getApiUrl(url), {
                method,
<<<<<<< HEAD
                headers: { ...getCRMHeaders(getCRMUser(), true), "Content-Type": "application/json" },
                body: JSON.stringify(body),
=======
                headers: {
                    ...getCRMHeaders({ userId: currentUserId }, true),
                },
                body: JSON.stringify(formData),
>>>>>>> staging
            });
            const data = await readJsonResponse(response);
            if (data.success) {
                toast({ title: "Success", description: editingUser ? "User updated successfully" : "User created successfully" });
                setIsModalOpen(false);
                setEditingUser(null);
                resetForm();
                fetchAll();
            } else {
                toast({ variant: "destructive", title: "Error", description: data.message || "Failed to save user" });
            }
        } catch { toast({ variant: "destructive", title: "Error", description: "Failed to save user" }); }
        finally { setIsLoading(false); }
    };

    const handleDelete = async () => {
        if (!deleteUserId) return;
        try {
            const response = await fetch(getApiUrl(`/api/crm/users/${deleteUserId}`), {
                method: "DELETE", headers: getCRMHeaders(getCRMUser()),
            });
            const data = await readJsonResponse(response);
            if (data.success) {
                toast({ title: "User Deleted" });
                fetchAll();
            } else {
                toast({ variant: "destructive", title: "Error", description: data.message || "Failed to delete user" });
            }
        } catch { toast({ variant: "destructive", title: "Error", description: "Failed to delete user" }); }
        finally { setDeleteUserId(null); }
    };

    const openEdit = (user: CRMUserNode) => {
        setEditingUser(user);
        setFormData({
            userId: user.userId, agentName: user.agentName, email: user.email || "",
            password: "", role: user.role, isActive: user.isActive, 
            reportsTo: user.reportsTo || "",
        });
        setIsModalOpen(true);
    };

<<<<<<< HEAD
    const resetForm = () => setFormData({ userId: "", agentName: "", email: "", password: "", role: "agent", isActive: true, reportsTo: "" });

    const getReportsToOptions = (role: string) => {
        const roleRank = getRoleConfig(role).rank;
        return users.filter(u => {
            const uRank = getRoleConfig(u.role).rank;
            return uRank < roleRank && u.userId !== editingUser?.userId;
        });
    };

    const reportsToOptions = useMemo(() => getReportsToOptions(formData.role), [formData.role, users, editingUser]);

    const isRoleDisabled = (role: string) => {
        if (editingUser) return false;
        if (role === "master_admin" && masterAdminExists) return true;
        if (role === "admin" && adminExists) return true;
        return false;
=======

    const getRoleBadgeColor = (role: string) => {
        const colors: { [key: string]: string } = {
            master_admin: "bg-purple-600 text-white",
            admin: "bg-blue-600 text-white",
            agent: "bg-green-600 text-white",
            manager: "bg-gray-600 text-white",
        };
        return colors[role] || "bg-gray-600 text-white";
>>>>>>> staging
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-700 to-indigo-700 text-white p-6 shrink-0">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to="/crm/dashboard">
                            <Button variant="ghost" className="text-white hover:bg-white/10">
                                <ArrowLeft className="w-4 h-4 mr-2" />Back
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold">Admin Panel</h1>
                            <p className="text-purple-200 text-sm">Manage CRM Users & Hierarchy</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button onClick={fetchAll} variant="ghost" className="text-white hover:bg-white/10" disabled={isLoading}>
                            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
                        </Button>
                        <Button
                            onClick={() => { setEditingUser(null); resetForm(); setIsModalOpen(true); }}
                            className="bg-white text-purple-700 hover:bg-purple-50"
                        >
                            <Plus className="w-4 h-4 mr-2" />Add User
                        </Button>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 p-4 pb-0 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shrink-0">
                <button
                    onClick={() => setTab("tree")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-t-lg text-sm font-medium transition-colors ${tab === "tree" ? "bg-purple-600 text-white" : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"}`}
                >
                    <GitBranch className="w-4 h-4" />Org Chart
                </button>
                <button
                    onClick={() => setTab("list")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-t-lg text-sm font-medium transition-colors ${tab === "list" ? "bg-purple-600 text-white" : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"}`}
                >
                    <Users className="w-4 h-4" />All Users ({users.length})
                </button>
            </div>

            {/* Content */}
<<<<<<< HEAD
            <div className="flex-1 bg-white dark:bg-gray-900 flex flex-col overflow-hidden">
                {/* ── ORG CHART TAB (Horizontal Tree with Drag & Drop) ── */}
                {tab === "tree" && (
                    <div 
                        className="flex-1 overflow-auto bg-gray-50/50 dark:bg-gray-950/50 p-8"
                        onDragOver={handleRootDragOver}
                        onDrop={handleRootDrop}
                    >
                        {isLoading ? (
                            <div className="text-center py-16 text-gray-400">Loading hierarchy...</div>
                        ) : tree.length === 0 ? (
                            <div className="text-center py-16 text-gray-400">No users yet. Add your first user above.</div>
                        ) : (
                            <div className="flex flex-col items-center">
                                <p className="text-sm text-gray-500 mb-8 font-medium flex items-center justify-center gap-2 max-w-lg text-center bg-white dark:bg-gray-900 py-2 px-4 rounded-full shadow-sm border border-gray-200">
                                    <GripVertical className="w-4 h-4" />
                                    Tip: Drag and drop a user card onto a manager to reorganize. Drop anywhere outside to detach.
                                </p>
                                
                                <div className="flex flex-row flex-nowrap items-start justify-center gap-16 min-w-max pb-32">
                                    {tree.map(rootNode => (
                                        <Tree 
                                            key={rootNode.userId}
                                            lineWidth={'2px'} 
                                            lineColor={'#d1d5db'} // Tailwind gray-300
                                            lineBorderRadius={'10px'} 
                                            label={<StyledNode node={rootNode} onEdit={openEdit} dragState={dragState} dragActions={dragActions} />}
                                        >
                                            {rootNode.children && rootNode.children.length > 0 ? buildTreeNodes(rootNode.children, openEdit, dragState, dragActions) : null}
                                        </Tree>
                                    ))}
                                </div>
                            </div>
                        )}
=======
            <div className="p-6">
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-semibold">CRM Users</h2>
                        <div className="flex items-center gap-2">
                            <Link to="/crm/lead-transfers">
                                <Button variant="outline" size="sm">
                                    Transfer Leads
                                </Button>
                            </Link>
                            <Button
                                onClick={fetchUsers}
                                variant="outline"
                                size="sm"
                                disabled={isLoading}
                            >
                                <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
                            </Button>
                            <Button
                                onClick={() => {
                                    setEditingUser(null);
                                    setFormData({
                                        userId: "",
                                        agentName: "",
                                        password: "",
                                        role: "agent",
                                        isActive: true,
                                    });
                                    setIsModalOpen(true);
                                }}
                                className="bg-green-600 hover:bg-green-700"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Add New User
                            </Button>
                        </div>
>>>>>>> staging
                    </div>
                )}

<<<<<<< HEAD
                {/* ── ALL USERS TABLE TAB ── */}
                {tab === "list" && (
                    <div className="flex-1 overflow-auto p-6">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gray-50 dark:bg-gray-800">
                                    <TableHead className="font-semibold">User ID</TableHead>
                                    <TableHead className="font-semibold">Name</TableHead>
                                    <TableHead className="font-semibold">Email</TableHead>
                                    <TableHead className="font-semibold">Role</TableHead>
                                    <TableHead className="font-semibold">Reports To</TableHead>
                                    <TableHead className="font-semibold">Status</TableHead>
                                    <TableHead className="font-semibold">Last Login</TableHead>
                                    <TableHead className="font-semibold text-right">Actions</TableHead>
=======
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gray-50">
                                <TableHead className="font-semibold">User ID</TableHead>
                                <TableHead className="font-semibold">Agent Name</TableHead>
                                <TableHead className="font-semibold">Role</TableHead>
                                <TableHead className="font-semibold">Status</TableHead>
                                <TableHead className="font-semibold">Last Login</TableHead>
                                <TableHead className="font-semibold">Created At</TableHead>
                                <TableHead className="font-semibold">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map((user: any) => (
                                <TableRow key={user.userId}>
                                    <TableCell className="font-medium">{user.userId}</TableCell>
                                    <TableCell>{user.agentName}</TableCell>
                                    <TableCell>
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                                            {normalizeCRMRole(user.role).replace("_", " ").toUpperCase()}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${user.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                                            }`}>
                                            {user.isActive ? "Active" : "Inactive"}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-sm text-gray-600">
                                        {user.lastLogin ? new Date(user.lastLogin).toLocaleString("en-IN") : "-"}
                                    </TableCell>
                                    <TableCell className="text-sm text-gray-600">
                                        {new Date(user.createdAt).toLocaleDateString("en-IN")}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleEdit(user)}
                                            >
                                                <Pencil className="w-4 h-4 text-blue-600" />
                                            </Button>
                                        </div>
                                    </TableCell>
>>>>>>> staging
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users.map((user: CRMUserNode) => {
                                    const rc = getRoleConfig(user.role);
                                    const manager = users.find(u => u.userId.toLowerCase() === user.reportsTo?.toLowerCase());
                                    return (
                                        <TableRow key={user.userId}>
                                            <TableCell className="font-mono text-sm">{user.userId}</TableCell>
                                            <TableCell className="font-medium">{user.agentName}</TableCell>
                                            <TableCell className="text-sm text-gray-600 dark:text-gray-400">{user.email || "—"}</TableCell>
                                            <TableCell>
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${rc.bg} ${rc.color}`}>
                                                    <rc.icon className="w-3 h-3" />{rc.label}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-sm">
                                                {manager ? (
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">{manager.agentName} <span className="text-gray-400 font-normal">({manager.userId})</span></span>
                                                ) : <span className="text-gray-400">—</span>}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={user.isActive ? "outline" : "destructive"} className={user.isActive ? "border-green-500 text-green-700 dark:text-green-400" : ""}>
                                                    {user.isActive ? "Active" : "Inactive"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-sm text-gray-500">
                                                {user.lastLogin ? new Date(user.lastLogin).toLocaleString("en-IN") : "—"}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button variant="ghost" size="sm" onClick={() => openEdit(user)}>
                                                        <Pencil className="w-4 h-4 text-blue-600" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost" size="sm"
                                                        onClick={() => setDeleteUserId(user.userId)}
                                                        disabled={user.role === "master_admin"}
                                                    >
                                                        <Trash2 className="w-4 h-4 text-red-600" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                        {users.length === 0 && !isLoading && (
                            <div className="text-center py-12 text-gray-400">No users found. Click "Add User" to create one.</div>
                        )}
                    </div>
                )}
            </div>

            {/* ── ADD / EDIT MODAL ── */}
            <Dialog open={isModalOpen} onOpenChange={(open) => { if (!open) { setEditingUser(null); resetForm(); } setIsModalOpen(open); }}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>{editingUser ? `Edit — ${editingUser.agentName}` : "Add New User"}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* User ID */}
                        <div>
                            <Label htmlFor="userId">User ID *</Label>
                            <div className="flex gap-2 mt-1">
                                <Input
                                    id="userId"
                                    value={formData.userId}
                                    onChange={(e) => setFormData(prev => ({ ...prev, userId: e.target.value }))}
                                    required disabled={!!editingUser} placeholder="e.g. agent42"
                                />
                                {!editingUser && (
                                    <Button type="button" onClick={handleGenerateCredentials} variant="outline" className="shrink-0">
                                        Generate
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Name */}
                        <div>
                            <Label htmlFor="agentName">Full Name *</Label>
                            <Input
                                id="agentName" className="mt-1"
                                value={formData.agentName}
                                onChange={(e) => setFormData(prev => ({ ...prev, agentName: e.target.value }))}
                                required placeholder="e.g. Priya Sharma"
                            />
                        </div>

                        {/* Email */}
                        <div>
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email" type="email" className="mt-1"
                                value={formData.email}
                                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                                placeholder="For OTP login (optional)"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <Label htmlFor="password">Password {editingUser ? "(leave blank to keep)" : "*"}</Label>
                            <Input
                                id="password" type="text" className="mt-1"
                                value={formData.password}
                                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                                required={!editingUser}
                            />
                        </div>

                        {/* Role */}
                        <div>
                            <Label>Role</Label>
                            <Select
                                value={formData.role}
                                onValueChange={(value) => setFormData(prev => ({ ...prev, role: value, reportsTo: "" }))}
                            >
                                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                                <SelectContent>
<<<<<<< HEAD
                                    {Object.entries(ROLE_CONFIG).map(([key, rc]) => (
                                        <SelectItem key={key} value={key} disabled={isRoleDisabled(key)}>
                                            <span className="flex items-center gap-2">
                                                <rc.icon className="w-3.5 h-3.5" />{rc.label}
                                                {isRoleDisabled(key) && <span className="text-xs text-gray-400 ml-1">(already exists)</span>}
                                            </span>
                                        </SelectItem>
                                    ))}
=======
                                    <SelectItem value="agent">Agent</SelectItem>
                                    <SelectItem value="manager">Manager</SelectItem>
                                    <SelectItem value="admin">Admin</SelectItem>
                                    <SelectItem value="master_admin">Master Admin</SelectItem>
>>>>>>> staging
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Reports To */}
                        {formData.role !== "master_admin" && (
                            <div>
                                <Label>Reports To</Label>
                                <Select
                                    value={formData.reportsTo || "__none__"}
                                    onValueChange={(v) => setFormData(prev => ({ ...prev, reportsTo: v === "__none__" ? "" : v }))}
                                >
                                    <SelectTrigger className="mt-1"><SelectValue placeholder="Select parent..." /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="__none__">— No parent (top-level) —</SelectItem>
                                        {reportsToOptions.map(u => {
                                            const rc = getRoleConfig(u.role);
                                            return (
                                                <SelectItem key={u.userId} value={u.userId.toLowerCase()}>
                                                    <span className="flex items-center gap-2">
                                                        <rc.icon className="w-3.5 h-3.5" />
                                                        {u.agentName}
                                                        <span className="text-xs text-gray-400">({u.userId})</span>
                                                    </span>
                                                </SelectItem>
                                            );
                                        })}
                                        {reportsToOptions.length === 0 && (
                                            <SelectItem value="__none_avail__" disabled>No eligible users for this role</SelectItem>
                                        )}
                                    </SelectContent>
                                </Select>
                                <p className="text-xs text-gray-500 mt-1">The user this person reports to (their direct manager/admin).</p>
                            </div>
                        )}

                        {/* Active */}
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox" id="isActive"
                                checked={formData.isActive}
                                onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                                className="cursor-pointer h-4 w-4"
                            />
                            <Label htmlFor="isActive" className="cursor-pointer">Active Account</Label>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                            <Button type="submit" disabled={isLoading} className="bg-purple-600 hover:bg-purple-700 text-white">
                                {isLoading ? "Saving..." : editingUser ? "Update User" : "Create User"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* ── DELETE CONFIRMATION ── */}
            <AlertDialog open={!!deleteUserId} onOpenChange={(open) => { if (!open) setDeleteUserId(null); }}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete User?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete <strong>{users.find(u => u.userId === deleteUserId)?.agentName}</strong>.
                            Any users reporting to them will be moved to the top level.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};

export default AdminPanel;
