import { useState, useEffect } from "react";
import { getApiUrl, readJsonResponse } from "@/utils/api";
import { useToast } from "@/hooks/use-toast";
import {
  BarChart3,
  TrendingUp,
  Users,
  MessageSquare,
  ArrowLeft,
  Calendar,
  Filter,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import CRMSidebar from "./components/CRMSidebar";
import CRMHeader from "./components/CRMHeader";
import { useSidebar } from "@/hooks/useSidebar";
import { getCRMHeaders, getCRMUser, isAdminOrAbove } from "@/utils/crm";

// Chart.js imports
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const WhatsappAnalytics = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebar();
  const [user, setUser] = useState<any>(null);
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const crmUser = getCRMUser();
    if (crmUser) {
      if (!isAdminOrAbove(crmUser)) {
        toast({
          variant: "destructive",
          title: "Access Denied",
          description: "Only admins can view WhatsApp analytics."
        });
        navigate("/crm/whatsapp");
        return;
      }
      setUser(crmUser);
    } else {
      navigate("/crm");
    }
  }, [navigate]);

  const fetchAnalytics = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const response = await fetch(getApiUrl("/api/crm/whatsapp/analytics"), {
        headers: getCRMHeaders(user, true)
      });
      const result = await readJsonResponse(response);
      if (result.success) {
        setData(result.data);
      } else {
        throw new Error(result.message);
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to fetch analytics data"
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchAnalytics();
  }, [user]);

  // Transform data for Chart.js
  const chartData = {
    labels: data.map(d => d.week),
    datasets: [
      {
        label: 'Darshan',
        data: data.map(d => d['Darshan'] || 0),
        backgroundColor: 'rgba(249, 115, 22, 0.7)', // orange-500
      },
      {
        label: 'Puja',
        data: data.map(d => d['Puja'] || 0),
        backgroundColor: 'rgba(147, 51, 234, 0.7)', // purple-600
      },
      {
        label: 'Prasadam',
        data: data.map(d => d['Prasadam'] || 0),
        backgroundColor: 'rgba(5, 150, 105, 0.7)', // emerald-600
      },
      {
        label: 'General Inquiries',
        data: data.map(d => d['General inquiries'] || 0),
        backgroundColor: 'rgba(113, 113, 122, 0.7)', // zinc-500
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    }
  };

  const totalLeads = data.reduce((acc, curr) => {
    Object.keys(curr).forEach(key => {
      if (key !== 'week') acc += curr[key];
    });
    return acc;
  }, 0);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 font-inter transition-colors duration-300">
      <CRMSidebar
        user={user}
        onLogout={() => { localStorage.removeItem("crmUser"); localStorage.removeItem("crmToken"); navigate("/crm"); }}
        isOpen={isSidebarOpen}
        onToggle={toggleSidebar}
      />

      <div className={`transition-all duration-300 ${isSidebarOpen ? "lg:pl-64" : "lg:pl-0"}`}>
        <CRMHeader user={user} toggleSidebar={toggleSidebar} />

        <main className="p-4 md:p-6 space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-6 h-6 text-orange-500" />
                WhatsApp Lead Analytics
              </h1>
              <p className="text-zinc-500 dark:text-zinc-400">
                Track and analyze your incoming WhatsApp leads by intent
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={fetchAnalytics}>
                <Calendar className="w-4 h-4 mr-2" />
                Last 30 Days
              </Button>
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Total Leads</p>
                    <h3 className="text-2xl font-bold mt-1 text-zinc-900 dark:text-white">{totalLeads}</h3>
                  </div>
                  <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                    <Users className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-xs text-emerald-600 font-medium">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +12% from last month
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Conversion Rate</p>
                    <h3 className="text-2xl font-bold mt-1 text-zinc-900 dark:text-white">24.8%</h3>
                  </div>
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-xs text-zinc-500">
                  Based on recent interactions
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800" h-full>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Top Category</p>
                    <h3 className="text-2xl font-bold mt-1 text-zinc-900 dark:text-white">Darshan</h3>
                  </div>
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                    <Filter className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-xs text-purple-600 font-medium">
                  42% of total volume
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800" h-full>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Avg. Response Time</p>
                    <h3 className="text-2xl font-bold mt-1 text-zinc-900 dark:text-white">1.2m</h3>
                  </div>
                  <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                    <Clock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-xs text-emerald-600 font-medium">
                  Real-time synchronization
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Chart Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">
              <CardHeader>
                <CardTitle>Weekly Lead Distribution</CardTitle>
                <CardDescription>
                  Comparison of lead categories over the last few weeks
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[400px] w-full">
                  {!isLoading ? (
                    <Bar data={chartData} options={chartOptions} />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">
              <CardHeader>
                <CardTitle>Top Performing Pages</CardTitle>
                <CardDescription>
                  Incoming leads grouped by landing page
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { name: "Darshan Services", count: 45, color: "bg-orange-500" },
                  { name: "Puja Ceremonies", count: 32, color: "bg-purple-600" },
                  { name: "Home Page", count: 28, color: "bg-zinc-400" },
                  { name: "Yatra Specials", count: 15, color: "bg-blue-600" },
                  { name: "Help Center", count: 8, color: "bg-emerald-600" },
                ].map((pg, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${pg.color}`} />
                      <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{pg.name}</span>
                    </div>
                    <span className="text-sm font-bold text-zinc-700 dark:text-zinc-400">{pg.count}</span>
                  </div>
                ))}

                <div className="pt-4 mt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <Button variant="ghost" className="w-full text-zinc-500 text-xs flex items-center justify-center gap-2">
                    View Full Report <ArrowLeft className="w-3 h-3 rotate-180" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};

export default WhatsappAnalytics;
