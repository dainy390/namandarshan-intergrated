import { useState, useEffect } from "react";
import { useParams, Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { getApiUrl } from "@/utils/api";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Calendar, ChevronRight, Star, HandHeart, Car, Landmark, BookOpen, Users, Heart, CheckCircle2, AlarmClock, Video } from "lucide-react";
import { testimonials } from "@/data/testimonialsData";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import BookingModal from "@/components/booking/BookingModal";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import LinkifiedText from "@/components/common/LinkifiedText";
import { ShareGuide } from "@/components/common/ShareGuide";

import InternationalTemple from "../InternationalTemple";

const DarshanBookingPage = () => {
    const { slug } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const [temple, setTemple] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // URL Tracking Logic
    const formId = `booking-darshan-${slug}`;
    const [isBookingOpen, setIsBookingOpen] = useState(searchParams.get("form") === formId);

    useEffect(() => {
        setIsBookingOpen(searchParams.get("form") === formId);
    }, [searchParams, formId]);

    const handleOpen = () => {
        setSearchParams(prev => {
            const newParams = new URLSearchParams(prev);
            newParams.set("form", formId);
            return newParams;
        }, { replace: false });
    };

    const handleClose = () => {
        setSearchParams(prev => {
            const newParams = new URLSearchParams(prev);
            newParams.delete("form");
            return newParams;
        }, { replace: true });
    };

    const [activeTab, setActiveTab] = useState("About");

    const scrollToSection = (sectionId: string) => {
        setActiveTab(sectionId);
        const element = document.getElementById(sectionId);
        if (element) {
            const yOffset = -140; // Adjust for sticky header + nav
            const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    useEffect(() => {
        if (!slug) return;
        fetch(getApiUrl(`/api/darshan/${slug}`))
            .then(res => res.json())
            .then(data => {
                if (data.message || !data.name) {
                    console.error("Temple not found:", data);
                    setTemple(null);
                    setLoading(false);
                    return;
                }
                setTemple(data);
                setLoading(false);

                // Handle hash scroll after data is loaded and DOM is updated
                const hash = window.location.hash.replace('#', '');
                if (hash) {
                    setTimeout(() => {
                        scrollToSection(hash);
                    }, 100);
                }
            })
            .catch(err => {
                console.error("Failed to fetch temple:", err);
                setLoading(false);
            });
    }, [slug]);

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    if (!temple) return <div className="min-h-screen flex items-center justify-center">Temple not found</div>;

    // Check for International Temple
    const isInternational = temple.seoKeywords?.toLowerCase().includes("international") ||
        temple.category === "International"; // Check category if available in model

    if (isInternational) {
        return <InternationalTemple initialData={temple} />;
    }

    // Helper to enforce Jyotirlinga capitalization (Case-insensitive catch)
    const fixCase = (text: string) => text ? text.replace(/jyotirlinga/gi, 'Jyotirlinga') : text;

    // Dynamic Title Logic based on user request (Overrides DB seoTitle to maintain strict format)
    let pageTitle = `${temple?.name || "Temple"} VIP Darshan Booking | Priority Entry`;
    if (slug?.includes('ram-mandir')) {
        pageTitle = "Ayodhya Ram Mandir VIP Darshan Booking | Priority Entry";
    } else if (slug?.includes('somnath-jyotirlinga')) {
        pageTitle = "Somnath Temple VIP Darshan Booking | Priority Entry Jyotirlinga";
    }

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <SEO
                title={pageTitle}
                description={fixCase(temple?.seoDescription) || `${(fixCase(temple?.description) || "").substring(0, 150)}...`}
                keywords={temple?.seoKeywords || ["Darshan Booking", temple?.name || "Temple", temple?.location || "India", "Temple Darshan", "Online Booking"]}
                image={temple?.image || ""}
            />
            {temple?.structuredData && (
                <Helmet>
                    {(() => {
                        const strData = typeof temple.structuredData === 'string' ? temple.structuredData : '';
                        if (strData.includes('<script')) {
                            const regex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
                            const scripts = [];
                            let match;
                            while ((match = regex.exec(strData)) !== null) {
                                scripts.push(match[1]);
                            }
                            if (scripts.length > 0) {
                                return scripts.map((scriptContent, idx) => (
                                    <script key={idx} type="application/ld+json">
                                        {scriptContent}
                                    </script>
                                ));
                            }
                        }
                        return (
                            <script type="application/ld+json">
                                {typeof temple.structuredData === 'string'
                                    ? temple.structuredData
                                    : JSON.stringify(temple.structuredData)}
                            </script>
                        );
                    })()}
                </Helmet>
            )}
            <Header />
            <BookingModal
                isOpen={isBookingOpen}
                onClose={handleClose}
                type="darshan"
                serviceName={temple ? temple.name : ""}
            />

            {/* New Hero Section */}
            <div className="container mx-auto px-6 md:px-16 pt-32 md:pt-48 pb-8">
                {/* Breadcrumb and Share */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
                        <ChevronRight className="w-4 h-4" />
                        <Link to="/darshan" className="hover:text-primary transition-colors">Darshan</Link>
                        <ChevronRight className="w-4 h-4" />
                        <span className="text-foreground font-medium">{temple.name}</span>
                    </div>
                    <ShareGuide 
                        pageTitle={temple.name} 
                        description={fixCase(temple.seoDescription) || temple.description?.slice(0, 160)} 
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    {/* Left Column - Image */}
                    <div className="relative h-[300px] md:h-[500px] w-full rounded-3xl overflow-hidden shadow-2xl">
                        <img
                            src={temple.image}
                            alt={temple.name}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                        />
                    </div>

                    {/* Right Column - Details */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-2 text-orange-600 font-medium">
                            <MapPin className="w-5 h-5" />
                            <span>{temple.location}</span>
                        </div>

                        <div>
                            <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
                                {pageTitle}
                            </h1>
                        </div>

                        {temple.subtitle && (
                            <p className="text-xl text-orange-600 font-medium">{temple.subtitle}</p>
                        )}

                        <LinkifiedText
                            text={fixCase(temple.description)}
                            className="text-lg text-muted-foreground leading-relaxed"
                        />

                        {/* Social Proof */}
                        <div className="flex items-center gap-4 py-2">
                            <div className="flex -space-x-3">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <div key={i} className="w-10 h-10 rounded-full border-2 border-white overflow-hidden bg-gray-200">
                                        <img
                                            src={`https://i.pravatar.cc/100?img=${i + 10}`}
                                            alt="Devotee sharing their darshan experience at the temple"
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                ))}
                            </div>
                            <div className="flex items-center gap-1 text-orange-500 font-bold text-lg">
                                <Star className="w-5 h-5 fill-current" />
                                <span>4.7</span>
                                <span className="text-muted-foreground font-normal text-base ml-1">(10k+ Successful Temple Darshan)</span>
                            </div>
                        </div>

                        <p className="text-gray-600 italic">
                            Plan your darshan in advance.
                        </p>

                        <Button
                            className="w-full md:w-auto px-8 py-6 text-xl font-bold bg-orange-500 hover:bg-orange-600 shadow-lg hover:shadow-xl transition-all rounded-xl h-auto whitespace-normal break-words"
                            onClick={handleOpen}
                        >
                            {temple.ctaText || "Book Now"}
                        </Button>
                    </div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="sticky top-0 z-10 bg-white border-b shadow-sm">
                <div className="container mx-auto px-6 md:px-16">
                    <div className="flex items-center justify-center gap-8 overflow-x-auto py-4">
                        {["About", "Timings", "What We Provide", "Why Us", "Reviews", "Info & FAQs"].map((tab) => (
                            <button
                                key={tab}
                                className={`text-sm md:text-base font-bold whitespace-nowrap pb-1 border-b-2 transition-all ${activeTab === tab
                                    ? "text-orange-500 border-orange-500"
                                    : "text-gray-600 border-transparent hover:text-orange-500"
                                    }`}
                                onClick={() => scrollToSection(tab)}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Content Sections */}
            <main className="flex-grow container mx-auto px-6 md:px-16 py-8 md:py-16 space-y-12 md:space-y-24">

                {/* About Section */}
                <section id="About" className="scroll-mt-32">
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-6 flex items-center gap-3">
                        <span className="text-3xl">🕉</span>
                        About {temple.name} Darshan
                    </h2>
                    <div className="space-y-6 text-lg text-gray-700 leading-relaxed">
                        {/* <p className="whitespace-pre-line">{temple.description}</p> */}
                        {temple.historyArchitectureDesc && (
                            <LinkifiedText text={temple.historyArchitectureDesc} className="whitespace-pre-line" />
                        )}

                    </div>
                </section>


                {/* Trust Points Section (New) */}
                {temple.trustPoints && temple.trustPoints.length > 0 && (
                    <section className="mt-8 px-4 py-6 bg-orange-50/50 rounded-2xl border border-orange-100">
                        <ul className="space-y-3">
                            {temple.trustPoints.map((point: string, idx: number) => {
                                const isBookCta = point.toLowerCase().includes("book");
                                let icon = <CheckCircle2 className="w-5 h-5 text-gray-700" />;
                                let className = "text-gray-700 font-medium flex items-start gap-3 text-lg";

                                if (point.toLowerCase().includes("trusted")) {
                                    icon = <Star className="w-6 h-6 text-yellow-500 fill-yellow-500" />;
                                    className = "text-gray-800 font-bold flex items-start gap-3 text-xl";
                                } else if (isBookCta) {
                                    icon = <span className="text-2xl">👉</span>;
                                    className = "text-orange-600 font-bold flex items-center gap-3 text-xl mt-2 cursor-pointer hover:bg-orange-100 p-2 rounded-lg transition-colors -ml-2";
                                } else {
                                    icon = <span className="text-xl font-bold text-gray-700">✓</span>;
                                }

                                return (
                                    <li
                                        key={idx}
                                        className={className}
                                        onClick={isBookCta ? handleOpen : undefined}
                                    >
                                        <span className="mt-1 flex-shrink-0">{icon}</span>
                                        <span>{point}</span>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                )}

                {/* Significance Section (New) */}
                {temple.significance && (temple.significance.title || temple.significance.description || (temple.significance.points && temple.significance.points.length > 0)) && (
                    <section>
                        <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-6 flex items-center gap-3">
                            <span className="text-3xl">✨</span>
                            {temple.significance.title || `Significance of ${temple.name}`}
                        </h2>
                        <div className="space-y-4 text-lg text-gray-700 leading-relaxed">
                            {temple.significance.description && <LinkifiedText text={temple.significance.description} />}
                            {temple.significance.points && temple.significance.points.length > 0 && (
                                <ul className="list-disc pl-6 space-y-2">
                                    {temple.significance.points.map((point: string, idx: number) => (
                                        <li key={idx}><LinkifiedText text={point} /></li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </section>
                )}


                {/* Timings Section */}
                <section id="Timings" className="scroll-mt-32">
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-2">
                        <Clock className="w-8 h-8" />
                        {temple.scheduleSectionTitle || "Darshan & Seva Timings"}
                    </h2>

                    {temple.scheduleDescription && (
                        <LinkifiedText text={temple.scheduleDescription} className="text-lg text-gray-700 mb-8 max-w-4xl leading-relaxed" />
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        {/* Left Column - Schedule */}
                        <div>
                            {/* Default Schedule - Only show if no seasonal schedule exists */}
                            {(!temple.scheduleSummer?.length && !temple.scheduleWinter?.length) && (
                                <>
                                    <h3 className="font-bold text-xl text-gray-800 mb-6">{temple.name} Darshan Timing</h3>
                                    <div className="space-y-4 text-gray-700">
                                        {temple.schedule && temple.schedule.length > 0 ? (
                                            temple.schedule.map((slot: any, index: number) => (
                                                <div key={index} className="flex justify-between py-2 border-b border-dashed border-gray-200">
                                                    <span className="font-medium">{slot.label ? `${slot.label}:` : ""}</span>
                                                    <span>{slot.time}</span>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-gray-500 italic py-4">
                                                Timings will be updated soon.
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}

                            {/* Summer Schedule */}
                            {temple.scheduleSummer && temple.scheduleSummer.length > 0 && (
                                <div className="mt-6 border-t pt-4">
                                    <h4 className="font-semibold text-gray-800 mb-3 text-lg">Summer Schedule</h4>
                                    <div className="space-y-4 text-gray-700">
                                        {temple.scheduleSummer.map((slot: any, index: number) => (
                                            <div key={index} className="flex justify-between py-2 border-b border-dashed border-gray-200">
                                                <span className="font-medium">{slot.label}:</span>
                                                <span>{slot.time}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Winter Schedule */}
                            {temple.scheduleWinter && temple.scheduleWinter.length > 0 && (
                                <div className="mt-6 border-t pt-4">
                                    <h4 className="font-semibold text-gray-800 mb-3 text-lg">Winter Schedule</h4>
                                    <div className="space-y-4 text-gray-700">
                                        {temple.scheduleWinter.map((slot: any, index: number) => (
                                            <div key={index} className="flex justify-between py-2 border-b border-dashed border-gray-200">
                                                <span className="font-medium">{slot.label}:</span>
                                                <span>{slot.time}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}


                            {temple.scheduleNote && (
                                <div className="flex items-start gap-2 mt-6 text-gray-700 text-lg italic">
                                    <AlarmClock className="w-6 h-6 text-red-500 mt-1 flex-shrink-0" />
                                    <p>{temple.scheduleNote}</p>
                                </div>
                            )}
                        </div>

                        {/* Right Column - Map/Image */}
                        <div className="flex flex-col items-center">
                            <div className="w-full aspect-video bg-amber-50/50 rounded-xl overflow-hidden flex items-center justify-center relative p-2">
                                <img
                                    src={temple.mapImage || "https://t4.ftcdn.net/jpg/04/14/66/60/360_F_414666045_L7y5u0b1h1d3b0b1h1d3b0b1h1d3b0b1.jpg"} // Use dynamic or placeholder
                                    alt={`${temple.name} Map Image`}
                                    className="w-auto h-auto max-w-full max-h-full object-contain rounded-lg border-4 border-double border-amber-200 shadow-md hover:scale-105 transition-all duration-500"
                                />
                                <div className="absolute top-2 right-2 pointer-events-none">
                                    <span className="bg-white/90 px-2 py-0.5 rounded text-[10px] font-bold text-amber-900 shadow-sm border border-amber-200">Map</span>
                                </div>
                            </div>
                            <a
                                href={temple.googleMapLink || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(temple.name + " " + temple.location)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-4 text-orange-500 font-bold hover:underline"
                            >
                                View on Google Maps
                            </a>
                        </div>
                    </div>
                </section>

                {/* Darshan Options Section (New) */}
                {temple.darshanOptions && temple.darshanOptions.length > 0 && (
                    <section id="Options" className="scroll-mt-32">
                        <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-3">
                            <Star className="w-8 h-8" />
                            {temple.darshanOptionsTitle || "Available Darshan Options"}
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {temple.darshanOptions.map((option: any, idx: number) => (
                                <div key={idx} className="bg-white p-6 rounded-xl border border-orange-100 shadow-sm hover:shadow-md transition-shadow">
                                    <h3 className="font-bold text-xl text-gray-900 mb-3">{option.title}</h3>
                                    <LinkifiedText text={option.description} className="text-gray-600 mb-4" />
                                    {option.price && (
                                        <div className="inline-block bg-orange-100/50 text-orange-700 px-3 py-1 rounded-full text-sm font-semibold">
                                            {option.price}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Live Darshan Section */}
                <section id="LiveDarshan" className="scroll-mt-32">
                    <div className="bg-orange-50/50 p-8 rounded-2xl border border-orange-100 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="space-y-2">
                            <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 flex items-center gap-3">
                                <Video className="w-8 h-8" />
                                Watch Live Darshan
                            </h2>
                            <p className="text-lg text-gray-700">
                                Can't visit in person? Experience the divine presence from anywhere.
                            </p>
                        </div>
                        <Link to="/live-darshan">
                            <Button className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-lg px-8 py-6 rounded-lg shadow-lg hover:shadow-xl transition-all h-auto">
                                Watch Now
                            </Button>
                        </Link>
                    </div>
                </section>


                {/* Why Us Section */}
                <section id="Why Us" className="scroll-mt-32">
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-3">
                        <Heart className="w-8 h-8 fill-current" />
                        Why Devotees Trust Naman Darshan?
                    </h2>
                    <ul className="space-y-4">
                        {[
                            "Priority queue guidance",
                            "Experienced spiritual coordinators",
                            "Senior & special care help",
                            "Devotee-first service approach",
                            "Complete yatra coordination"
                        ].map((item, idx) => (
                            <li key={idx} className="flex items-center gap-4 text-lg font-bold text-gray-800">
                                <CheckCircle2 className="w-6 h-6 text-green-600 fill-green-100" />
                                {item}
                            </li>
                        ))}
                    </ul>
                </section>

                {/* What We Provide Section */}
                <section id="What We Provide" className="scroll-mt-32">
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-4 flex items-center gap-3">
                        <HandHeart className="w-8 h-8" />
                        {temple.services?.title || "What Naman Darshan Provides"}
                    </h2>
                    {temple.services?.description && (
                        <p className="text-lg text-gray-700 mb-8 w-full">
                            {temple.services.description}
                        </p>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Dynamic Services Rendering */}
                        {(temple.services?.items || []).map((item: any, idx: number) => (
                            <div key={idx} className="bg-orange-50/50 p-8 rounded-xl border border-orange-100/50">
                                <div className="mb-4">
                                    {/* Placeholder Icon */}
                                    <HandHeart className="w-8 h-8 text-orange-500" />
                                </div>
                                <h3 className="font-bold text-lg text-gray-900 mb-2">{item.title}</h3>
                                <LinkifiedText text={item.description} className="text-gray-600 leading-relaxed text-sm" />
                            </div>
                        ))}



                        {/* Fallback for legacy data if new services are empty */}
                        {(!temple.services?.items || temple.services.items.length === 0) && [
                            {
                                title: "Personal Pickup Assistance",
                                desc: "Pickup from nearby temple points or pre-decided locations.",
                                icon: <Car className="w-8 h-8 text-orange-500" />
                            },
                            // ... keep other items if really needed, or just rely on manual data entry
                        ].map((item, idx) => (
                            <div key={idx} className="bg-orange-50/50 p-8 rounded-xl border border-orange-100/50">
                                <div className="mb-4">{item.icon}</div>
                                <h3 className="font-bold text-lg text-gray-900 mb-2">{item.title}</h3>
                                <p className="text-gray-600 leading-relaxed text-sm">{item.desc}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-12 flex justify-center">
                        <Button
                            size="lg"
                            className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-lg px-12 py-6 rounded-lg shadow-lg hover:shadow-xl transition-all"
                            onClick={handleOpen}
                        >
                            Book Darshan
                        </Button>
                    </div>
                </section>

                {/* Booking Process Section */}
                {temple.bookingProcess && temple.bookingProcess.length > 0 && (
                    <section id="BookingProcess" className="scroll-mt-32">
                        <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-3">
                            <BookOpen className="w-8 h-8" />
                            {temple.bookingProcessTitle || "How to Book"}
                        </h2>
                        <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
                            <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:w-0.5 before:-translate-x-px before:h-full before:bg-gradient-to-b before:from-transparent before:via-orange-200 before:to-transparent">
                                {temple.bookingProcess.map((step: any, idx: number) => (
                                    <div key={idx} className="relative flex items-start gap-6 group">
                                        <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-orange-100 group-hover:bg-orange-500 group-hover:text-white transition-colors z-10 shadow-sm font-bold text-orange-600 relative">
                                            {idx + 1}
                                        </div>
                                        <div className="pt-1">
                                            <h3 className="font-bold text-xl text-gray-900 mb-2">{step.step}</h3>
                                            <LinkifiedText text={step.description} className="text-gray-600" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                )}



                {/* Guidelines Section */}
                {temple.guidelines && temple.guidelines.length > 0 && (
                    <section id="Guidelines" className="scroll-mt-32">
                        <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-3">
                            <CheckCircle2 className="w-8 h-8" />
                            {temple.guidelinesTitle || "Important Guidelines"}
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {temple.guidelines.map((guide: any, idx: number) => (
                                <div key={idx} className="bg-gray-50 rounded-xl p-6 border border-gray-100 hover:border-orange-200 transition-colors">
                                    <h3 className="font-bold text-lg text-gray-900 mb-3 flex items-start gap-2">
                                        <span className="text-orange-500 mt-1">✓</span>
                                        {guide.title}
                                    </h3>
                                    <LinkifiedText text={guide.description} className="text-gray-600 text-sm leading-relaxed pl-6" />
                                </div>
                            ))}
                        </div>
                    </section>
                )}



                {/* Reviews Section */}
                <section id="Reviews" className="scroll-mt-32">
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-2">
                        <span className="w-1.5 h-8 bg-orange-500 rounded-full"></span>
                        Pilgrim Reviews
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {testimonials.slice(0, 3).map((testimonial) => (
                            <div key={testimonial.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
                                <div className="flex items-center gap-1 text-yellow-400 mb-4">
                                    {[...Array(testimonial.rating)].map((_, i) => (
                                        <Star key={i} className="w-4 h-4 fill-current" />
                                    ))}
                                </div>
                                <p className="text-gray-600 mb-6 italic flex-grow">
                                    "{testimonial.text}"
                                </p>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden">
                                        <img src={testimonial.image} alt={`${testimonial.name} sharing their darshan experience at the temple`} className="w-full h-full object-cover" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm text-gray-900">{testimonial.name}</p>
                                        <p className="text-xs text-gray-500">{testimonial.location}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Info & FAQs Section */}
                <section id="Info & FAQs" className="scroll-mt-32">
                    <h2 className="font-display text-3xl font-bold text-gray-900 mb-8 flex items-center gap-2">
                        <span className="w-1.5 h-8 bg-orange-500 rounded-full"></span>
                        Info & FAQs
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="md:col-span-2">
                            {temple.faqs && temple.faqs.length > 0 ? (
                                <Accordion type="single" collapsible className="w-full">
                                    {temple.faqs.map((faq: any, index: number) => (
                                        <AccordionItem key={index} value={`item-${index}`} className="border-b-0 mb-4 rounded-xl bg-gray-50 px-4">
                                            <AccordionTrigger className="text-left font-semibold hover:text-orange-600 hover:no-underline">
                                                <span>{faq.question}</span>
                                            </AccordionTrigger>
                                            <AccordionContent forceMount={true} className="text-muted-foreground text-base leading-relaxed pb-4">
                                                {faq.answer}
                                            </AccordionContent>
                                        </AccordionItem>
                                    ))}
                                </Accordion>
                            ) : (
                                <p className="text-muted-foreground">No FAQs available.</p>
                            )}
                        </div>
                        <div className="space-y-6">
                            {/* Location Sidebar removed */}
                        </div>
                    </div>
                </section>

                {/* Crowd Free Experience Section */}
                {temple.crowdFreeExperience && (temple.crowdFreeExperience.title || temple.crowdFreeExperience.description) && (
                    <section id="CrowdFreeExperience" className="scroll-mt-32 mb-12">
                        <div className="bg-orange-50/50 p-8 rounded-2xl border border-orange-100">
                            {temple.crowdFreeExperience.title && (
                                <h2 className="font-display text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                                    {temple.crowdFreeExperience.title}
                                </h2>
                            )}
                            {temple.crowdFreeExperience.description && (
                                <p className="text-lg text-gray-700 leading-relaxed">
                                    <LinkifiedText text={temple.crowdFreeExperience.description} />
                                </p>
                            )}

                            {temple.crowdFreeExperience.ctaText && (
                                <button
                                    onClick={handleOpen}
                                    className="mt-6 w-full md:w-auto px-8 py-3 bg-[#7000B5] hover:bg-[#5a0091] text-white font-bold text-lg rounded-xl transition-all shadow-md flex items-center justify-center gap-2 h-auto whitespace-normal break-words"
                                >
                                    <span>🕉️</span>
                                    {temple.crowdFreeExperience.ctaText}
                                </button>
                            )}
                        </div>
                    </section>
                )}

            </main>
            <Footer />
        </div >
    );
};

export default DarshanBookingPage;
