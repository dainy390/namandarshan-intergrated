import { useState, useRef } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Gift, ArrowRight, Heart, ShieldCheck, Flame, MapPin, Users, Check, Copy, Linkedin, Facebook, User, Mail } from "lucide-react";
import { ShareGuide } from "@/components/common/ShareGuide";
import RevealOnScroll from "@/components/ui/RevealOnScroll";
import { getApiUrl } from "@/utils/api";
import { Loader2 } from "lucide-react";

const Referral = () => {

    const [copied, setCopied] = useState(false);
    const formRef = useRef<HTMLDivElement>(null);
    const [userEmail, setUserEmail] = useState("");
    const [referrerName, setReferrerName] = useState("");
    const [generatedCode, setGeneratedCode] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const baseUrl = window.location.origin;
    const referralLink = generatedCode 
        ? `${baseUrl}?ref=${generatedCode}` 
        : baseUrl;
    const namasteChar = String.fromCharCode(0xD83D, 0xDE4F);
    const flagChar = String.fromCharCode(0xD83D, 0xDEA9);
    
    // For Clipboard (needs real characters)
    const clipboardMessage = `Namaste! ${namasteChar} I am sharing a divine opportunity with you. Join Namandarshan to experience seamless VIP Darshan and Puja services. Let's spread the light of Sanatan Dharma together. ${flagChar} Join here: ${referralLink}`;
    const shareMessage = clipboardMessage; // Alias for UI display
    
    // For WhatsApp/Facebook (percent-encoded bytes for maximum safety)
    const getSafeEncodedMessage = () => {
        const base = `Namaste! [[NAMASTE]] I am sharing a divine opportunity with you. Join Namandarshan to experience seamless VIP Darshan and Puja services. Let's spread the light of Sanatan Dharma together. [[FLAG]] Join here: ${referralLink}`;
        let encoded = encodeURIComponent(base);
        // Manually inject the UTF-8 percent-encoded bytes for the emojis
        encoded = encoded.replace("%5B%5BNAMASTE%5D%5D", "%F0%9F%99%8F");
        encoded = encoded.replace("%5B%5BFLAG%5D%5D", "%F0%9F%9A%A9");
        return encoded;
    };

    const XIcon = ({ className }: { className?: string }) => (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.932zm-1.292 19.49h2.039L6.486 3.24H4.298l13.311 17.403z" />
        </svg>
    );

    const WhatsAppIcon = ({ className }: { className?: string }) => (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
        </svg>
    );

    const shareOnWhatsApp = () => {
        const base = `Namaste! [[NAMASTE]] I am sharing a divine opportunity with you. Join Namandarshan to experience seamless VIP Darshan and Puja services. Let's spread the light of Sanatan Dharma together. [[FLAG]] Join here: ${referralLink}`;
        let encoded = encodeURIComponent(base);
        encoded = encoded.replace("%5B%5BNAMASTE%5D%5D", "%F0%9F%99%8F");
        encoded = encoded.replace("%5B%5BFLAG%5D%5D", "%F0%9F%9A%A9");
        window.open(`https://wa.me/?text=${encoded}`, "_blank");
    };

    const shareOnFacebook = () => {
        navigator.clipboard.writeText(shareMessage);
        toast.info("Message copied! You can now paste it on Facebook.");
        const link = encodeURIComponent(referralLink);
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${link}`, "_blank");
    };

    const handleGenerateCode = async () => {
        if (!referrerName.trim()) {
            toast.error("Please enter your name");
            return null;
        }

        if (!userEmail || !userEmail.includes('@')) {
            toast.error("Please enter a valid email address");
            return null;
        }

        setIsGenerating(true);
        try {
            const response = await fetch(getApiUrl("/api/referrals/generate"), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: userEmail, name: referrerName }),
            });

            const data = await response.json();
            if (data.success) {
                setGeneratedCode(data.referralCode);
                toast.success("Success! Your code has been generated.");
                return data.referralCode;
            } else {
                toast.error(data.error || "Failed to generate referral code");
                return null;
            }
        } catch (error) {
            console.error("Error generating referral code:", error);
            toast.error("An error occurred. Please try again later.");
            return null;
        } finally {
            setIsGenerating(false);
        }
    };

    const copyToClipboard = () => {
        if (!generatedCode) {
            toast.info("Please generate your referral code first.");
            formRef.current?.scrollIntoView({ behavior: 'smooth' });
            return;
        }
        const currentClipboardMessage = `Namaste! ${namasteChar} I am sharing a divine opportunity with you. Join Namandarshan to experience seamless VIP Darshan and Puja services. Let's spread the light of Sanatan Dharma together. ${flagChar} Join here: ${referralLink}`;
        navigator.clipboard.writeText(currentClipboardMessage);
        setCopied(true);
        toast.success("Full message copied to clipboard!");
        setTimeout(() => setCopied(false), 3000);
    };

    const copyLinkOnly = () => {
        if (!generatedCode) {
            toast.info("Please generate your referral code first.");
            formRef.current?.scrollIntoView({ behavior: 'smooth' });
            return;
        }
        const linkToCopy = `${referralLink}`;
        navigator.clipboard.writeText(linkToCopy);
        toast.success("Referral link copied!");
    };


    const values = [
        {
            icon: Heart,
            title: "Devotion First",
            desc: "Every referral helps someone connect more deeply with their faith through seamless divine experiences."
        },
        {
            icon: ShieldCheck,
            title: "Authenticity",
            desc: "We ensure genuine temple experiences, verified pujas, and sacred prasadam delivered with complete trust."
        },
        {
            icon: Flame,
            title: "Spreading Dharma",
            desc: "Sharing Namandarshan is a way to spread the values and traditions of Sanatan Dharma across communities."
        },
        {
            icon: MapPin,
            title: "Accessibility",
            desc: "Making it easy for everyone, especially the elderly, to access sacred sites without physical or financial hurdles."
        },
        {
            icon: Users,
            title: "Community",
            desc: "Growing the Naman Parivar together, building a community united by faith and spiritual purpose."
        }
    ];

    const rewards = [
        {
            icon: Gift,
            title: "Prasadam Seva",
            desc: "Opt to receive sacred Prasadam from a temple of your choice as a divine blessing for your referral."
        },
        {
            icon: Heart,
            title: "Chadhava Seva",
            desc: "Perform a Chadhava Seva in your name at a major temple, earning spiritual merit and blessings."
        }
    ];


    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Header />

            <main className="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
                {/* Breadcrumbs and Share */}
                <div className="container mx-auto px-4 mb-8">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-primary/10">
                        <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
                            <a href="/" className="hover:text-primary transition-colors">Home</a>
                            <span>/</span>
                            <span className="text-primary font-medium">Referral</span>
                        </nav>
                        <ShareGuide />
                    </div>
                </div>
                {/* Hero Section */}
                <div className="relative overflow-hidden bg-stone-50 py-16 md:py-24">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                    <div className="container mx-auto px-4 relative z-10 text-center">
                        <RevealOnScroll>
                            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary font-medium text-sm mb-6 border border-primary/20">
                                Becoming Part of a Divine Movement
                            </span>
                            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-primary mb-8 tracking-tight">
                                Spread Sanatan Dharma 🕉️
                            </h1>
                            <p className="text-stone-600 text-lg md:text-xl max-w-3xl mx-auto leading-relaxed mb-10">
                                Welcome to Naman Parivar. Our vision goes beyond just a platform; it is a spiritual movement. By the grace of the Almighty, we provide free Darshan to devotees, especially our respected elderly who face difficulties in completing their dream pilgrimages.
                            </p>
                            <div className="flex flex-wrap justify-center gap-4">
                                <Button 
                                    size="lg" 
                                    className="bg-gradient-to-r from-[#FF7A45] to-[#FF9D6C] hover:opacity-95 px-10 py-7 text-xl h-auto rounded-[24px] shadow-2xl shadow-orange-500/25 transition-all duration-300 hover:-translate-y-1.5 active:scale-95 group font-bold border-none text-white overflow-hidden relative" 
                                    onClick={() => formRef.current?.scrollIntoView({ behavior: 'smooth' })}
                                >
                                    <span className="relative z-10 flex items-center">
                                        Invite & Share Dharma
                                        <ArrowRight className="ml-3 w-6 h-6 transition-transform duration-300 group-hover:translate-x-3 stroke-[2.5]" />
                                    </span>
                                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                </Button>
                            </div>
                        </RevealOnScroll>
                    </div>
                </div>

                {/* Our Values Section */}
                <div className="py-20 bg-white">
                    <div className="container mx-auto px-4">
                        <RevealOnScroll className="text-center mb-16">
                            <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-4">Why Share Namandarshan?</h2>
                            <p className="text-stone-500 max-w-2xl mx-auto">By inviting your loved ones, you are helping us grow a community dedicated to faith, authenticity, and spiritual growth.</p>
                        </RevealOnScroll>
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                            {values.map((value, idx) => (
                                <RevealOnScroll key={idx} className="group p-6 rounded-2xl bg-stone-50 border-[1.5px] border-stone-100/50 hover:bg-white hover:border-[#FDBA74] hover:shadow-xl hover:shadow-orange-50/50 hover:-translate-y-2 transition-all duration-300 transform-gpu">
                                    <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center mb-6 group-hover:bg-orange-100 transition-colors duration-300">
                                        <value.icon className="w-6 h-6 text-primary group-hover:text-orange-600 transition-colors duration-300" />
                                    </div>
                                    <h3 className="font-bold text-lg text-primary mb-3 group-hover:text-orange-600 transition-colors duration-300">{value.title}</h3>
                                    <p className="text-stone-500 text-sm leading-relaxed">{value.desc}</p>
                                </RevealOnScroll>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Rewards Illustration Section */}
                <div className="py-20 bg-stone-50/50">
                    <div className="container mx-auto px-4">
                        <div className="max-w-6xl mx-auto">
                            <RevealOnScroll className="text-center mb-16">
                                <h2 className="font-display text-3xl md:text-4xl font-bold text-primary mb-4">Earn Rewards & Blessings</h2>
                                <p className="text-stone-500">Every successful referral brings both material benefits and spiritual merit.</p>
                            </RevealOnScroll>
                            <div className="flex flex-wrap justify-center gap-8 max-w-5xl mx-auto">
                                {rewards.map((reward, idx) => (
                                    <RevealOnScroll key={idx} className="flex-1 min-w-[280px] max-w-[400px] bg-white p-10 rounded-[32px] shadow-sm border-[1.5px] border-stone-100 hover:border-[#FDBA74] hover:shadow-xl hover:shadow-orange-50/50 hover:-translate-y-2 transition-all duration-300 transform-gpu text-center group">
                                        <div className="w-20 h-20 mx-auto rounded-full bg-orange-50 flex items-center justify-center mb-8 text-orange-600 group-hover:bg-orange-100 transition-colors duration-300">
                                            <reward.icon className="w-10 h-10" />
                                        </div>
                                        <h3 className="text-2xl font-bold text-primary mb-5 font-display">{reward.title}</h3>
                                        <p className="text-stone-600 leading-relaxed text-lg">{reward.desc}</p>
                                    </RevealOnScroll>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* How it Works Visual */}
                <div className="py-20 bg-primary text-white">
                    <div className="container mx-auto px-4">
                        <RevealOnScroll className="text-center mb-16">
                            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
                            <p className="text-primary-foreground/70">Connect your network to the divine in three simple steps.</p>
                        </RevealOnScroll>
                        <div className="flex flex-wrap justify-center gap-12 max-w-5xl mx-auto relative">
                            {/* Connector Line */}
                            <div className="hidden lg:block absolute top-12 left-24 right-24 h-0.5 border-t-2 border-dashed border-white/20 z-0"></div>

                            {[
                                { step: "01", title: "Share Your Link", desc: "Invite friends via WhatsApp or social media with your unique link." },
                                { step: "02", title: "Friend Joins", desc: "Your friend completes their first verified booking with Namandarshan." },
                                { step: "03", title: "Receive Blessings", desc: "You receive divine blessings and the satisfaction of helping someone's spiritual journey." }
                            ].map((item, idx) => (
                                <RevealOnScroll key={idx} className="flex flex-col items-center text-center max-w-[250px] relative z-10">
                                    <div className="w-24 h-24 rounded-full bg-white text-primary flex items-center justify-center font-display text-3xl font-bold mb-6 shadow-xl shadow-black/10">
                                        {item.step}
                                    </div>
                                    <h4 className="text-xl font-bold mb-3">{item.title}</h4>
                                    <p className="text-primary-foreground/70 text-sm leading-relaxed">{item.desc}</p>
                                </RevealOnScroll>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Referral Section (Inline) */}
                <div ref={formRef} className="py-20 bg-white">
                    <div className="container mx-auto px-4 max-w-2xl">
                        <RevealOnScroll className="bg-stone-50/50 p-8 md:p-12 rounded-[40px] shadow-xl shadow-orange-900/5 border-[1.5px] border-[#FDBA74] text-center relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[#FF7A45] to-[#FF9D6C]"></div>
                            <h2 className="font-display text-3xl font-bold text-primary mb-4">Generate Referral Code</h2>
                            <p className="text-stone-500 mb-10">Enter your details to get your unique referral code.</p>

                            {generatedCode ? (
                                <div className="space-y-6 pt-4 animate-in fade-in zoom-in duration-300">
                                    <div className="bg-primary/5 p-8 rounded-2xl border-2 border-dashed border-primary/30 text-center group cursor-pointer" onClick={() => {
                                        navigator.clipboard.writeText(generatedCode);
                                        toast.success("Referral code copied!");
                                    }}>
                                        <p className="text-xs uppercase tracking-widest text-primary/60 font-bold mb-2">Your Unique Code</p>
                                        <p className="text-4xl font-display font-bold text-primary tracking-widest">{generatedCode}</p>
                                        <div className="mt-4 flex items-center justify-center gap-2 text-primary/40 group-hover:text-primary transition-colors">
                                            <Copy className="w-4 h-4" />
                                            <span className="text-xs">Click to copy</span>
                                        </div>
                                    </div>
                                    <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 mb-2 flex items-center justify-between gap-2 overflow-hidden">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[10px] text-stone-500 uppercase font-bold mb-1">Your Referral Link</p>
                                            <p className="text-stone-800 font-medium truncate text-xs">{referralLink}</p>
                                        </div>
                                        <Button variant="ghost" size="sm" onClick={copyLinkOnly} className="shrink-0 h-8 w-8 p-0 text-primary">
                                            <Copy className="w-4 h-4" />
                                        </Button>
                                    </div>
                                    
                                    <div className="space-y-4">
                                        <p className="text-center text-sm text-stone-600 italic">"Spread the light of Dharma by sharing your link."</p>
                                        
                                        <Button onClick={shareOnWhatsApp} className="w-full bg-[#25D366] hover:bg-[#128C7E] h-12 rounded-xl text-white flex items-center justify-center gap-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                                            <WhatsAppIcon className="w-5 h-5" />
                                            WhatsApp
                                        </Button>

                                        <Button variant="outline" onClick={copyToClipboard} className="w-full h-12 border-primary/20 text-primary hover:bg-primary/5 rounded-xl flex items-center justify-center gap-2">
                                            <Copy className="w-4 h-4" />
                                            {copied ? "Copied!" : "Copy Full Message"}
                                        </Button>

                                        <Button variant="ghost" onClick={() => {
                                            setGeneratedCode("");
                                            setUserEmail("");
                                            setReferrerName("");
                                        }} className="w-full text-stone-400">Reset Form</Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-5 pt-4 text-left">
                                    <div className="relative group/field">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 group-focus-within/field:text-[#FF7A45] transition-colors duration-300 z-10">
                                            <User className="w-5 h-5" />
                                        </div>
                                        <Input 
                                            id="user-name" 
                                            placeholder=" " 
                                            value={referrerName}
                                            onChange={(e) => setReferrerName(e.target.value)}
                                            className="peer h-16 pl-12 pr-4 pt-6 pb-2 border-stone-200 rounded-2xl transition-all duration-300 focus-visible:ring-[#FF7A45]/20 focus-visible:border-[#FF7A45] bg-stone-50/30 text-stone-800 font-medium shadow-sm hover:border-stone-300"
                                        />
                                        <Label 
                                            htmlFor="user-name" 
                                            className="absolute left-12 top-5 text-stone-400 transition-all duration-300 pointer-events-none text-base peer-focus:top-2 peer-focus:text-xs peer-focus:text-[#FF7A45] peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-xs"
                                        >
                                            Your Full Name
                                        </Label>
                                    </div>

                                    <div className="relative group/field">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 group-focus-within/field:text-[#FF7A45] transition-colors duration-300 z-10">
                                            <Mail className="w-5 h-5" />
                                        </div>
                                        <Input 
                                            id="user-email" 
                                            type="email"
                                            placeholder=" " 
                                            value={userEmail}
                                            onChange={(e) => setUserEmail(e.target.value)}
                                            required
                                            className="peer h-16 pl-12 pr-4 pt-6 pb-2 border-stone-200 rounded-2xl transition-all duration-300 focus-visible:ring-[#FF7A45]/20 focus-visible:border-[#FF7A45] bg-stone-50/30 text-stone-800 font-medium shadow-sm hover:border-stone-300"
                                        />
                                        <Label 
                                            htmlFor="user-email" 
                                            className="absolute left-12 top-5 text-stone-400 transition-all duration-300 pointer-events-none text-base peer-focus:top-2 peer-focus:text-xs peer-focus:text-[#FF7A45] peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-xs"
                                        >
                                            Email Address *
                                        </Label>
                                    </div>
                                    <Button 
                                        onClick={handleGenerateCode} 
                                        disabled={isGenerating || !userEmail}
                                        className="w-full bg-gradient-to-r from-[#FF7A45] to-[#FF9D6C] hover:opacity-90 hover:shadow-lg hover:shadow-orange-500/20 h-14 text-lg rounded-xl transition-all duration-300 text-white font-bold mt-4"
                                    >
                                        {isGenerating ? (
                                            <>
                                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                                Generating...
                                            </>
                                        ) : (
                                            "Generate My Code"
                                        )}
                                    </Button>
                                </div>
                            )}
                        </RevealOnScroll>
                    </div>
                </div>

                {/* Share Section (New) */}
                <div className="py-20 bg-stone-50">
                    <div className="container mx-auto px-4 max-w-4xl">
                        <RevealOnScroll className="bg-white p-8 md:p-12 rounded-[40px] shadow-2xl shadow-primary/5 border-[2px] border-[#FF7A45] text-center">
                            <h2 className="font-display text-3xl font-bold text-primary mb-6">Invite Your Parivar</h2>
                            <p className="text-stone-600 mb-10 text-lg italic">"Dharma shared is Dharma multiplied."</p>

                            <div className="bg-stone-50 p-6 rounded-2xl mb-10 text-left border-[2px] border-stone-200 shadow-sm group relative overflow-hidden">
                                <p className="text-stone-600 leading-relaxed text-sm md:text-base">
                                    {shareMessage}
                                </p>
                                <button
                                    onClick={copyToClipboard}
                                    className="absolute top-4 right-4 p-2 bg-white rounded-lg shadow-sm hover:scale-110 active:scale-95 transition-all"
                                    title="Copy Message"
                                >
                                    {copied ? <Check className="w-5 h-5 text-green-600" /> : <Copy className="w-5 h-5 text-primary" />}
                                </button>
                            </div>

                            <div className="flex flex-wrap justify-center gap-4">
                                <div className="flex gap-4 flex-wrap justify-center">
                                    <Button variant="outline" size="icon" className="w-16 h-16 rounded-2xl border-primary/10 hover:border-[#25D366] hover:bg-[#25D366] group transition-all duration-300 hover:-translate-y-1 hover:shadow-lg" onClick={shareOnWhatsApp}>
                                        <WhatsAppIcon className="w-7 h-7 text-[#25D366] group-hover:text-white transition-colors duration-300" />
                                    </Button>
                                    <Button variant="outline" size="icon" className="w-16 h-16 rounded-2xl border-primary/10 hover:border-[#1877F2] hover:bg-[#1877F2] group transition-all duration-300 hover:-translate-y-1 hover:shadow-lg" onClick={shareOnFacebook}>
                                        <Facebook className="w-7 h-7 text-[#1877F2] group-hover:text-white transition-colors duration-300" />
                                    </Button>
                                    <Button variant="outline" size="icon" className="w-16 h-16 rounded-2xl border-primary/10 hover:border-black hover:bg-black group transition-all duration-300 hover:-translate-y-1 hover:shadow-lg" onClick={() => {
                                        const referralLinkWithCode = `${referralLink}`;
                                        const base = `Namaste! [[NAMASTE]] I am sharing a divine opportunity with you. Join Namandarshan to experience seamless VIP Darshan and Puja services. Let's spread the light of Sanatan Dharma together. [[FLAG]] Join here: ${referralLinkWithCode}`;
                                        let encoded = encodeURIComponent(base);
                                        encoded = encoded.replace("%5B%5BNAMASTE%5D%5D", "%F0%9F%99%8F");
                                        encoded = encoded.replace("%5B%5BFLAG%5D%5D", "%F0%9F%9A%A9");
                                        window.open(`https://twitter.com/intent/tweet?text=${encoded}`, '_blank');
                                    }}>
                                        <XIcon className="w-7 h-7 text-black group-hover:text-white transition-colors duration-300" />
                                    </Button>
                                    <Button variant="outline" size="icon" className="w-16 h-16 rounded-2xl border-primary/10 hover:border-[#0A66C2] hover:bg-[#0A66C2] group transition-all duration-300 hover:-translate-y-1 hover:shadow-lg" onClick={() => {
                                        const shareUrl = encodeURIComponent(`${referralLink}`);
                                        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`, '_blank');
                                    }}>
                                        <Linkedin className="w-7 h-7 text-[#0A66C2] group-hover:text-white transition-colors duration-300" />
                                    </Button>
                                </div>
                            </div>
                        </RevealOnScroll>
                    </div>
                </div>

            </main>

            <Footer />
        </div>
    );
};

export default Referral;
