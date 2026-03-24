import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { getApiUrl } from "@/utils/api";
import { AgreementText } from "./components/AgreementText";
import { 
  User, 
  Phone, 
  Briefcase, 
  MapPin, 
  Banknote, 
  FileCheck, 
  ChevronRight, 
  ChevronLeft, 
  ShieldCheck,
  CheckCircle2
} from "lucide-react";

const STEPS = [
  { id: "personal", title: "Profile", icon: User },
  { id: "expertise", title: "Expertise", icon: Briefcase },
  { id: "bank", title: "Payouts", icon: Banknote },
  { id: "agreement", title: "Agreement", icon: FileCheck }
];

export default function PanditRegister() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    password: "",
    experienceYears: "",
    specializations: "",
    languages: "",
    address: "",
    bankDetails: {
      accountName: "",
      accountNumber: "",
      bankName: "",
      ifscCode: ""
    },
    contractAgreed: false,
    signatureName: "",
    signatureDate: new Date().toISOString().split('T')[0],
    signatureLocation: "",
    profilePicture: ""
  });

  const [uploading, setUploading] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(field);
    const formDataUpload = new FormData();
    formDataUpload.append('file', file);

    try {
      const res = await fetch(getApiUrl("/api/upload"), {
        method: 'POST',
        body: formDataUpload
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Upload failed");

      setFormData(prev => ({ ...prev, [field]: data.url }));
      toast({ title: "Success", description: `${field === 'signature' ? 'Signature' : 'Photo'} uploaded successfully` });
    } catch (err: any) {
      toast({ title: "Upload Failed", description: err.message, variant: "destructive" });
    } finally {
      setUploading(null);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      setFormData(prev => ({
        ...prev,
        [parent]: { ...((prev as any)[parent]), [child]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleNext = () => {
    if (currentStep === 0 && (!formData.name || !formData.mobile || !formData.password)) {
      toast({ title: "Required Fields", description: "Please provide your name, mobile and password", variant: "destructive" });
      return;
    }
    setCurrentStep(prev => Math.min(prev + 1, STEPS.length - 1));
  };

  const handleBack = () => setCurrentStep(prev => Math.max(prev - 1, 0));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.contractAgreed) {
      toast({ title: "Agreement Required", description: "You must accept the terms to proceed.", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        experienceYears: Number(formData.experienceYears),
        specializations: formData.specializations.split(",").map(s => s.trim()),
        languages: formData.languages.split(",").map(l => l.trim()),
        contract: {
          agreed: formData.contractAgreed,
          signatureType: 'text',
          signatureName: formData.signatureName,
          date: new Date(formData.signatureDate),
          location: formData.signatureLocation
        }
      };

      const res = await fetch(getApiUrl("/api/pandit/register"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registration failed");

      toast({ title: "Application Submitted!", description: "Check your mobile for verification status soon." });
      navigate("/pandit-portal/login");
    } catch (err: any) {
      toast({ title: "Submission Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] flex flex-col items-center py-12 px-4 selection:bg-orange-100">
      <div className="w-full max-w-4xl space-y-12">
        {/* Header Section */}
        <div className="text-center space-y-3">
           <Link to="/pandit-portal" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-orange-600 transition-colors mb-4">
              <ChevronLeft className="h-4 w-4" /> Back to Portal Home
           </Link>
           <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Onboarding <span className="text-orange-600">Circle</span></h1>
           <p className="text-gray-500 max-w-lg mx-auto">Standardize your spiritual professional identity with Naman Darshan.</p>
        </div>

        {/* Step Indicator */}
        <div className="relative flex justify-between items-center max-w-2xl mx-auto px-4">
           <div className="absolute top-1/2 left-0 w-full h-0.5 bg-orange-100 -translate-y-1/2 -z-1" />
           {STEPS.map((step, idx) => {
             const Icon = step.icon;
             const isCompleted = idx < currentStep;
             const isActive = idx === currentStep;
             return (
               <div key={step.id} className="relative flex flex-col items-center gap-2 group">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 border-2 ${
                    isCompleted ? 'bg-orange-600 border-orange-600 text-white' : 
                    isActive ? 'bg-white border-orange-600 text-orange-600 shadow-xl shadow-orange-100 scale-110' : 
                    'bg-white border-gray-100 text-gray-300'
                  }`}>
                    {isCompleted ? <CheckCircle2 className="h-6 w-6" /> : <Icon className="h-5 w-5" />}
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${isActive ? 'text-orange-600' : 'text-gray-400'}`}>{step.title}</span>
               </div>
             )
           })}
        </div>

        <Card className="border-orange-100 shadow-2xl shadow-orange-100/30 overflow-hidden bg-white/70 backdrop-blur-xl">
          <form onSubmit={handleSubmit}>
            <CardHeader className="bg-white border-b border-orange-50 py-8">
              <CardTitle className="text-xl font-bold text-slate-900">{STEPS[currentStep].title} Information</CardTitle>
              <CardDescription>Section {currentStep + 1} of {STEPS.length}</CardDescription>
            </CardHeader>

            <CardContent className="p-8 md:p-12 min-h-[400px]">
              {currentStep === 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Full Name</Label>
                    <div className="relative">
                       <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300" />
                       <Input name="name" className="h-12 pl-10 border-orange-50 bg-white" placeholder="Pandit ji name" value={formData.name} onChange={handleChange} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Mobile Number</Label>
                    <div className="relative">
                       <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300" />
                       <Input name="mobile" className="h-12 pl-10 border-orange-50 bg-white" placeholder="10-digit primary contact" value={formData.mobile} onChange={handleChange} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Set Security Key (Password)</Label>
                    <div className="relative">
                       <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300" />
                       <Input name="password" type="password" className="h-12 pl-10 border-orange-50 bg-white" placeholder="Choose a secure key" value={formData.password} onChange={handleChange} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Personal Email</Label>
                    <Input name="email" className="h-12 border-orange-50 bg-white" placeholder="example@domain.com" value={formData.email} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Profile Photo</Label>
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center overflow-hidden">
                          {formData.profilePicture ? (
                            <img src={getApiUrl(formData.profilePicture)} className="w-full h-full object-cover" />
                          ) : <User className="h-5 w-5 text-orange-200" />}
                       </div>
                       <div className="flex-grow">
                          <Input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            id="photo-upload" 
                            onChange={(e) => handleFileUpload(e, 'profilePicture')} 
                          />
                          <Label htmlFor="photo-upload" className="cursor-pointer">
                             <Button type="button" variant="outline" className="w-full h-10 border-dashed border-orange-200 text-orange-600 hover:bg-orange-50" disabled={uploading === 'profilePicture'} asChild>
                                <span>{uploading === 'profilePicture' ? 'Uploading...' : formData.profilePicture ? 'Change Photo' : 'Choose Photo'}</span>
                             </Button>
                          </Label>
                       </div>
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 1 && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Yrs of Experience</Label>
                      <Input name="experienceYears" type="number" className="h-12 border-orange-50" placeholder="e.g. 15" value={formData.experienceYears} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Languages Known</Label>
                      <Input name="languages" className="h-12 border-orange-50" placeholder="Hindi, Sanskrit, English..." value={formData.languages} onChange={handleChange} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Core Specializations</Label>
                    <Textarea name="specializations" className="min-h-[100px] border-orange-50" placeholder="e.g. Rudrabhishek, Mahamrityunjay Jap, Vivah Sanskar..." value={formData.specializations} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Current Base Location</Label>
                    <div className="relative">
                       <MapPin className="absolute left-3 top-4 h-4 w-4 text-gray-300" />
                       <Textarea name="address" className="pl-10 min-h-[80px] border-orange-50" placeholder="Full address/Temple associated with" value={formData.address} onChange={handleChange} />
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                   <div className="bg-orange-50/50 border border-orange-100 p-6 rounded-2xl flex items-start gap-4">
                      <div className="p-3 bg-white rounded-xl shadow-sm border border-orange-200">
                        <Banknote className="h-6 w-6 text-orange-600" />
                      </div>
                      <div>
                         <h4 className="font-bold text-slate-900">Settlement Account</h4>
                         <p className="text-sm text-slate-500">Earnings from your services will be directly remitted here via automated clearing.</p>
                      </div>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Acc. Holder Name</Label>
                        <Input name="bankDetails.accountName" className="h-12 border-orange-50" placeholder="As per passbook" value={formData.bankDetails.accountName} onChange={handleChange} />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Bank Name</Label>
                        <Input name="bankDetails.bankName" className="h-12 border-orange-50" placeholder="e.g. SBI, HDFC" value={formData.bankDetails.bankName} onChange={handleChange} />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Account Number</Label>
                        <Input name="bankDetails.accountNumber" className="h-12 border-orange-50 font-mono tracking-widest" placeholder="•••• •••• ••••" value={formData.bankDetails.accountNumber} onChange={handleChange} />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">IFSC Code</Label>
                        <Input name="bankDetails.ifscCode" className="h-12 border-orange-50 font-mono" placeholder="SBIN0001234" value={formData.bankDetails.ifscCode} onChange={handleChange} />
                      </div>
                   </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                  <div className="h-[300px] overflow-y-auto border border-orange-100 rounded-2xl p-6 bg-slate-50/50 text-xs">
                     <AgreementText />
                  </div>
                  <div className="space-y-6">
                     <div className="flex items-start space-x-3 p-4 bg-orange-50 rounded-2xl border border-orange-100">
                        <Checkbox 
                          id="agree" 
                          checked={formData.contractAgreed} 
                          onCheckedChange={(checked) => setFormData(prev => ({ ...prev, contractAgreed: checked as boolean }))} 
                          className="mt-1"
                        />
                        <div className="grid gap-1.5 leading-none">
                          <label htmlFor="agree" className="text-sm font-bold text-slate-900 cursor-pointer">
                            Accept Platform Professional Guidelines
                          </label>
                          <p className="text-xs text-orange-600/70">I agree that all services provided through this platform follow the traditional Vedic practices and Naman Darshan code of conduct.</p>
                        </div>
                     </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4">
                        <div className="space-y-2 md:col-span-2">
                           <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Signatory Full Name (Digital Signature)</Label>
                           <Input 
                             name="signatureName" 
                             className="h-12 border-orange-50 font-serif italic text-lg" 
                             placeholder="Type your full name to sign" 
                             value={formData.signatureName} 
                             onChange={handleChange} 
                             required
                           />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Location</Label>
                           <Input 
                             name="signatureLocation" 
                             className="h-12 border-orange-50" 
                             placeholder="Current City / Village" 
                             value={formData.signatureLocation} 
                             onChange={handleChange} 
                             required
                           />
                        </div>
                        <div className="space-y-2">
                           <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">Date</Label>
                           <Input 
                             name="signatureDate" 
                             type="date"
                             className="h-12 border-orange-50" 
                             value={formData.signatureDate} 
                             onChange={handleChange} 
                             required
                           />
                        </div>
                      </div>
                  </div>
                </div>
              )}
            </CardContent>

            <CardFooter className="p-8 border-t border-orange-50 bg-white flex justify-between">
               <Button 
                  type="button" 
                  variant="ghost" 
                  onClick={handleBack} 
                  disabled={currentStep === 0}
                  className="h-12 px-8 text-slate-400 hover:text-slate-900"
               >
                 <ChevronLeft className="mr-2 h-4 w-4" /> Go Back
               </Button>
               
               {currentStep < STEPS.length - 1 ? (
                 <Button 
                    type="button" 
                    onClick={handleNext}
                    className="h-12 px-10 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow-lg shadow-orange-100"
                 >
                    Continue to {STEPS[currentStep + 1].title} <ChevronRight className="ml-2 h-4 w-4" />
                 </Button>
               ) : (
                 <Button 
                    type="submit" 
                    className="h-12 px-12 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow-xl shadow-orange-200 animate-pulse" 
                    disabled={loading || !formData.contractAgreed}
                 >
                    {loading ? "Verifying Profile..." : "Submit My Application"}
                 </Button>
               )}
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
