import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Users, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  TrendingUp, 
  Banknote, 
  ChevronRight, 
  Mail, 
  Phone, 
  Search,
  Filter,
  MoreVertical,
  Activity,
  IndianRupee,
  FileText
} from "lucide-react";

export default function PanditAdminDashboard() {
  const { toast } = useToast();
  const [pandits, setPandits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Detail Modal State
  const [selectedPanditId, setSelectedPanditId] = useState<string | null>(null);
  const [panditDetail, setPanditDetail] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [editingCharges, setEditingCharges] = useState<any>({});
  const [adminNotes, setAdminNotes] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("panditAdminToken");
    if (token) {
      setIsAuthenticated(true);
      fetchPandits(token);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchPandits = async (token: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/admin-pandit/pandits`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Failed to fetch pandits");
      const data = await res.json();
      setPandits(data);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
      if (err.message.includes("authorized")) {
        localStorage.removeItem("panditAdminToken");
        setIsAuthenticated(false);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchPanditStats = async (id: string) => {
    setDetailLoading(true);
    try {
      const token = localStorage.getItem("panditAdminToken");
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/admin-pandit/pandits/${id}/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Failed to fetch stats");
      const data = await res.json();
      setPanditDetail(data);
      setEditingCharges(data.pandit.serviceCharges || {});
      setAdminNotes(data.pandit.adminNotes || "");
    } catch (err: any) {
      toast({ title: "Stats Error", description: err.message, variant: "destructive" });
    } finally {
      setDetailLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/admin-pandit/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Invalid credentials");

      localStorage.setItem("panditAdminToken", data.token);
      toast({ title: "Welcome Back", description: "Backend Administrator Access Granted" });
      setIsAuthenticated(true);
      fetchPandits(data.token);
    } catch (err: any) {
      toast({ title: "Auth Failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const updatePanditStatus = async (id: string, newStatus: string) => {
    try {
      const token = localStorage.getItem("panditAdminToken");
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/admin-pandit/pandits/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (!res.ok) throw new Error("Failed to update status");
      
      toast({ title: "Success", description: `Pandit status is now ${newStatus}. ${newStatus === 'approved' ? 'Confirmation email triggered.' : ''}` });
      fetchPandits(token as string);
      
      if (selectedPanditId === id) {
        fetchPanditStats(id);
      }
    } catch (err: any) {
      toast({ title: "Update Failed", description: err.message, variant: "destructive" });
    }
  };

  const saveAdminUpdates = async () => {
    if (!selectedPanditId) return;
    try {
      const token = localStorage.getItem("panditAdminToken");
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/admin-pandit/pandits/${selectedPanditId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ 
          serviceCharges: editingCharges,
          adminNotes: adminNotes
        })
      });
      if (!res.ok) throw new Error("Failed to save updates");
      toast({ title: "Saved", description: "Service charges and notes updated successfully" });
      fetchPanditStats(selectedPanditId);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const filteredPandits = pandits.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.mobile.includes(searchTerm)
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0f172a] bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-slate-900 to-orange-900/20 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-slate-800 bg-slate-900/80 backdrop-blur-xl shadow-2xl text-white">
          <CardHeader className="text-center pb-8">
            <div className="w-16 h-16 bg-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-orange-900/20 rotate-12">
               <ShieldCheck className="h-10 w-10 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight">Backend Administration</CardTitle>
            <CardDescription className="text-slate-400">Secure access to Pandit Management System</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <Label className="text-slate-300">Admin Username</Label>
                <Input 
                  className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 h-12"
                  placeholder="e.g. administrator" 
                  value={username} 
                  onChange={e => setUsername(e.target.value)} 
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300">Security Key</Label>
                <Input 
                  type="password"
                  className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 h-12"
                  placeholder="••••••••" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                />
              </div>
              <Button type="submit" className="w-full h-12 bg-orange-600 hover:bg-orange-700 text-lg font-bold mt-4" disabled={loading}>
                {loading ? "Authenticating..." : "Establish Secure Link"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Admin Navbar */}
      <header className="bg-white border-b border-slate-200 h-16 sticky top-0 z-50 px-4 md:px-8">
        <div className="h-full flex justify-between items-center max-w-[1600px] mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
               <Activity className="h-5 w-5 text-white" />
            </div>
            <h1 className="font-bold text-slate-900 tracking-tight">Pandit Command Center</h1>
            <Badge variant="outline" className="ml-2 bg-slate-50 text-slate-500 border-slate-200 uppercase text-[10px] tracking-widest">v4.0 Production</Badge>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative group hidden md:block">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
               <Input 
                 placeholder="Search by name or phone..." 
                 className="h-9 w-64 bg-slate-50 border-slate-200 pl-9 focus:ring-orange-500"
                 value={searchTerm}
                 onChange={e => setSearchTerm(e.target.value)}
               />
            </div>
            <Button 
                onClick={() => { localStorage.removeItem("panditAdminToken"); setIsAuthenticated(false); }} 
                variant="ghost" 
                size="sm" 
                className="text-slate-500 hover:text-red-600"
            >
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container max-w-[1600px] mx-auto p-4 md:p-8 flex-grow space-y-8">
        {/* Top Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-none shadow-sm bg-white overflow-hidden">
             <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                   <Users className="h-6 w-6" />
                </div>
                <div>
                   <p className="text-sm font-medium text-slate-500">Total Registered</p>
                   <h3 className="text-2xl font-bold text-slate-900">{pandits.length}</h3>
                </div>
             </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-white overflow-hidden">
             <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 bg-orange-50 text-orange-600 rounded-xl">
                   <Clock className="h-6 w-6" />
                </div>
                <div>
                   <p className="text-sm font-medium text-slate-500">Awaiting Verification</p>
                   <h3 className="text-2xl font-bold text-slate-900">{pandits.filter(p => p.status === 'pending').length}</h3>
                </div>
             </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-white overflow-hidden">
             <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                   <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                   <p className="text-sm font-medium text-slate-500">Verified Network</p>
                   <h3 className="text-2xl font-bold text-slate-900">{pandits.filter(p => p.status === 'approved').length}</h3>
                </div>
             </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-white overflow-hidden">
             <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 bg-slate-50 text-slate-600 rounded-xl">
                   <TrendingUp className="h-6 w-6" />
                </div>
                <div>
                   <p className="text-sm font-medium text-slate-500">Profile Quality</p>
                   <h3 className="text-2xl font-bold text-slate-900">88%</h3>
                </div>
             </CardContent>
          </Card>
        </div>

        {/* Main Tabs Container */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="bg-slate-100 border border-slate-200">
            <TabsTrigger value="all">All Registrations</TabsTrigger>
            <TabsTrigger value="pending" className="relative">
               Pending Approval
               {pandits.filter(p => p.status === 'pending' || p.status === 'inactive').length > 0 && (
                 <span className="absolute -top-1 -right-1 flex h-4 w-4">
                   <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                   <span className="relative inline-flex rounded-full h-4 w-4 bg-orange-500 text-[10px] items-center justify-center text-white">
                      {pandits.filter(p => p.status === 'pending' || p.status === 'inactive').length}
                   </span>
                 </span>
               )}
            </TabsTrigger>
            <TabsTrigger value="verified">Verified Directory</TabsTrigger>
          </TabsList>

          {/* Render Logic Helper */}
          {["all", "pending", "verified"].map(tabValue => (
            <TabsContent key={tabValue} value={tabValue} className="mt-0">
               <Card className="border-slate-200 shadow-sm overflow-hidden">
                 <CardContent className="p-0">
                    <Table>
                      <TableHeader className="bg-slate-50 border-b border-slate-100">
                        <TableRow>
                          <TableHead className="pl-6 py-4">Pandit Name</TableHead>
                          <TableHead>Contact Detail</TableHead>
                          <TableHead>Expertise / Exp</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right pr-6">Manage</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredPandits
                          .filter(p => {
                            if (tabValue === "pending") return p.status === "pending" || p.status === "inactive";
                            if (tabValue === "verified") return p.status === "approved";
                            return true;
                          })
                          .map(pandit => (
                          <TableRow key={pandit._id} className="hover:bg-slate-50/80 transition-colors group">
                            <TableCell className="pl-6 py-4">
                               <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200">
                                    {pandit.profilePicture ? (
                                      <img src={pandit.profilePicture.startsWith('/uploads') ? `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}${pandit.profilePicture}` : pandit.profilePicture} className="w-full h-full object-cover" />
                                    ) : <Users className="h-5 w-5 text-slate-400" />}
                                  </div>
                                  <div>
                                     <div className="font-semibold text-slate-900">{pandit.name}</div>
                                     <div className="text-[10px] text-slate-400 uppercase tracking-tighter">ID: {pandit._id.slice(-6)}</div>
                                  </div>
                               </div>
                            </TableCell>
                            <TableCell>
                               <div className="flex flex-col gap-1">
                                  <div className="flex items-center gap-1.5 text-sm text-slate-600">
                                     <Phone className="h-3 w-3 text-slate-400" /> {pandit.mobile}
                                  </div>
                                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                     <Mail className="h-3 w-3 text-slate-400" /> {pandit.email || "No Email"}
                                  </div>
                               </div>
                            </TableCell>
                            <TableCell>
                               <div className="text-sm font-medium">{pandit.experienceYears} Years Experience</div>
                               <div className="flex gap-1 mt-1 flex-wrap max-w-[200px]">
                                  {pandit.specializations?.slice(0, 2).map((s: string) => (
                                    <Badge key={s} variant="outline" className="text-[10px] h-4 leading-none bg-white">{s}</Badge>
                                  ))}
                                  {(pandit.specializations?.length || 0) > 2 && <span className="text-[10px] text-slate-400">+{pandit.specializations.length - 2} more</span>}
                               </div>
                            </TableCell>
                            <TableCell>
                               <Badge className={`${
                                 pandit.status === 'approved' ? 'bg-green-100 text-green-700 border-green-200' : 
                                 pandit.status === 'pending' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                                 'bg-slate-100 text-slate-600 border-slate-200'
                               } border`}>
                                 {pandit.status?.toUpperCase()}
                               </Badge>
                            </TableCell>
                            <TableCell className="text-right pr-6">
                               <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="h-8 gap-1.5 border-slate-200 text-slate-600 hover:bg-white hover:text-orange-600 hover:border-orange-200"
                                  onClick={() => {
                                    setSelectedPanditId(pandit._id);
                                    fetchPanditStats(pandit._id);
                                  }}
                               >
                                 Manage <ChevronRight className="h-3.5 w-3.5" />
                               </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                 </CardContent>
               </Card>
            </TabsContent>
          ))}
        </Tabs>
      </main>

      {/* Stats & Detail Modal */}
      <Dialog open={!!selectedPanditId} onOpenChange={(open) => !open && setSelectedPanditId(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-[#F8FAFC]">
          <DialogHeader className="bg-white p-6 border-b border-slate-200 sticky top-0 z-20">
            <div className="flex justify-between items-start">
               <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-100 border-2 border-white shadow-sm flex items-center justify-center overflow-hidden">
                    {panditDetail?.pandit?.profilePicture ? (
                      <img src={panditDetail.pandit.profilePicture.startsWith('/uploads') ? `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}${panditDetail.pandit.profilePicture}` : panditDetail.pandit.profilePicture} className="w-full h-full object-cover" />
                    ) : <Users className="h-8 w-8 text-slate-300" />}
                  </div>
                  <div>
                    <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                       {panditDetail?.pandit?.name}
                       {panditDetail?.pandit?.status === 'approved' && <ShieldCheck className="h-5 w-5 text-green-600" />}
                    </DialogTitle>
                    <DialogDescription className="flex items-center gap-3 mt-1">
                       <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {panditDetail?.pandit?.mobile}</span>
                       <span className="h-3 w-px bg-slate-200" />
                       <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {panditDetail?.pandit?.email}</span>
                    </DialogDescription>
                  </div>
               </div>
               <div className="flex gap-2">
                  {panditDetail?.pandit?.status === 'pending' || panditDetail?.pandit?.status === 'inactive' ? (
                    <Button 
                        onClick={() => updatePanditStatus(selectedPanditId as string, 'approved')}
                        className="bg-green-600 hover:bg-green-700 gap-1.5"
                    >
                      <CheckCircle2 className="h-4 w-4" /> {panditDetail?.pandit?.status === 'inactive' ? 'Re-Verify & Activate' : 'Verify & Approve'}
                    </Button>
                  ) : (
                    <Button 
                        variant="outline"
                        onClick={() => updatePanditStatus(selectedPanditId as string, 'inactive')}
                        className="text-red-600 border-red-100 hover:bg-red-50"
                    >
                      Deactivate Account
                    </Button>
                  )}
               </div>
            </div>
          </DialogHeader>

          {detailLoading ? (
            <div className="p-20 text-center">
               <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-600 mx-auto" />
               <p className="mt-4 text-slate-500 font-medium">Assemblling live performance data...</p>
            </div>
          ) : (
            <div className="p-6 space-y-8">
               {/* Stats Grid */}
               <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Completed</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{panditDetail?.stats?.totalCompleted}</p>
                    <div className="text-[10px] text-green-600 font-bold mt-1">Success: 100%</div>
                  </div>
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Leads</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1 uppercase leading-none">{panditDetail?.stats?.totalActive}</p>
                    <div className="text-[10px] text-blue-600 font-bold mt-1">Live assignments</div>
                  </div>
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Payouts</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">₹{panditDetail?.stats?.totalPaid?.toLocaleString()}</p>
                    <div className="text-[10px] text-slate-400 font-bold mt-1">Settled till date</div>
                  </div>
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 border-l-orange-400">
                    <p className="text-xs font-bold text-orange-400 uppercase tracking-widest">Pending</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">₹{panditDetail?.stats?.totalPending?.toLocaleString()}</p>
                    <div className="text-[10px] text-orange-600 font-bold mt-1">Outstanding amt</div>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Service Charges Section */}
                  <Card className="border-slate-200 bg-white">
                    <CardHeader className="pb-3 border-b border-slate-50">
                       <CardTitle className="text-sm font-bold flex items-center gap-2">
                          <IndianRupee className="h-4 w-4 text-orange-600" />
                          Set Service Charges (Admin Only)
                       </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4 space-y-4">
                       <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                          {['darshan', 'puja', 'prasadam', 'havan', 'mantraJaap', 'kundali', 'other'].map(type => (
                            <div key={type} className="space-y-1">
                               <Label className="text-[10px] text-slate-400 uppercase font-bold">{type}</Label>
                               <div className="relative">
                                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs text-bold">₹</span>
                                  <Input 
                                      className="h-8 pl-6 text-sm bg-slate-50"
                                      type="number"
                                      value={editingCharges[type] || 0}
                                      onChange={(e) => setEditingCharges((prev: any) => ({ ...prev, [type]: Number(e.target.value) }))}
                                  />
                               </div>
                            </div>
                          ))}
                       </div>
                    </CardContent>
                  </Card>

                  {/* Admin Notes */}
                  <div className="space-y-4">
                     <div className="space-y-2">
                        <Label className="text-sm font-bold flex items-center gap-2">
                           <FileText className="h-4 w-4 text-slate-400" />
                           Internal Admin Remarks
                        </Label>
                        <Textarea 
                            className="min-h-[140px] bg-white border-slate-200 focus:ring-orange-500"
                            placeholder="Add notes about performance, behavior or verification details..."
                            value={adminNotes}
                            onChange={(e) => setAdminNotes(e.target.value)}
                        />
                     </div>
                     <Button onClick={saveAdminUpdates} className="w-full bg-slate-900 text-white hover:bg-black font-bold h-11">
                        Commit Charges & Notes
                     </Button>
                  </div>
               </div>

               {/* Active Work logs */}
               <div className="space-y-4">
                  <h4 className="font-bold text-slate-900 flex items-center gap-2">
                     <Activity className="h-4 w-4 text-orange-600" />
                     Live Service Activity (Assigned Leads)
                  </h4>
                  <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                     <Table>
                        <TableHeader className="bg-slate-50 border-b border-slate-100">
                           <TableRow className="hover:bg-transparent">
                              <TableHead className="py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">Lead ID</TableHead>
                              <TableHead className="py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">Devotee</TableHead>
                              <TableHead className="py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">Service</TableHead>
                              <TableHead className="py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">Milestone</TableHead>
                              <TableHead className="py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 text-right pr-6">Stage</TableHead>
                           </TableRow>
                        </TableHeader>
                        <TableBody>
                           {panditDetail?.activeAssignments?.length > 0 ? (
                              panditDetail.activeAssignments.map((a: any) => (
                                 <TableRow key={a.leadId} className="hover:bg-slate-50/50">
                                    <TableCell className="font-mono text-[10px] text-orange-700">{a.leadId}</TableCell>
                                    <TableCell className="text-sm font-semibold text-slate-700">{a.devoteeName}</TableCell>
                                    <TableCell className="text-sm text-slate-600">{a.serviceType}</TableCell>
                                    <TableCell>
                                       <Badge variant={a.currentStatus === 'Assigned' ? 'outline' : 'secondary'} className="text-[10px] leading-none px-2 h-5">
                                          {a.currentStatus}
                                       </Badge>
                                    </TableCell>
                                    <TableCell className="text-right pr-6">
                                       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{a.currentStage}</span>
                                    </TableCell>
                                 </TableRow>
                              ))
                           ) : (
                              <TableRow>
                                 <TableCell colSpan={5} className="py-12 text-center text-slate-400 text-sm italic">
                                    No active service assignments found
                                 </TableCell>
                              </TableRow>
                           )}
                        </TableBody>
                     </Table>
                  </div>
               </div>

               {/* Signature Verification */}
               <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col gap-3 mb-6">
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-2">
                       <FileText className="h-4 w-4 text-slate-400" />
                       <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Professional Acknowledgement</span>
                     </div>
                     <Badge variant="outline" className="text-[9px] bg-slate-50 text-slate-400">Digital Signature</Badge>
                  </div>
                  {panditDetail?.pandit?.signature ? (
                    <div className="bg-slate-50 border border-slate-100 p-4 rounded-lg flex items-center justify-center">
                       <img 
                         src={panditDetail.pandit.signature.startsWith('/uploads') ? `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}${panditDetail.pandit.signature}` : panditDetail.pandit.signature} 
                         alt="Pandit Signature" 
                         className="max-h-20 w-auto grayscale mix-blend-multiply" 
                       />
                    </div>
                  ) : (
                    <div className="py-4 text-center text-xs text-slate-400 italic bg-slate-50 rounded-lg">
                       No digital signature on file
                    </div>
                  )}
               </div>

               {/* Bank Verification Section */}
               <div className="bg-orange-50/50 border border-orange-100 p-4 rounded-xl flex items-start gap-4">
                  <div className="bg-white p-2 rounded-lg shadow-sm border border-orange-200">
                     <Banknote className="h-5 w-5 text-orange-600" />
                  </div>
                  <div className="flex-grow grid grid-cols-2 md:grid-cols-4 gap-4">
                     <div>
                        <p className="text-[10px] text-orange-400 uppercase font-bold">A/C Name</p>
                        <p className="text-sm font-bold text-slate-900 mt-0.5">{panditDetail?.pandit?.bankDetails?.accountName || '---'}</p>
                     </div>
                     <div>
                        <p className="text-[10px] text-orange-400 uppercase font-bold">Bank</p>
                        <p className="text-sm font-bold text-slate-900 mt-0.5">{panditDetail?.pandit?.bankDetails?.bankName || '---'}</p>
                     </div>
                     <div>
                        <p className="text-[10px] text-orange-400 uppercase font-bold">Account Number</p>
                        <p className="font-mono text-sm font-bold text-slate-900 mt-0.5">{panditDetail?.pandit?.bankDetails?.accountNumber || '---'}</p>
                     </div>
                     <div>
                        <p className="text-[10px] text-orange-400 uppercase font-bold">IFSC</p>
                        <p className="font-mono text-sm font-bold text-slate-900 mt-0.5">{panditDetail?.pandit?.bankDetails?.ifscCode || '---'}</p>
                     </div>
                  </div>
               </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
