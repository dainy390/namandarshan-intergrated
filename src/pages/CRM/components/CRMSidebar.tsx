import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, LayoutDashboard, Users, Mail, Home, Moon, Package, MessageSquare, Settings, LogOut, Shield, FileWarning, Activity, RefreshCw, Search, User, Eye, Clock, ArrowRightLeft, ListFilter, BarChart3 } from "lucide-react";
import AIChatbot from "./AIChatbot";
import { normalizeCRMRole } from "@/utils/crm";

interface CRMSidebarProps {
    user: any;
    onLogout: () => void;
    isOpen: boolean;
    onToggle: () => void;
    filters?: any;
}

const CRMSidebar = ({ user, onLogout, isOpen, onToggle, filters }: CRMSidebarProps) => {
    const location = useLocation();


    const navLinks = [
        { path: "/crm/dashboard", icon: LayoutDashboard, label: "DASHBOARD", emoji: "📊" },
        { path: "/crm/blast-mail", icon: Mail, label: "BLAST MAIL", emoji: "📧" },
        { path: "/crm/all-leads", icon: LayoutDashboard, label: "ALL LEADS", emoji: "📋" },
        { path: "/crm/tracking", icon: Activity, label: "DEVOTEE TRACKING", emoji: "⚡" },
        { path: "/crm/darshan", icon: Home, label: "DARSHAN", emoji: "" },
        { path: "/crm/suggested-temples", icon: Home, label: "SUGGESTED TEMPLES", emoji: "⛩️" },
        { path: "/crm/astro", icon: Moon, label: "ASTRO", emoji: "" },
        { path: "/crm/yatra", icon: Package, label: "YATRA", emoji: "🌄" },
        { path: "/crm/chadhawa", icon: Package, label: "CHADHAWA", emoji: "🕉️" },
        { path: "/crm/puja", icon: Package, label: "PUJA", emoji: "🔔" },
        { path: "/crm/prasadam", icon: Package, label: "PRASADAM", emoji: "🍜" },
        { path: "/crm/inquiry", icon: MessageSquare, label: "INQUIRY", emoji: "" },
        { path: "/crm/whatsapp", icon: MessageSquare, label: "WHATSAPP LEADS", emoji: "💬" },
        { path: "/crm/whatsapp/analytics", icon: BarChart3, label: "WHATSAPP ANALYTICS", emoji: "📊" },
        { path: "/crm/referrals", icon: ListFilter, label: "REFERRALS", emoji: "🔗" },
        { path: "/crm/form-dumps", icon: FileWarning, label: "FORM DUMPS", emoji: "📋" },
    ];

    const isActive = (path: string) => location.pathname === path;
    const normalizedRole = normalizeCRMRole(user?.role);
    const [unreadTotal, setUnreadTotal] = useState(0);

    const fetchUnreadTotal = async () => {
        if (!user) return;
        try {
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/crm/whatsapp/unread-total`, {
                headers: { 'Authorization': `Bearer ${user.token || localStorage.getItem('crmToken')}` }
            });
            const data = await response.json();
            if (data.success) setUnreadTotal(data.count);
        } catch (error) {
            console.error("Error fetching unread total:", error);
        }
    };

    useEffect(() => {
        fetchUnreadTotal();
        const interval = setInterval(fetchUnreadTotal, 30000); // Polling every 30s
        return () => clearInterval(interval);
    }, [user]);

    return (
        <>
            {/* Sidebar */}
            <div
                className={`fixed left-0 top-0 h-full bg-gray-900 text-white transition-all duration-300 ease-in-out z-40 ${isOpen ? "w-64" : "w-0"
                    } overflow-hidden`}
            >
                <div className="flex flex-col h-full pt-16 pb-4">
                    {/* Navigation Links */}
                    <nav className="flex-1 px-2 space-y-1 overflow-y-auto">
                        {navLinks.map((link) => {
                            const Icon = link.icon;
                            const active = isActive(link.path);
                            const isWhatsApp = link.path === "/crm/whatsapp";
                            const isAnalytics = link.path === "/crm/whatsapp/analytics";
                            
                            // Hide Analytics for non-admins
                            if (isAnalytics && !["admin", "master_admin"].includes(normalizedRole)) return null;

                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    className={`flex items-center justify-between px-3 py-2.5 rounded-md transition-colors ${active
                                        ? "bg-yellow-600 text-white font-medium"
                                        : "hover:bg-gray-700 text-gray-300"
                                        }`}
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        {link.emoji && <span className="text-lg flex-shrink-0">{link.emoji}</span>}
                                        {!link.emoji && <Icon className="w-5 h-5 flex-shrink-0" />}
                                        <span className="text-sm whitespace-nowrap overflow-hidden text-ellipsis">{link.label}</span>
                                    </div>
                                    
                                    {isWhatsApp && unreadTotal > 0 && (
                                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white animate-pulse shadow-lg shrink-0 mr-1">
                                            {unreadTotal > 99 ? "99+" : unreadTotal}
                                        </span>
                                    )}
                                </Link>
                            );
                        })}

                        {normalizedRole === "master_admin" && (
                            <Link
                                to="/crm/master-analytics"
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors ${isActive("/crm/master-analytics")
                                    ? "bg-yellow-600 text-white font-medium"
                                    : "hover:bg-gray-700 text-gray-300"
                                    }`}
                            >
                                <Users className="w-5 h-5 flex-shrink-0" />
                                <span className="text-sm whitespace-nowrap">MASTER ANALYTICS</span>
                            </Link>
                        )}

                        {normalizedRole === "master_admin" && (
                            <Link
                                to="/crm/newsletter"
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors ${isActive("/crm/newsletter")
                                    ? "bg-yellow-600 text-white font-medium"
                                    : "hover:bg-gray-700 text-gray-300"
                                    }`}
                            >
                                <Mail className="w-5 h-5 flex-shrink-0" />
                                <span className="text-sm whitespace-nowrap">NEWSLETTER</span>
                            </Link>
                        )}
                        {["manager", "admin", "master_admin"].includes(normalizedRole) && (
                            <Link
                                to="/crm/lead-transfers"
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors ${isActive("/crm/lead-transfers")
                                    ? "bg-yellow-600 text-white font-medium"
                                    : "hover:bg-gray-700 text-gray-300"
                                    }`}
                            >
                                <ArrowRightLeft className="w-5 h-5 flex-shrink-0" />
                                <span className="text-sm whitespace-nowrap">LEAD TRANSFER</span>
                            </Link>
                        )}
                    </nav>

                    {/* User Info & Actions */}
                    <div className="px-2 pt-4 border-t border-gray-700 space-y-2">
                        <div className="px-3 py-2 bg-gray-800 rounded-md">
                            <div className="text-xs text-gray-400">Agent</div>
                            <div className="text-sm font-semibold truncate">
                                {user?.agentName || user?.userId}
                            </div>
                            {normalizedRole === "master_admin" && (
                                <span className="inline-block mt-1 px-2 py-0.5 bg-purple-600 text-xs rounded">
                                    MASTER_ADMIN
                                </span>
                            )}
                        </div>

                        {normalizedRole === "master_admin" && (
                            <Link
                                to="/crm/admin"
                                className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-gray-700 transition-colors"
                            >
                                <Shield className="w-4 h-4" />
                                <span className="text-sm">Admin Panel</span>
                            </Link>
                        )}

                        <Button
                            onClick={onLogout}
                            variant="ghost"
                            className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-gray-700"
                            size="sm"
                        >
                            <LogOut className="w-4 h-4 mr-2" />
                            Logout
                        </Button>
                    </div>
                </div>
            </div>

            {/* Overlay for mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
                    onClick={onToggle}
                />
            )}

            {/* AI Chatbot for CRM */}
            <AIChatbot filters={filters} />
        </>
    );
};

export default CRMSidebar;
