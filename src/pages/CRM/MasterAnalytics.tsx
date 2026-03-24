import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart3, CircleDollarSign, RefreshCw, Target, TrendingUp, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
<<<<<<< HEAD
import { getApiUrl, readJsonResponse } from "@/utils/api";
=======
import { getApiUrl } from "@/utils/api";
>>>>>>> staging
import { getCRMHeaders, getCRMUser, isMasterAdmin, normalizeCRMRole } from "@/utils/crm";
import CRMSidebar from "./components/CRMSidebar";
import CRMHeader from "./components/CRMHeader";
import { useSidebar } from "@/hooks/useSidebar";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
});

const MasterAnalytics = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebar("masterAnalyticsSidebarOpen");

    const [user, setUser] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [dateRange, setDateRange] = useState("30");
    const [analytics, setAnalytics] = useState<any>(null);

    useEffect(() => {
        const crmUser = getCRMUser();
        if (!crmUser) {
            navigate("/crm");
            return;
        }

        if (!isMasterAdmin(crmUser)) {
            toast({
                variant: "destructive",
                title: "Access Denied",
                description: "Only MASTER_ADMIN can access performance analytics.",
            });
            navigate("/crm/dashboard");
            return;
        }

        setUser(crmUser);
    }, [navigate, toast]);

    const fetchAnalytics = async () => {
        if (!user) return;

        setIsLoading(true);
        try {
            const response = await fetch(
                getApiUrl(`/api/crm/analytics/agent-performance?dateRange=${dateRange}`),
                { headers: getCRMHeaders(user) }
            );
<<<<<<< HEAD
            const data = await readJsonResponse(response);
=======
            const data = await response.json();
>>>>>>> staging

            if (data.success) {
                setAnalytics(data.data);
            } else {
                throw new Error(data.message || "Failed to load analytics");
            }
        } catch (error: any) {
            console.error("Failed to fetch performance analytics:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message || "Failed to fetch performance analytics.",
            });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchAnalytics();
        }
    }, [user, dateRange]);

    const leaders = useMemo(() => {
        const agents = analytics?.agents || [];
        if (agents.length === 0) {
            return {
                topCloser: null,
                topRevenue: null,
                topLoad: null,
            };
        }

        return {
            topCloser: [...agents].sort((a, b) => b.conversionRate - a.conversionRate)[0],
            topRevenue: [...agents].sort((a, b) => b.totals.revenue - a.totals.revenue)[0],
            topLoad: [...agents].sort((a, b) => b.totals.totalAssigned - a.totals.totalAssigned)[0],
        };
    }, [analytics]);

    const tableRows = useMemo(() => {
        const agents = analytics?.agents || [];
        const others = analytics?.others;

        return others ? [...agents, others] : agents;
    }, [analytics]);

    const handleLogout = () => {
        localStorage.removeItem("crmUser");
        navigate("/crm");
    };

    const summary = analytics?.summary;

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

                <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-orange-700 text-white p-6 shadow-lg">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold flex items-center gap-3">
                                <BarChart3 className="w-8 h-8" />
                                Master Performance Analytics
                            </h1>
                            <p className="text-orange-100 mt-1">
                                Cross-agent performance view across assignments, conversions, follow-ups, and revenue from February 4, 2026 onward.
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <Select value={dateRange} onValueChange={setDateRange}>
                                <SelectTrigger className="w-40 border-white/20 bg-white/10 text-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="today">Today</SelectItem>
                                    <SelectItem value="7">Last 7 Days</SelectItem>
                                    <SelectItem value="30">Last 30 Days</SelectItem>
                                    <SelectItem value="90">Last 90 Days</SelectItem>
                                    <SelectItem value="365">Last 365 Days</SelectItem>
                                    <SelectItem value="all">All Time</SelectItem>
                                </SelectContent>
                            </Select>

                            <Button
                                onClick={fetchAnalytics}
                                disabled={isLoading}
                                variant="secondary"
                                className="bg-white/15 text-white hover:bg-white/25"
                            >
                                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                                Refresh
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="p-4 md:p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
                        <div className="bg-white dark:bg-card rounded-xl border shadow-sm p-5">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-sm text-muted-foreground">Tracked Users</span>
                                <Users className="w-5 h-5 text-blue-600" />
                            </div>
                            <div className="text-3xl font-bold">{summary?.totalUsers ?? 0}</div>
                        </div>

                        <div className="bg-white dark:bg-card rounded-xl border shadow-sm p-5">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-sm text-muted-foreground">Assigned Leads</span>
                                <TrendingUp className="w-5 h-5 text-orange-600" />
                            </div>
                            <div className="text-3xl font-bold">{summary?.totalAssigned ?? 0}</div>
                        </div>

                        <div className="bg-white dark:bg-card rounded-xl border shadow-sm p-5">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-sm text-muted-foreground">Converted</span>
                                <Target className="w-5 h-5 text-green-600" />
                            </div>
                            <div className="text-3xl font-bold">{summary?.converted ?? 0}</div>
                        </div>

                        <div className="bg-white dark:bg-card rounded-xl border shadow-sm p-5">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-sm text-muted-foreground">Overdue Follow-ups</span>
                                <BarChart3 className="w-5 h-5 text-rose-600" />
                            </div>
                            <div className="text-3xl font-bold">{summary?.overdueFollowUps ?? 0}</div>
                        </div>

                        <div className="bg-white dark:bg-card rounded-xl border shadow-sm p-5">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-sm text-muted-foreground">Revenue</span>
                                <CircleDollarSign className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div className="text-3xl font-bold">{currencyFormatter.format(summary?.revenue ?? 0)}</div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                        <div className="bg-white dark:bg-card rounded-xl border shadow-sm p-5">
                            <div className="text-sm text-muted-foreground mb-2">Top Closer</div>
                            <div className="text-xl font-semibold">{leaders.topCloser?.agentName || leaders.topCloser?.userId || "-"}</div>
                            <div className="text-sm text-muted-foreground mt-1">
                                {leaders.topCloser ? `${leaders.topCloser.conversionRate}% conversion rate` : "No data yet"}
                            </div>
                        </div>

                        <div className="bg-white dark:bg-card rounded-xl border shadow-sm p-5">
                            <div className="text-sm text-muted-foreground mb-2">Top Revenue Driver</div>
                            <div className="text-xl font-semibold">{leaders.topRevenue?.agentName || leaders.topRevenue?.userId || "-"}</div>
                            <div className="text-sm text-muted-foreground mt-1">
                                {leaders.topRevenue ? currencyFormatter.format(leaders.topRevenue.totals.revenue) : "No data yet"}
                            </div>
                        </div>

                        <div className="bg-white dark:bg-card rounded-xl border shadow-sm p-5">
                            <div className="text-sm text-muted-foreground mb-2">Highest Lead Load</div>
                            <div className="text-xl font-semibold">{leaders.topLoad?.agentName || leaders.topLoad?.userId || "-"}</div>
                            <div className="text-sm text-muted-foreground mt-1">
                                {leaders.topLoad ? `${leaders.topLoad.totals.totalAssigned} assigned leads` : "No data yet"}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-card rounded-xl border shadow-sm p-5">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
                            <div>
                                <h2 className="text-xl font-semibold">Agent / User Breakdown</h2>
                                <p className="text-sm text-muted-foreground">
                                    Only official CRM users are shown individually. Legacy or unmatched assignees are grouped into `Others`, records before February 4, 2026 are excluded, and transferred leads stay credited to their original performance owner.
                                </p>
                            </div>
                            <div className="text-sm text-muted-foreground flex flex-col md:items-end">
                                <span>
                                    Unassigned pool: <span className="font-semibold text-foreground">{analytics?.unassigned?.total ?? 0}</span>
                                </span>
                                {(analytics?.others?.totals?.totalAssigned ?? 0) > 0 && (
                                    <span>
                                        Others bucket: <span className="font-semibold text-foreground">{analytics?.others?.totals?.totalAssigned ?? 0}</span>
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b bg-muted/30">
                                        <th className="text-left p-3 font-semibold">User</th>
                                        <th className="text-left p-3 font-semibold">Role</th>
                                        <th className="text-right p-3 font-semibold">Assigned</th>
                                        <th className="text-right p-3 font-semibold">Open</th>
                                        <th className="text-right p-3 font-semibold">Converted</th>
                                        <th className="text-right p-3 font-semibold">Rate</th>
                                        <th className="text-right p-3 font-semibold">Overdue</th>
                                        <th className="text-right p-3 font-semibold">Revenue</th>
                                        <th className="text-left p-3 font-semibold">Service Mix</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tableRows.map((agent: any) => (
                                        <tr key={agent.userId} className="border-b last:border-b-0 align-top">
                                            <td className="p-3">
                                                <div className="font-semibold">{agent.agentName || agent.userId}</div>
                                                <div className="text-xs text-muted-foreground">{agent.userId}</div>
                                            </td>
                                            <td className="p-3">
                                                <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${agent.isOtherBucket ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-800"}`}>
                                                    {normalizeCRMRole(agent.role).replace("_", " ").toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="p-3 text-right font-medium">{agent.totals.totalAssigned}</td>
                                            <td className="p-3 text-right">{agent.totals.openLeads}</td>
                                            <td className="p-3 text-right">{agent.totals.converted}</td>
                                            <td className="p-3 text-right">{agent.conversionRate}%</td>
                                            <td className="p-3 text-right text-rose-600 font-medium">{agent.totals.overdueFollowUps}</td>
                                            <td className="p-3 text-right font-medium">{currencyFormatter.format(agent.totals.revenue)}</td>
                                            <td className="p-3">
                                                <div className="flex flex-wrap gap-2">
                                                    {Object.entries(agent.serviceBreakdown || {})
                                                        .filter(([, count]) => Number(count) > 0)
                                                        .map(([service, count]) => (
                                                            <span
                                                                key={service}
                                                                className="inline-flex px-2 py-1 rounded-full text-xs bg-orange-50 text-orange-700 border border-orange-100"
                                                            >
                                                                {service}: {String(count)}
                                                            </span>
                                                        ))}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {!isLoading && tableRows.length === 0 && (
                            <div className="text-center py-12 text-muted-foreground">
                                No performance data found for the selected period.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MasterAnalytics;
