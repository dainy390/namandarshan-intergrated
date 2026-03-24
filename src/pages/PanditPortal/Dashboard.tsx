import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, ClipboardList, Wallet, LogOut, Phone, MapPin, Calendar, CheckCircle2, AlertCircle } from "lucide-react";

const STANDARD_STATUSES = [
  "Assigned",
  "Reached Location/Temple",
  "Preparation Started",
  "Service/Puja Started",
  "Service/Puja Completed",
  "Prasadam/Items Dispatched"
];

export default function PanditDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [pandit, setPandit] = useState<any>(null);
  const [assignedDevotees, setAssignedDevotees] = useState<any[]>([]);
  const [payments, setPayments] = useState<any>({ summary: { totalEarned: 0, totalPaid: 0, pendingAmount: 0 }, history: [] });
  const [loading, setLoading] = useState(true);

  // Status Update State
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [statusInput, setStatusInput] = useState("");
  const [notesInput, setNotesInput] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("panditToken");
    if (!token) {
      navigate("/pandit-portal/login");
      return;
    }

    const fetchData = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5001';

        // Fetch Profile, Devotees, and Payments in parallel
        const [profileRes, devoteesRes, paymentsRes] = await Promise.all([
          fetch(`${apiBase}/api/pandit/me`, { headers }),
          fetch(`${apiBase}/api/pandit/assigned-devotees`, { headers }),
          fetch(`${apiBase}/api/pandit/my-payments`, { headers })
        ]);

        if (!profileRes.ok) throw new Error("Failed to fetch profile");
        const profileData = await profileRes.json();
        setPandit(profileData);

        if (devoteesRes.ok) {
          const devoteesData = await devoteesRes.json();
          setAssignedDevotees(devoteesData.leads || []);
        }

        if (paymentsRes.ok) {
          const paymentsData = await paymentsRes.json();
          setPayments(paymentsData);
        }

      } catch (err: any) {
        toast({ title: "Error", description: err.message, variant: "destructive" });
        if (err.message.includes("authorized") || err.message.includes("Token")) {
          localStorage.removeItem("panditToken");
          navigate("/pandit-portal/login");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate, toast]);

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusInput) return;

    setUpdating(true);
    try {
      const token = localStorage.getItem("panditToken");
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/pandit/service-progress/${selectedLead.leadId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: statusInput, notes: notesInput })
      });

      if (!res.ok) throw new Error("Failed to update status");
      
      toast({ title: "Success", description: "Service progress updated successfully" });
      
      // Refresh local list
      setAssignedDevotees(prev => prev.map(lead => {
        if (lead.leadId === selectedLead.leadId) {
          const updatedProgress = [...(lead.serviceProgress || []), { status: statusInput, notes: notesInput, timestamp: new Date() }];
          return { ...lead, serviceProgress: updatedProgress };
        }
        return lead;
      }));

      setStatusInput("");
      setNotesInput("");
      setSelectedLead(null);
    } catch (err: any) {
      toast({ title: "Update Failed", description: err.message, variant: "destructive" });
    } finally {
      setUpdating(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("panditToken");
    navigate("/pandit-portal");
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-orange-50/20">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-orange-700 font-medium animate-pulse">Hari Om... Loading your dashboard</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FDFCFB] flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-orange-100 sticky top-0 z-10">
        <div className="container mx-auto px-4 h-20 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center shadow-lg shadow-orange-200">
               <span className="text-white font-bold text-xl">N</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-tight">Naman Darshan</h1>
              <p className="text-xs text-orange-600 font-medium uppercase tracking-wider">Pandit Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm font-semibold text-gray-900">Pandit {pandit?.name}</span>
              <Badge variant="outline" className="text-[10px] h-5 bg-green-50 text-green-700 border-green-200">
                {pandit?.status?.toUpperCase()}
              </Badge>
            </div>
            <Button onClick={handleLogout} variant="ghost" size="icon" className="text-gray-500 hover:text-red-600 hover:bg-red-50">
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-8 flex-grow">
        <Tabs defaultValue="leads" className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <TabsList className="bg-orange-50/50 p-1 border border-orange-100">
              <TabsTrigger value="leads" className="gap-2 data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm">
                <ClipboardList className="h-4 w-4" /> Assignments
              </TabsTrigger>
              <TabsTrigger value="payments" className="gap-2 data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm">
                <Wallet className="h-4 w-4" /> Payments
              </TabsTrigger>
              <TabsTrigger value="profile" className="gap-2 data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm">
                <User className="h-4 w-4" /> My Profile
              </TabsTrigger>
            </TabsList>

            <div className="text-xs text-gray-500 bg-white px-3 py-1.5 rounded-full border border-gray-100 shadow-sm">
              Last sync: {new Date().toLocaleTimeString()}
            </div>
          </div>

          {/* Assignments Tab */}
          <TabsContent value="leads" className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-none shadow-orange-100 shadow-lg">
                  <CardContent className="pt-6">
                    <p className="text-orange-100 text-sm font-medium">Active Tasks</p>
                    <h3 className="text-3xl font-bold mt-1">
                      {assignedDevotees.filter(l => !l.phoneHidden).length}
                    </h3>
                  </CardContent>
                </Card>
                <Card className="bg-white border-orange-100 shadow-sm">
                  <CardContent className="pt-6">
                    <p className="text-gray-500 text-sm font-medium">Completed</p>
                    <h3 className="text-3xl font-bold mt-1 text-gray-900">
                      {assignedDevotees.filter(l => l.phoneHidden).length}
                    </h3>
                  </CardContent>
                </Card>
             </div>

             <Card className="border-orange-100 shadow-sm overflow-hidden">
               <CardHeader className="bg-white border-b border-gray-50">
                 <div className="flex justify-between items-center">
                   <div>
                     <CardTitle className="text-lg">Service Assignments</CardTitle>
                     <CardDescription>Track and update your ongoing spiritual services</CardDescription>
                   </div>
                 </div>
               </CardHeader>
               <CardContent className="p-0">
                 <div className="overflow-x-auto">
                   <Table>
                     <TableHeader className="bg-gray-50/50">
                       <TableRow>
                         <TableHead className="w-[120px]">Service ID</TableHead>
                         <TableHead>Devotee Details</TableHead>
                         <TableHead>Temple & Service</TableHead>
                         <TableHead>Scheduled For</TableHead>
                         <TableHead>Progress Status</TableHead>
                         <TableHead className="text-right">Manage</TableHead>
                       </TableRow>
                     </TableHeader>
                     <TableBody>
                       {assignedDevotees.length === 0 ? (
                         <TableRow>
                           <TableCell colSpan={6} className="h-32 text-center text-gray-400">
                             No assignments found. Please wait for the admin to assign services.
                           </TableCell>
                         </TableRow>
                       ) : (
                        assignedDevotees.map((lead) => (
                          <TableRow key={lead.leadId} className="hover:bg-orange-50/30 transition-colors">
                            <TableCell className="font-mono text-xs text-orange-700">{lead.leadId}</TableCell>
                            <TableCell>
                              <div className="font-semibold text-gray-900">{lead.leadInformation?.name || "Devotee"}</div>
                              <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
                                <Phone className="h-3 w-3" /> 
                                {lead.contactDetails?.mobile}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm font-medium text-gray-900">{lead.templeAndDate?.serviceType}</div>
                              <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                                <MapPin className="h-3 w-3" /> {lead.templeAndDate?.temple || "Varanasi"}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1.5 text-sm text-gray-700">
                                <Calendar className="h-3.5 w-3.5 text-orange-500" />
                                {lead.templeAndDate?.preferredDate ? new Date(lead.templeAndDate.preferredDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : "TBD"}
                              </div>
                            </TableCell>
                            <TableCell>
                              {lead.serviceProgress && lead.serviceProgress.length > 0 ? (
                                <Badge className={`${lead.phoneHidden ? 'bg-green-50 text-green-700 border-green-200' : 'bg-blue-50 text-blue-700 border-blue-200'} border font-medium`}>
                                  {lead.serviceProgress[lead.serviceProgress.length - 1].status}
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-gray-400 border-gray-200">Pending Start</Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button size="sm" variant={lead.phoneHidden ? "ghost" : "outline"} className={lead.phoneHidden ? "text-gray-400" : "border-orange-200 text-orange-700 hover:bg-orange-50"}>
                                    Update
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[425px]">
                                  <DialogHeader>
                                    <DialogTitle>Update Progress: {lead.leadId}</DialogTitle>
                                    <CardDescription>Select the current milestone for this service</CardDescription>
                                  </DialogHeader>
                                  <form onSubmit={handleUpdateStatus} className="space-y-6 pt-4">
                                    <div className="space-y-2">
                                      <Label className="text-sm font-semibold">Service Milestone</Label>
                                      <Select value={statusInput} onValueChange={setStatusInput} required>
                                        <SelectTrigger className="w-full h-11 border-orange-100 focus:ring-orange-500">
                                          <SelectValue placeholder="Mark current progress..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {STANDARD_STATUSES.map(s => (
                                            <SelectItem key={s} value={s}>{s}</SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div className="space-y-2">
                                      <Label className="text-sm font-semibold">Activity Notes</Label>
                                      <Input 
                                        className="h-11 border-orange-100 focus:ring-orange-500"
                                        placeholder="e.g. Sankulp completed for host" 
                                        value={notesInput} 
                                        onChange={(e) => setNotesInput(e.target.value)} 
                                      />
                                    </div>
                                    <Button type="submit" className="w-full h-12 bg-orange-600 hover:bg-orange-700 text-white shadow-lg shadow-orange-100" disabled={updating || lead.phoneHidden}>
                                      {updating ? "Syncing..." : "Update Milestone"}
                                    </Button>
                                  </form>
                                </DialogContent>
                              </Dialog>
                            </TableCell>
                          </TableRow>
                        ))
                       )}
                     </TableBody>
                   </Table>
                 </div>
               </CardContent>
             </Card>
          </TabsContent>

          {/* Payments Tab */}
          <TabsContent value="payments" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-orange-100 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform">
                   <Wallet className="h-12 w-12 text-orange-600" />
                </div>
                <CardHeader className="pb-2">
                  <CardDescription className="font-medium text-gray-500">Total Earned</CardDescription>
                  <CardTitle className="text-3xl font-bold">₹{payments.summary?.totalEarned?.toLocaleString()}</CardTitle>
                </CardHeader>
                <CardContent>
                   <div className="h-1 w-full bg-orange-100 rounded-full mt-2 overflow-hidden">
                      <div className="h-full bg-orange-500 w-[100%]" />
                   </div>
                </CardContent>
              </Card>

              <Card className="border-green-100 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform">
                   <CheckCircle2 className="h-12 w-12 text-green-600" />
                </div>
                <CardHeader className="pb-2">
                  <CardDescription className="font-medium text-gray-500">Settled (Paid)</CardDescription>
                  <CardTitle className="text-3xl font-bold text-green-600">₹{payments.summary?.totalPaid?.toLocaleString()}</CardTitle>
                </CardHeader>
                <CardContent>
                   <div className="h-1 w-full bg-green-100 rounded-full mt-2 overflow-hidden">
                      <div className="h-full bg-green-500" style={{ width: `${(payments.summary?.totalPaid / payments.summary?.totalEarned) * 100 || 0}%` }} />
                   </div>
                </CardContent>
              </Card>

              <Card className="border-blue-100 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform">
                   <AlertCircle className="h-12 w-12 text-blue-600" />
                </div>
                <CardHeader className="pb-2">
                  <CardDescription className="font-medium text-gray-500">Outstanding (Pending)</CardDescription>
                  <CardTitle className="text-3xl font-bold text-blue-600">₹{payments.summary?.pendingAmount?.toLocaleString()}</CardTitle>
                </CardHeader>
                <CardContent>
                   <p className="text-[10px] text-blue-400 mt-2 font-medium bg-blue-50 px-2 py-0.5 rounded-full inline-block">Manual settlement by Ops</p>
                </CardContent>
              </Card>
            </div>

            <Card className="border-orange-100 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Payment History</CardTitle>
                <CardDescription>Breakdown of earnings from your spiritual services</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-gray-50/50">
                    <TableRow>
                      <TableHead>Service</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.history.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="h-32 text-center text-gray-400">
                          No payment history recorded yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      payments.history.map((pay: any) => (
                        <TableRow key={pay.id} className="hover:bg-gray-50/50">
                          <TableCell>
                            <div className="font-semibold text-gray-900">{pay.service}</div>
                            <div className="text-xs text-gray-400">ID: {pay.leadId}</div>
                          </TableCell>
                          <TableCell className="text-sm text-gray-600">
                            {new Date(pay.date).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="font-bold text-gray-900">
                            ₹{pay.amount.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge className={pay.status === 'paid' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-orange-100 text-orange-700 border-orange-200'}>
                              {pay.status?.toUpperCase()}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Card className="md:col-span-1 border-orange-100 shadow-sm">
                <CardContent className="pt-8 flex flex-col items-center text-center">
                  <div className="w-24 h-24 bg-orange-100 rounded-full mb-4 border-4 border-white shadow-lg overflow-hidden flex items-center justify-center">
                    {pandit?.profilePicture ? (
                      <img src={pandit.profilePicture.startsWith('/uploads') ? `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}${pandit.profilePicture}` : pandit.profilePicture} alt="Avatar" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-3xl font-bold text-orange-600">{pandit?.name?.charAt(0)}</span>
                    )}
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">{pandit?.name}</h2>
                  <p className="text-gray-500 text-sm mb-4">{pandit?.mobile}</p>
                  <div className="flex gap-2 mb-6">
                     <Badge variant="outline" className="h-6 px-3">Age: {pandit?.experienceYears}Y Exp</Badge>
                     <Badge className="h-6 px-3 bg-orange-600">{pandit?.status?.toUpperCase()}</Badge>
                  </div>
                  <div className="w-full h-px bg-gray-100 mb-6" />
                  <div className="w-full space-y-3 text-left">
                     <div className="flex items-center gap-3 text-sm text-gray-600">
                        <User className="h-4 w-4 text-orange-500" />
                        <span>Registered: {new Date(pandit?.createdAt).toLocaleDateString()}</span>
                     </div>
                  </div>
                </CardContent>
              </Card>

              <div className="md:col-span-2 space-y-6">
                <Card className="border-orange-100 shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg">Bank Details (Payouts)</CardTitle>
                    <CardDescription>Verified account where your earnings are remitted</CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <Label className="text-xs text-gray-400 uppercase tracking-tighter">Account Holder</Label>
                      <p className="font-semibold">{pandit?.bankDetails?.accountName || "N/A"}</p>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-gray-400 uppercase tracking-tighter">Bank Name</Label>
                      <p className="font-semibold">{pandit?.bankDetails?.bankName || "N/A"}</p>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-gray-400 uppercase tracking-tighter">Account Number</Label>
                      <p className="font-mono font-bold tracking-widest">
                        {pandit?.bankDetails?.accountNumber?.replace(/\d(?=\d{4})/g, "●") || "N/A"}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-gray-400 uppercase tracking-tighter">IFSC Code</Label>
                      <p className="font-mono font-bold">{pandit?.bankDetails?.ifscCode || "N/A"}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-orange-100 shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg">Expertise & Languages</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-3">
                      <Label className="text-sm font-semibold">Specializations</Label>
                      <div className="flex flex-wrap gap-2">
                        {pandit?.specializations?.length > 0 ? (
                          pandit.specializations.map((s: string) => (
                            <Badge key={s} variant="secondary" className="bg-orange-50 text-orange-700 border-orange-100">
                              {s}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-sm text-gray-400 italic">No specializations listed</span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label className="text-sm font-semibold">Languages Known</Label>
                      <div className="flex flex-wrap gap-2">
                        {pandit?.languages?.length > 0 ? (
                          pandit.languages.map((l: string) => (
                            <Badge key={l} variant="outline" className="border-gray-200">
                              {l}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-sm text-gray-400 italic">No languages listed</span>
                        )}
                      </div>
                    </div>

                    <div className="pt-6 border-t border-gray-100">
                      <Label className="text-sm font-semibold block mb-3">Professional Signature</Label>
                      {pandit?.signature ? (
                         <div className="p-4 bg-orange-50/30 border border-orange-100 rounded-2xl inline-block">
                            <img 
                              src={pandit.signature.startsWith('/uploads') ? `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}${pandit.signature}` : pandit.signature} 
                              alt="Signature" 
                              className="max-h-16 w-auto grayscale mix-blend-multiply" 
                            />
                         </div>
                      ) : (
                        <p className="text-xs text-gray-400 italic">No digital signature uploaded.</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <footer className="py-6 border-t border-gray-100 bg-white text-center">
        <p className="text-xs text-gray-400">© {new Date().getFullYear()} Naman Darshan Pandit Network • Powered by Temple Whisperer Technologies</p>
      </footer>
    </div>
  );
}
