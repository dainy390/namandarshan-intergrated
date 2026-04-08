import React, { useEffect, useState, useCallback, useRef } from "react";
import { useSocket } from "@/context/SocketContext";
import { X, CheckCircle2, BellRing, Navigation, Clock, User, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { getApiUrl, readJsonResponse } from "@/utils/api";
import { useLocation } from "react-router-dom";
import { getCRMHeaders, getCRMUser, getCRMUserId } from "@/utils/crm";

interface NewLeadData {
    id: string;
    name: string;
    service: string;
    location: string;
    timestamp: string;
    type: string;
    recordType?: "booking" | "order" | "lead";
}

export const LeadAlertPopup = () => {
    const { socket, isConnected } = useSocket();
    const queryClient = useQueryClient();
    const location = useLocation();
    
    // Check if CRM user is logged in
    const crmUser = getCRMUser();
    const currentUserId = getCRMUserId(crmUser);
    
    // Only render for CRM agents/admins when they are in the CRM or Ops section
    const isCRMRoute = location.pathname.startsWith('/crm') || location.pathname.startsWith('/ops');
    
    if (!crmUser || !isCRMRoute) return null;

    const [activeLead, setActiveLead] = useState<NewLeadData | null>(null);
    const [timeLeft, setTimeLeft] = useState(30);
    const [isAccepting, setIsAccepting] = useState(false);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // Modern futuristic 5-ping sound
    const playSound = useCallback(() => {
        try {
            const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
            if (ctx.state === "suspended") {
                ctx.resume();
            }

            for (let i = 0; i < 5; i++) {
                const osc = ctx.createOscillator();
                const gainNode = ctx.createGain();

                // Mix of sine and triangle for a more modern tech sound
                osc.type = i % 2 === 0 ? "sine" : "triangle";
                osc.frequency.setValueAtTime(880 + (i * 110), ctx.currentTime + i); // Ascending pitch

                gainNode.gain.setValueAtTime(0, ctx.currentTime + i);
                gainNode.gain.linearRampToValueAtTime(0.15, ctx.currentTime + i + 0.1);
                gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i + 0.8);

                osc.connect(gainNode);
                gainNode.connect(ctx.destination);

                osc.start(ctx.currentTime + i);
                osc.stop(ctx.currentTime + i + 0.9);
            }
        } catch (e) {
            console.log("Audio play blocked strictly:", e);
        }
    }, []);

    useEffect(() => {
        if (!socket || !isConnected) {
            console.log("[LeadAlertPopup] Socket not ready yet...", { socket: !!socket, isConnected });
            return;
        }

        console.log("[LeadAlertPopup] Socket ready. Initializing listeners and joining crm room...");
        
        // Ensure we are in the crm room to receive targeted lead broadcasts
        socket.emit("join_crm");

        const handleNewLead = (data: NewLeadData) => {
            console.log("[LeadAlertPopup] >>> NEW LEAD EVENT RECEIVED:", data);
            setActiveLead(data);
            setTimeLeft(30);
            setIsAccepting(false);

            // Interaction to try playing sound immediately
            setTimeout(() => playSound(), 100);

            toast.info(`New ${data.service} Lead!`, {
                description: `Devotee: ${data.name} just booked.`,
                icon: <BellRing className="w-5 h-5 text-orange-500" />
            });

            // Trigger global refresh for CRM pages
            window.dispatchEvent(new CustomEvent("crm_refresh_leads"));
        };

        const handleLeadAccepted = (data: { leadId: string; agentName: string; agentId?: string }) => {
            console.log("[LeadAlertPopup] Lead accepted by:", data.agentName);
            // Use locally captured info to check if we should dismiss
            setActiveLead(prev => {
                if (prev && prev.id === data.leadId) {
                    if (currentUserId && currentUserId !== (data.agentId || data.agentName)) {
                        toast.success(`Lead claimed by ${data.agentId || data.agentName}`);
                    }
                    return null;
                }
                return prev;
            });
            queryClient.invalidateQueries();
        };

        socket.on("new_lead", handleNewLead);
        socket.on("lead_accepted", handleLeadAccepted);
        
        socket.on("connect", () => {
             console.log("[LeadAlertPopup] Socket re-connected, re-joining crm...");
             socket.emit("join_crm");
        });

        return () => {
            console.log("[LeadAlertPopup] Cleaning up socket listeners...");
            socket.off("new_lead", handleNewLead);
            socket.off("lead_accepted", handleLeadAccepted);
        };
    }, [socket, isConnected]); 

    // Separate Debug Event Listener for Verification (works even if socket is down)
    useEffect(() => {
        const handleDebugLead = (e: any) => {
            console.log("[LeadAlertPopup] DEBUG TRIGGERED via window event:", e.detail);
            setActiveLead(e.detail);
            setTimeLeft(30);
            setIsAccepting(false);
            setTimeout(() => playSound(), 100);

            toast.info(`New ${e.detail.service} Lead!`, {
                description: `Devotee: ${e.detail.name} just booked.`,
                icon: <BellRing className="w-5 h-5 text-orange-500" />
            });
        };

        window.addEventListener('debug_new_lead', handleDebugLead);
        return () => window.removeEventListener('debug_new_lead', handleDebugLead);
    }, [playSound]);
 // Removed activeLead, currentUserId, etc. to keep listeners stable

    // Timer Logic
    useEffect(() => {
        if (!activeLead) {
            if (timerRef.current) clearInterval(timerRef.current);
            return;
        }

        if (timeLeft <= 0) {
            setActiveLead(null);
            return;
        }

        timerRef.current = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [activeLead, timeLeft]);

    const handleAccept = async (e: React.MouseEvent) => {
        e.preventDefault();

        // Use the exact CRM auth user mapping that TakeLeadCell uses
        const userId = getCRMUserId(crmUser);
        const agentName = crmUser?.agentName || userId;

        if (!socket || !activeLead || !userId || isAccepting) return;

        setIsAccepting(true);
        console.log("Saving lead assignment to DB for", activeLead.id);

        try {
            const claimEndpoint = activeLead.recordType === "order"
                ? `/api/orders/${activeLead.id}`
                : activeLead.recordType === "lead"
                    ? `/api/crm/leads/${activeLead.id}`
                    : `/api/crm/bookings/${activeLead.id}`;

            // Persist the assignment in the actual database
            const response = await fetch(getApiUrl(claimEndpoint), {
                method: "PUT",
                headers: getCRMHeaders(crmUser, true),
                body: JSON.stringify({
                    assignedTo: userId,
                    performanceOwnerUserId: userId,
                    performanceOwnerName: crmUser?.agentName || userId,
                }),
            });

            const data = await readJsonResponse(response);

            if (data.success) {
                // Now broadcast to everyone else that we took it
                socket.emit("accept_lead", {
                    leadId: activeLead.id,
                    agentName,
                    agentId: userId,
                });

                toast.success("Successfully claimed lead!");
                setActiveLead(null);
                
                // Trigger global refresh to update table status
                window.dispatchEvent(new CustomEvent("crm_refresh_leads"));
            } else {
                toast.error(data.message || "Failed to assign lead in DB.");
            }
        } catch (error) {
            console.error("Popup Take Lead Error:", error);
            toast.error("Network error while claiming lead.");
        } finally {
            setIsAccepting(false);
        }
    };

    return (
        <AnimatePresence>
            {activeLead && (
                <>
                    {/* Subtle Radar Ripple behind the card */}
                    <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[9998] pointer-events-none">
                        <div className="w-[900px] h-[900px] rounded-full border border-saffron/20 animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite]" />
                    </div>
                    <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[9998] pointer-events-none">
                        <div className="w-[1100px] h-[1100px] rounded-full border border-gold/20 animate-[ping_4s_cubic-bezier(0,0,0.2,1)_infinite_1s]" />
                    </div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, y: "-50%", x: "-50%" }}
                        animate={{ opacity: 1, scale: 1, y: "-50%", x: "-50%" }}
                        exit={{ opacity: 0, scale: 0.9, y: "-40%", x: "-50%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="pointer-events-auto fixed top-1/2 left-1/2 z-[9999] w-[800px] max-w-[95vw] group"
                    >
                        {/* Dynamic Glowing Border Container */}
                        <div className="absolute -inset-1 bg-gradient-to-r from-saffron via-gold to-vermillion rounded-[2rem] blur-md opacity-70 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-gradient-xy" />

                        {/* Glassmorphic Main Card */}
                        <div className="relative bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-[1.8rem] shadow-2xl overflow-hidden border border-saffron/20">

                            {/* Header Gradient Strip */}
                            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-saffron via-gold to-vermillion" />

                            <div className="p-10">
                                {/* Header */}
                                <div className="flex justify-between items-center mb-10 relative">
                                    <div className="flex items-center gap-5">
                                        <div className="relative">
                                            <div className="absolute inset-0 bg-saffron rounded-full blur-md animate-pulse opacity-50" />
                                            <div className="relative bg-gradient-to-br from-saffron to-vermillion p-4 rounded-full text-white shadow-lg">
                                                <Sparkles className="w-8 h-8" />
                                            </div>
                                        </div>
                                        <div>
                                            <h3 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-saffron to-temple-brown dark:from-saffron-light dark:to-gold">
                                                INCOMING LEAD
                                            </h3>
                                            <p className="text-gray-600 dark:text-gray-300 font-medium text-lg mt-1">
                                                Exclusive Online Booking
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setActiveLead(null)}
                                        className="text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-3 rounded-full transition-all"
                                    >
                                        <X className="w-8 h-8" />
                                    </button>
                                </div>

                                {/* Body Information Grid */}
                                <div className="grid grid-cols-2 gap-6 mb-10">
                                    <div className="bg-gray-50/80 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl p-6 hover:shadow-md transition-all">
                                        <div className="flex items-center gap-3 text-gray-400 dark:text-gray-500 mb-2">
                                            <User className="w-5 h-5" />
                                            <span className="text-sm font-bold uppercase tracking-wider">Devotee Name</span>
                                        </div>
                                        <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 truncate">
                                            {activeLead.name}
                                        </p>
                                    </div>
                                    <div className="bg-orange-50/80 dark:bg-white/5 border border-orange-100 dark:border-white/10 rounded-2xl p-6 hover:shadow-md transition-all">
                                        <div className="flex items-center gap-3 text-temple-brown/70 dark:text-gray-400 mb-2">
                                            <Navigation className="w-5 h-5" />
                                            <span className="text-sm font-bold uppercase tracking-wider">Requested Service</span>
                                        </div>
                                        <p className="text-xl font-bold text-temple-brown dark:text-gold">
                                            {activeLead.service}
                                        </p>
                                    </div>
                                    <div className="bg-orange-50/80 dark:bg-white/5 border border-orange-100 dark:border-white/10 rounded-2xl p-6 col-span-2 hover:shadow-md transition-all">
                                        <div className="flex items-center gap-3 text-gray-400 dark:text-gray-500 mb-2">
                                            <Clock className="w-5 h-5" />
                                            <span className="text-sm font-bold uppercase tracking-wider">Location / Details</span>
                                        </div>
                                        <p className="text-xl font-medium text-gray-800 dark:text-gray-200">
                                            {activeLead.location}
                                        </p>
                                    </div>
                                </div>

                                {/* Action Area */}
                                <div className="relative mt-8">
                                    {/* Expiration Timer Bar attached right above button */}
                                    <div className="absolute -top-6 left-0 right-0 flex justify-between items-center px-2 mb-2">
                                        <span className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
                                            Expiring In
                                        </span>
                                        <span className={`text-lg font-black ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : 'text-saffron dark:text-gold'}`}>
                                            0:{timeLeft.toString().padStart(2, '0')}
                                        </span>
                                    </div>

                                    <div className="h-3 w-full bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden mb-6 shadow-inner">
                                        <motion.div
                                            initial={{ width: "100%" }}
                                            animate={{ width: `${(timeLeft / 30) * 100}%` }}
                                            transition={{ duration: 1, ease: "linear" }}
                                            className={`h-full rounded-full ${timeLeft <= 5 ? 'bg-red-500' : 'bg-gradient-to-r from-saffron to-gold'}`}
                                        />
                                    </div>

                                    {/* Huge Accept Button replacing shadcn generic button entirely */}
                                    <button
                                        onClick={handleAccept}
                                        disabled={isAccepting}
                                        className="group relative w-full flex items-center justify-center gap-4 bg-gradient-to-r from-saffron to-vermillion hover:from-saffron-light hover:to-saffron-dark text-white rounded-2xl py-8 text-3xl font-black tracking-wide shadow-xl transform transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 overflow-hidden border border-white/20"
                                    >
                                        <div className="absolute inset-0 w-full h-full bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                                        <CheckCircle2 className="w-10 h-10 group-hover:scale-110 transition-transform" />
                                        <span className="relative z-10">
                                            {isAccepting ? "ASSIGNING..." : "CLAIM LEAD NOW"}
                                        </span>
                                    </button>
                                </div>

                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
