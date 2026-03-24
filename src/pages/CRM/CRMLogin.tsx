import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, ShieldAlert } from "lucide-react";

import { getApiUrl, readJsonResponse } from "@/utils/api";

const CRMLogin = () => {
    // Step 1: 1 (Credentials), 2 (Email Setup), 3 (OTP Verification)
    const [step, setStep] = useState<1 | 2 | 3>(1);
    
    // Form State
    const [userId, setUserId] = useState("");
    const [password, setPassword] = useState("");
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    
    // Auth Flow State
    const [isSetupFlow, setIsSetupFlow] = useState(false);
    const [maskedEmail, setMaskedEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    
    const navigate = useNavigate();
    const { toast } = useToast();

    const handleLoginInitial = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await fetch(getApiUrl("/api/crm/auth/login"), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId: userId.trim(),
                    password,
                }),
            });
            const data = await readJsonResponse(response);

            if (data.success) {
                if (data.emailRequired) {
                    setIsSetupFlow(true);
                    setStep(2);
                    toast({
                        title: "Security Update",
                        description: "Please setup an email address to secure your account.",
                    });
                } else if (data.otpRequired) {
                    setIsSetupFlow(false);
                    setMaskedEmail(data.email || "");
                    setStep(3);
                    toast({
                        title: "OTP Sent",
                        description: data.message || "Please check your email for the OTP.",
                    });
                } else if (data.user) {
                    // Direct login (Master Admin)
                    localStorage.setItem("crmUser", JSON.stringify(data.user));
                    toast({
                        title: "Login Successful",
                        description: `Welcome, ${data.user.agentName}!`,
                    });
                    navigate("/crm/dashboard");
                }
            } else {
                toast({
                    variant: "destructive",
                    title: "Login Failed",
                    description: data.message || "Invalid credentials",
                });
            }
        } catch (error) {
            console.error("Login error:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "An error occurred during login. Please try again.",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleSendSetupOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await fetch(getApiUrl("/api/crm/auth/send-setup-otp"), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId: userId.trim(),
                    password,
                    email: email.trim(),
                }),
            });
            const data = await readJsonResponse(response);

            if (data.success) {
                setMaskedEmail(email.trim());
                setStep(3);
                toast({
                    title: "OTP Sent",
                    description: "Please check your new email for the verification code.",
                });
            } else {
                toast({
                    variant: "destructive",
                    title: "Setup Failed",
                    description: data.message || "Could not send OTP.",
                });
            }
        } catch (error) {
            console.error("Setup error:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "An error occurred during email setup. Please try again.",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        const endpoint = isSetupFlow 
            ? "/api/crm/auth/verify-setup-otp" 
            : "/api/crm/auth/verify-login-otp";

        const payload = isSetupFlow 
            ? { userId: userId.trim(), password, email: email.trim(), otp: otp.trim() }
            : { userId: userId.trim(), password, otp: otp.trim() };

        try {
            const response = await fetch(getApiUrl(endpoint), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await readJsonResponse(response);

            if (data.success && data.user) {
                localStorage.setItem("crmUser", JSON.stringify(data.user));
                toast({
                    title: "Login Successful",
                    description: `Welcome back, ${data.user.agentName}!`,
                });
                navigate("/crm/dashboard");
            } else {
                toast({
                    variant: "destructive",
                    title: "Verification Failed",
                    description: data.message || "Invalid or expired OTP.",
                });
            }
        } catch (error) {
            console.error("OTP verification error:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "An error occurred during verification. Please try again.",
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
            <div className="w-full max-w-md px-6">
                <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 transition-all duration-300 transform">
                    {/* Logo */}
                    <div className="flex justify-center mb-6">
                        <img 
                            src="/naman.webp" 
                            alt="Namandarshan Logo" 
                            className="h-24 w-auto object-contain"
                        />
                    </div>

                    {/* Title */}
                    <h1 className="text-3xl md:text-4xl font-extrabold text-center mb-2 text-gray-900 tracking-tight uppercase">
                        Namandarshan
                    </h1>
                    <p className="text-center text-orange-600 font-semibold uppercase tracking-widest text-sm mb-10">
                        Secure CRM Portal
                    </p>

                    {/* STEP 1: INITIAL LOGIN */}
                    {step === 1 && (
                        <form onSubmit={handleLoginInitial} className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div>
                                <Input
                                    type="text"
                                    placeholder="Agent ID"
                                    value={userId}
                                    onChange={(e) => setUserId(e.target.value)}
                                    required
                                    autoComplete="off"
                                    className="h-14 px-6 text-base border-gray-200 rounded-2xl focus:border-orange-500 focus:ring-orange-500"
                                />
                            </div>

<<<<<<< HEAD
                            <div>
                                <Input
                                    type="password"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="h-14 px-6 text-base border-gray-200 rounded-2xl focus:border-orange-500 focus:ring-orange-500"
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="w-full h-14 text-white font-bold text-lg rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-lg hover:shadow-xl transition-all duration-300"
                            >
                                {isLoading ? "AUTHENTICATING..." : "CONTINUE"}
                            </Button>
                        </form>
                    )}
=======
                        <div>
                            <Input
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="h-14 px-6 text-base border-gray-200 rounded-2xl focus:border-orange-500 focus:ring-orange-500"
                            />
                        </div>
>>>>>>> staging

                    {/* STEP 2: EMAIL SETUP (For existing users without email) */}
                    {step === 2 && (
                        <form onSubmit={handleSendSetupOTP} className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                            <div className="text-center mb-6">
                                <ShieldAlert className="w-12 h-12 text-orange-500 mx-auto mb-3" />
                                <h3 className="text-lg font-bold text-gray-900">Account Security Update</h3>
                                <p className="text-sm text-gray-500 mt-2">
                                    To protect your account, we now require an email address for two-factor authentication.
                                </p>
                            </div>

                            <div>
                                <Input
                                    type="email"
                                    placeholder="Enter your professional email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    autoComplete="email"
                                    className="h-14 px-6 text-base border-gray-200 rounded-2xl focus:border-orange-500 focus:ring-orange-500"
                                />
                            </div>

                            <div className="flex gap-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setStep(1)}
                                    disabled={isLoading}
                                    className="h-14 px-6 md:px-8 rounded-2xl border-gray-200 text-gray-600"
                                >
                                    Back
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={isLoading}
                                    className="flex-1 h-14 text-white font-bold text-lg rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-lg"
                                >
                                    {isLoading ? "SENDING..." : "SEND OTP"}
                                </Button>
                            </div>
                        </form>
                    )}

                    {/* STEP 3: OTP VERIFICATION */}
                    {step === 3 && (
                        <form onSubmit={handleVerifyOTP} className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                            <div className="text-center mb-6">
                                <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-3" />
                                <h3 className="text-lg font-bold text-gray-900">Verify Your Identity</h3>
                                <p className="text-sm text-gray-500 mt-2">
                                    We've sent a 4-digit code to <br/>
                                    <span className="font-semibold text-gray-800">{maskedEmail}</span>
                                </p>
                            </div>

                            <div>
                                <Input
                                    type="text"
                                    inputMode="numeric"
                                    pattern="[0-9]*"
                                    maxLength={4}
                                    placeholder="Enter 4-digit OTP"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    required
                                    className="h-14 px-6 text-center text-2xl tracking-[0.5em] font-bold border-gray-200 rounded-2xl focus:border-orange-500 focus:ring-orange-500"
                                />
                            </div>

                            <div className="flex gap-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setStep(isSetupFlow ? 2 : 1)}
                                    disabled={isLoading}
                                    className="h-14 px-6 md:px-8 rounded-2xl border-gray-200 text-gray-600"
                                >
                                    Back
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={isLoading || otp.length < 4}
                                    className="flex-1 h-14 text-white font-bold text-lg rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-lg"
                                >
                                    {isLoading ? "VERIFYING..." : "VERIFY & LOGIN"}
                                </Button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CRMLogin;
