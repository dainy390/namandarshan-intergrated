import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  ShieldCheck, 
  CreditCard, 
  LayoutDashboard, 
  ArrowRight, 
  CheckCircle2, 
  Users, 
  Sparkles,
  Heart
} from "lucide-react";

export default function PanditLanding() {
  return (
    <div className="min-h-screen bg-[#FFF9F5] flex flex-col items-center selection:bg-orange-100 selection:text-orange-900">
      
      {/* Premium Navigation Header */}
      <nav className="w-full h-20 border-b border-orange-100/50 bg-white/70 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto h-full px-6 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2 group">
             <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center transition-transform group-hover:rotate-12 duration-300">
               <span className="text-white font-bold text-lg">N</span>
             </div>
             <span className="text-gray-900 font-bold tracking-tight text-lg group-hover:text-orange-600 transition-colors">Naman Darshan</span>
          </Link>
          
          <div className="flex items-center gap-6">
            <Link to="/pandit-portal/login" className="text-sm font-semibold text-gray-500 hover:text-orange-600 transition-colors hidden sm:block">
              Existing Pandit? Sign In
            </Link>
            <Link to="/pandit-portal/register">
              <Button className="bg-orange-600 hover:bg-orange-700 text-white rounded-full px-6 shadow-lg shadow-orange-100">
                Register Now
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="w-full flex flex-col items-center">
        {/* Modern Hero Section */}
        <section className="w-full py-16 md:py-28 relative overflow-hidden bg-white">
          <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-orange-50/50 to-transparent -z-1" />
          <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
             <div className="space-y-8 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-100 text-orange-600 text-xs font-bold uppercase tracking-widest animate-fade-in">
                  <Sparkles className="h-3 w-3" /> Pandit Verification Open for 2026
                </div>
                <h1 className="text-5xl md:text-7xl font-bold text-slate-900 tracking-tight leading-[1.1]">
                  Empowering <span className="text-orange-600">Devotional</span> Excellence
                </h1>
                <p className="text-lg md:text-xl text-slate-500 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  Join India's premium digital spiritual network. Reach millions of devotees and manage your sacred services with professional transparency.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 pt-4 justify-center lg:justify-start">
                   <Link to="/pandit-portal/register">
                     <Button className="h-14 px-10 text-lg bg-orange-600 hover:bg-orange-700 text-white rounded-2xl shadow-xl shadow-orange-100 group">
                       Launch My Profile <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                     </Button>
                   </Link>
                   <Link to="/pandit-portal/login">
                     <Button variant="outline" className="h-14 px-10 text-lg border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-2xl transition-all">
                       Portal Login
                     </Button>
                   </Link>
                </div>
                <div className="flex items-center justify-center lg:justify-start gap-8 pt-4">
                   <div className="flex items-center gap-2">
                     <Users className="h-5 w-5 text-orange-300" />
                     <span className="text-sm font-medium text-slate-400">5,000+ Verified Pandits</span>
                   </div>
                   <div className="flex items-center gap-2">
                     <Heart className="h-5 w-5 text-red-300" />
                     <span className="text-sm font-medium text-slate-400">1M+ Devotees Served</span>
                   </div>
                </div>
             </div>

             <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-br from-orange-200 to-orange-500 rounded-3xl blur-2xl opacity-10 animate-pulse" />
                <div className="relative bg-white p-6 rounded-3xl border border-orange-100 shadow-2xl space-y-6">
                   <div className="flex items-center gap-4 border-b border-orange-50 pb-6">
                      <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center">
                         <LayoutDashboard className="h-6 w-6 text-orange-600" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">Digital Dashboard</h4>
                        <p className="text-xs text-slate-500">Track services and earnings in real-time</p>
                      </div>
                   </div>
                   <div className="space-y-4">
                      {[
                        { icon: ShieldCheck, title: "Identity Verification", desc: "Aadhaar linked background checks", color: "text-blue-600", bg: "bg-blue-50" },
                        { icon: CreditCard, title: "Automated Payouts", desc: "T+1 direct bank settlements", color: "text-green-600", bg: "bg-green-50" },
                        { icon: CheckCircle2, title: "Standardized Flow", desc: "Step-by-step service milestones", color: "text-orange-600", bg: "bg-orange-50" }
                      ].map((item, idx) => (
                        <div key={idx} className="flex gap-4 p-3 rounded-2xl hover:bg-slate-50 transition-colors group cursor-default">
                           <div className={`w-10 h-10 ${item.bg} ${item.color} rounded-xl flex items-center justify-center transition-transform group-hover:scale-110`}>
                              <item.icon className="h-5 w-5" />
                           </div>
                           <div>
                              <p className="text-sm font-bold text-slate-900">{item.title}</p>
                              <p className="text-xs text-slate-500">{item.desc}</p>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
             </div>
          </div>
        </section>

        {/* Value Propositions */}
        <section className="w-full py-24 bg-[#FFF9F5]">
           <div className="container mx-auto px-6">
              <div className="text-center space-y-4 mb-20">
                 <h2 className="text-4xl font-bold text-slate-900">Why Partner with Naman Darshan?</h2>
                 <p className="text-slate-500 max-w-xl mx-auto">We've built a world-class platform to support your spiritual calling with modern tools.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                 <div className="p-8 bg-white rounded-3xl border border-orange-100 shadow-sm hover:shadow-xl hover:shadow-orange-100/50 transition-all group">
                    <div className="w-14 h-14 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-6 transition-transform">
                      <Users className="h-7 w-7" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Global Devotee Access</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">Reach devotees from USA, UK, Australia and across India who are looking for authentic spiritual guidance.</p>
                 </div>
                 <div className="p-8 bg-white rounded-3xl border border-orange-100 shadow-sm hover:shadow-xl hover:shadow-orange-100/50 transition-all group">
                    <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-6 transition-transform">
                      <CreditCard className="h-7 w-7" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Transparent Earnings</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">View all payouts, service fees, and account history in your secure dashboard. No hidden deductions.</p>
                 </div>
                 <div className="p-8 bg-white rounded-3xl border border-orange-100 shadow-sm hover:shadow-xl hover:shadow-orange-100/50 transition-all group">
                    <div className="w-14 h-14 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-6 transition-transform">
                      <ShieldCheck className="h-7 w-7" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Dedicated Support</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">Our Operations team is available 24/7 to help you with logistics, temple coordination, and technical support.</p>
                 </div>
              </div>
           </div>
        </section>

        {/* Final CTA */}
        <section className="w-full py-16">
           <div className="container mx-auto px-6">
              <div className="bg-slate-900 rounded-[3rem] p-12 md:p-20 text-center space-y-8 relative overflow-hidden">
                 <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_ center,_var(--tw-gradient-stops))] from-orange-500 via-transparent to-transparent pointer-events-none" />
                 <h2 className="text-4xl md:text-5xl font-bold text-white relative z-10">Start Your Professional Journey Today</h2>
                 <p className="text-slate-400 max-w-2xl mx-auto relative z-10">Verification takes less than 24 hours. Sign up and join the circle of trusted Dharma providers.</p>
                 <div className="pt-4 relative z-10">
                    <Link to="/pandit-portal/register">
                      <Button className="h-16 px-12 text-xl bg-orange-600 hover:bg-orange-700 text-white rounded-2xl shadow-2xl shadow-orange-900/40">
                        Create My Pandit Profile
                      </Button>
                    </Link>
                 </div>
                 <div className="flex justify-center gap-6 pt-8 text-xs text-slate-500 uppercase font-bold tracking-widest relative z-10">
                    <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-green-500" /> Free Signup</span>
                    <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-green-500" /> Fast Verification</span>
                    <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-green-500" /> Secure Payouts</span>
                 </div>
              </div>
           </div>
        </section>
      </main>

      <footer className="w-full py-12 border-t border-orange-100 bg-white">
        <div className="container mx-auto px-6 text-center">
           <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="text-left">
                <p className="text-sm font-bold text-slate-900">Naman Darshan Spiritual Services</p>
                <p className="text-xs text-slate-400 mt-1">Transforming spiritual services with technology and trust.</p>
              </div>
              <div className="flex gap-6 text-xs font-bold text-slate-500 uppercase tracking-widest">
                 <Link to="/" className="hover:text-orange-600">Site Home</Link>
                 <Link to="/" className="hover:text-orange-600">Privacy Policy</Link>
                 <Link to="/" className="hover:text-orange-600">Terms of Service</Link>
              </div>
           </div>
           <p className="text-[10px] text-slate-300 mt-12 uppercase tracking-[0.2em]">© 2026 Naman Darshan Pandit Network • All Rights Reserved</p>
        </div>
      </footer>
    </div>
  );
}
