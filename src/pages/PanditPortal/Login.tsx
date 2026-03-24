import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ShieldCheck, ArrowLeft, Lock, Phone } from "lucide-react";

export default function PanditLogin() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    mobile: "",
    password: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.mobile || !formData.password) {
      toast({ title: "Incomplete", description: "Please enter your mobile number and password.", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/pandit/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Invalid credentials");

      localStorage.setItem("panditToken", data.token);
      toast({ title: "Welcome back!", description: "Accessing your secure dashboard..." });
      navigate("/pandit-portal/dashboard");
    } catch (err: any) {
      toast({ title: "Login Failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] flex flex-col items-center justify-center p-4 selection:bg-orange-100">
      <Link to="/pandit-portal" className="absolute top-8 left-8 text-sm font-medium text-gray-400 hover:text-orange-600 flex items-center gap-2 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Portal Home
      </Link>

      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
           <div className="w-16 h-16 bg-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-orange-100">
             <ShieldCheck className="h-10 w-10 text-white" />
           </div>
           <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Access Your Portal</h1>
           <p className="text-gray-500">Manage your spiritual services and track earnings</p>
        </div>

        <Card className="border-orange-100 shadow-2xl shadow-orange-50/50 overflow-hidden bg-white/80 backdrop-blur-sm">
          <CardHeader className="bg-orange-50/30 border-b border-orange-50 pb-6">
            <CardTitle className="text-sm font-bold uppercase tracking-widest text-orange-600">Security Checkpoint</CardTitle>
            <CardDescription className="text-xs">Establish a secure session to continue to your dashboard</CardDescription>
          </CardHeader>
          <CardContent className="pt-8">
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">Registered Mobile</label>
                <div className="relative">
                   <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300" />
                   <Input
                    name="mobile"
                    type="tel"
                    placeholder="Enter 10-digit number"
                    className="h-12 pl-10 border-orange-50 bg-white focus:ring-orange-500 text-lg tracking-wide"
                    value={formData.mobile}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                   <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Security Key</label>
                   <Link to="#" className="text-[10px] font-bold text-orange-600 uppercase hover:underline">Forgot Key?</Link>
                </div>
                <div className="relative">
                   <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300" />
                   <Input
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    className="h-12 pl-10 border-orange-50 bg-white focus:ring-orange-500 text-lg"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <Button type="submit" className="w-full h-14 bg-orange-600 hover:bg-orange-700 text-white text-lg font-bold rounded-xl shadow-lg shadow-orange-100 transition-all hover:-translate-y-0.5" disabled={loading}>
                {loading ? "Establishing Link..." : "Sign In to Portal"}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col items-center justify-center p-6 bg-gray-50/50 border-t border-gray-100">
            <p className="text-sm text-gray-500 font-medium">
              Not a registered Pandit?{" "}
              <Link to="/pandit-portal/register" className="text-orange-600 font-bold hover:underline">
                Create Account
              </Link>
            </p>
          </CardFooter>
        </Card>

        <p className="text-center text-[10px] text-gray-300 font-bold uppercase tracking-[0.2em]">
           Protected by Naman Darshan Security Systems
        </p>
      </div>
    </div>
  );
}
