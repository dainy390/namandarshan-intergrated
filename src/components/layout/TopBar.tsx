import { useState, useEffect } from "react";
import { Phone, Mail, Linkedin, Instagram, Facebook, Youtube, ChevronDown } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const languages = [
    { name: "English", code: "en" },
    { name: "Hindi", code: "hi" },
    { name: "Marathi", code: "mr" },
    { name: "Gujarati", code: "gu" },
    { name: "Tamil", code: "ta" },
    { name: "Telugu", code: "te" },
    { name: "Kannada", code: "kn" },
    { name: "Bengali", code: "bn" }
];

const TopBar = () => {
    const [language, setLanguage] = useState("English");

    // Initialize language from cookie if available
    useEffect(() => {
        const getCookie = (name: string) => {
            const value = `; ${document.cookie}`;
            const parts = value.split(`; ${name}=`);
            if (parts.length === 2) return parts.pop()?.split(";").shift();
        };

        const googTrans = getCookie('googtrans');
        if (googTrans) {
            // Cookie format is usually /source/target, e.g., /en/hi or /auto/hi
            const langCode = googTrans.split('/').pop();
            const langName = languages.find(l => l.code === langCode)?.name;
            if (langName) {
                setLanguage(langName);
            }
        }
    }, []);

    const changeLanguage = (langName: string, langCode: string) => {
        setLanguage(langName);

        // Set Google Translate Cookie
        // The format is /source/target or /auto/target
        // We set it for root path and potentially domain if needed
        document.cookie = `googtrans=/en/${langCode}; path=/;`;
        document.cookie = `googtrans=/en/${langCode}; path=/; domain=${window.location.hostname}`;

        // Also set the legacy cookie just in case
        document.cookie = `googtrans=/auto/${langCode}; path=/;`;
        document.cookie = `googtrans=/auto/${langCode}; path=/; domain=${window.location.hostname}`;

        // Try standard trigger first
        const combo = document.querySelector(".goog-te-combo") as HTMLSelectElement;
        if (combo) {
            combo.value = langCode;
            combo.dispatchEvent(new Event("change", { bubbles: true }));
        } else {
            // If combo not found or to ensure full persistence, we reload
            // This is the most reliable way to force the translation
            setTimeout(() => {
                window.location.reload();
            }, 500);
        }
    };

    return (
        <div className="bg-primary text-primary-foreground py-1 border-b border-primary-foreground/10">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row justify-between items-center gap-2 text-xs md:text-sm font-medium">

                    {/* Contact Info */}
                    <div className="flex items-center gap-4 md:gap-6">
                        <a href="tel:+919311973199" className="flex items-center gap-2 hover:text-white/80 transition-colors">
                            <Phone className="w-3 h-3 md:w-4 md:h-4" />
                            <span>+91 93119 73199</span>
                        </a>
                        <a href="mailto:sales@namandarshan.com" className="flex items-center gap-2 hover:text-white/80 transition-colors">
                            <Mail className="w-3 h-3 md:w-4 md:h-4" />
                            <span>sales@namandarshan.com</span>
                        </a>
                    </div>

                    {/* Social Media Links */}
                    <div className="flex items-center gap-4">
                        <DropdownMenu>
                            <DropdownMenuTrigger className="flex items-center gap-1 hover:text-white/80 transition-colors focus:outline-none">
                                <span>{language}</span>
                                <ChevronDown className="w-3 h-3 md:w-4 md:h-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                {languages.map((lang) => (
                                    <DropdownMenuItem key={lang.code} onClick={() => changeLanguage(lang.name, lang.code)}>
                                        {lang.name}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <div className="w-[1px] h-4 bg-primary-foreground/20 mx-1"></div>
                        <a
                            href="https://www.linkedin.com/company/naman-darshan/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-white/80 transition-colors"
                            aria-label="LinkedIn"
                        >
                            <Linkedin className="w-3 h-3 md:w-4 md:h-4" />
                        </a>
                        <a
                            href="https://www.instagram.com/namandarshanofficial/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-white/80 transition-colors"
                            aria-label="Instagram"
                        >
                            <Instagram className="w-3 h-3 md:w-4 md:h-4" />
                        </a>
                        <a
                            href="https://www.facebook.com/people/Naman-Darshan/61562897897801/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-white/80 transition-colors"
                            aria-label="Facebook"
                        >
                            <Facebook className="w-3 h-3 md:w-4 md:h-4" />
                        </a>
                        <a
                            href="https://www.youtube.com/@Naman.Darshan?themeRefresh=1"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-white/80 transition-colors"
                            aria-label="YouTube"
                        >
                            <Youtube className="w-3 h-3 md:w-4 md:h-4" />
                        </a>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default TopBar;
