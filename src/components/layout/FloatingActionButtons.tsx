import { MessageCircle, Gift } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const FloatingActionButtons = () => {
    const location = useLocation();
    const whatsappUrl = "https://api.whatsapp.com/send/?phone=919311973199&text=Namaste+%EF%BF%BD++%0D%0AI+want+to+know+more+about+your+NamanDarshan+service.+Please+guide+me.&type=phone_number&app_absent=0";

    // Hide on CRM and Ops pages
    const isHidden = location.pathname.startsWith('/crm') || location.pathname.startsWith('/ops') || location.pathname.startsWith('/admin');

    if (isHidden) return null;

    // const WatermarkButton = ({ className }: { className?: string }) => (
    //     <Tooltip>
    //         <TooltipTrigger asChild>
    //             <Link to="/darshan/banke-bihari" className={className}>
    //                 <div className="h-20 w-20 md:h-24 md:w-24 rounded-full overflow-hidden shadow-2xl hover:scale-110 transition-all duration-300 cursor-pointer border-2 border-white/50 bg-white">
    //                     <img
    //                         src="https://res.cloudinary.com/dryickpre/image/upload/v1770974184/IMG_3568_nfx6vm.png"
    //                         alt="Holi Darshan"
    //                         className="w-full h-full object-cover"
    //                     />
    //                 </div>
    //             </Link>
    //         </TooltipTrigger>
    //         <TooltipContent side="left" className="bg-white text-orange-600 border-orange-200">
    //             <p className="font-semibold">Banke Bihari Darshan</p>
    //         </TooltipContent>
    //     </Tooltip>
    // );

    return (
        <>


            <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-4 items-center md:items-center">
                {/* Desktop: Banke Bihari Watermark (Top of stack) */}
                {/* <WatermarkButton className="hidden md:block" /> */}

                {/* Referral Button */}
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Link to="/referral">
                            <Button
                                size="icon"
                                className="h-14 w-14 rounded-full bg-gradient-sacred hover:shadow-glow hover:scale-110 transition-all duration-300 shadow-xl"
                            >
                                <Gift className="h-7 w-7 text-white animate-pulse" />
                            </Button>
                        </Link>
                    </TooltipTrigger>
                    <TooltipContent side="left" className="bg-white text-primary border-primary/20">
                        <p className="font-semibold">Refer & Earn ₹101</p>
                    </TooltipContent>
                </Tooltip>


                {/* WhatsApp Button + Desktop Watermark (Absolute) */}
                <div className="relative flex items-center justify-end">



                    {/* WhatsApp Button */}
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Button
                                    size="icon"
                                    className="h-14 w-14 rounded-full bg-[#25D366] hover:bg-[#128C7E] hover:shadow-xl hover:scale-110 transition-all duration-300 shadow-xl"
                                >
                                    <MessageCircle className="h-7 w-7 text-white" />
                                </Button>
                            </a>
                        </TooltipTrigger>
                        <TooltipContent side="left" className="bg-white text-[#25D366] border-[#25D366]/20">
                            <p className="font-semibold">Chat with us</p>
                        </TooltipContent>
                    </Tooltip>
                </div>

                {/* Mobile: Banke Bihari Watermark (Bottom of stack)
                <WatermarkButton className="md:hidden" /> */}


            </div>
        </>
    );
};

export default FloatingActionButtons;
