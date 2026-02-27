import SEO from "@/components/SEO";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Link } from "react-router-dom";
import { ArrowLeft, MapPin, Calendar, Users, Music, Flame, CheckCircle } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

import { Helmet } from "react-helmet-async";

const PhagNimantranBlog = () => {
    // Festival Schema matches the screenshot
    const festivalSchema = {
        "@context": "https://schema.org",
        "@type": "Festival",
        "name": "Phag Nimantran & Laddu Mar Holi",
        "description": "Phag Nimantran and Laddu Mar Holi are sacred Braj Holi traditions celebrated in Nandgaon and Barsana marking the beginning of Holi festivities.",
        "startDate": "2026-02-24",
        "location": {
            "@type": "Place",
            "name": "Shriji Temple Barsana",
            "address": {
                "@type": "PostalAddress",
                "addressLocality": "Barsana",
                "addressRegion": "Uttar Pradesh",
                "addressCountry": "IN"
            }
        },
        "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
        "eventStatus": "https://schema.org/EventScheduled"
    };

    return (
        <div className="min-h-screen flex flex-col bg-stone-50">
            <SEO
                title="Barsana Holi Darshan Booking Guide – Phag Nimantran 2026"
                description="Plan Shriji Temple Barsana Holi darshan for Phag Nimantran and Laddu Mar Holi 2026 with travel tips, crowd guide, timings and booking advice."
                keywords="Barsana Holi, Phag Nimantran, Laddu Mar Holi, Shriji Temple Barsana, Barsana darshan, Braj Holi festival, Phag Nimantran date 2026, Laddu Mar Holi Barsana details, Shriji Temple Barsana Holi darshan booking, Barsana Holi travel guide, when is Barsana Holi festival, how to attend Phag Nimantran Nandgaon, Barsana temple Holi entry rules, Braj Holi festival schedule, best time to visit Barsana during Holi, Shriji Temple festival crowd tips"
                image="/assets/blog1.jpg"
            />
            <Helmet>
                <script type="application/ld+json">
                    {JSON.stringify(festivalSchema)}
                </script>
            </Helmet>
            <Header />

            <main className="flex-grow pt-28 pb-16">
                <article className="container mx-auto px-4 max-w-4xl">
                    {/* Back Button */}
                    <Link
                        to="/blog"
                        className="inline-flex items-center text-orange-600 hover:text-orange-700 font-medium mb-8 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Articles
                    </Link>

                    {/* Header */}
                    <header className="mb-12 text-center">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-sm font-semibold mb-6">
                            <Calendar className="w-4 h-4" />
                            <span>24 February 2026</span>
                            <span className="mx-2">•</span>
                            <MapPin className="w-4 h-4" />
                            <span>Barsana & Nandgaon</span>
                        </div>
                        <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-stone-900 mb-6 leading-tight">
                            Phag Nimantran in Nandgaon & Laddu Mar Holi in Barsana
                        </h1>
                        <p className="text-xl md:text-2xl text-orange-600 font-medium italic mb-6">
                            Shriji Temple Barsana Holi Darshan Booking Guide
                        </p>
                    </header>

                    {/* Main Image */}
                    <div className="rounded-2xl overflow-hidden mb-12 shadow-xl border border-stone-200">
                        <img
                            src="/assets/blog1.jpg"
                            alt="Massive crowd gathered for Phag Nimantran and Laddu Mar Holi in Braj"
                            className="w-full h-auto object-cover"
                        />
                        <div className="bg-white p-4 text-center text-sm text-stone-500 border-t border-stone-200">
                            Devotees celebrating Laddu Mar Holi at Shriji Temple, Barsana
                        </div>
                    </div>

                    {/* Content */}
                    <div className="prose prose-lg md:prose-xl max-w-none prose-stone prose-headings:font-display prose-headings:text-orange-600 prose-a:text-orange-600 hover:prose-a:text-orange-700">

                        <p className="lead text-xl font-medium text-stone-800">
                            Holi in Braj begins not with colours, but with a sacred invitation.
                        </p>

                        <p>
                            On <strong>24 February 2026</strong>, <strong>Phag Nimantran</strong> takes place in Nandgaon, followed by the beautiful and unique <strong>Laddu Mar Holi</strong> inside Shriji Temple, Barsana. Thousands of devotees travel to witness this divine tradition that marks the beginning of Braj Holi celebrations.
                        </p>

                        <div className="bg-orange-50 border-l-4 border-orange-500 p-6 my-8 rounded-r-xl">
                            <p className="m-0 font-medium text-stone-800">
                                Because this festival takes place within temple premises and draws heavy crowds, many devotees now prefer arranging their <strong>Shriji Temple Barsana Holi darshan booking in advance</strong> to ensure a smoother experience.
                            </p>
                            <div className="mt-4">
                                <Link to="/darshan">
                                    <button className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-6 rounded-lg shadow-md transition-all text-sm md:text-base">
                                        Book VIP Darshan Online
                                    </button>
                                </Link>
                            </div>
                        </div>

                        <h2 className="text-3xl font-display text-orange-600 mb-6 mt-12 border-b border-orange-200 pb-3">
                            What is Phag Nimantran?
                        </h2>

                        <div className="bg-white rounded-xl shadow-md border border-orange-100 p-6 md:p-8 mb-10 relative overflow-hidden group hover:border-orange-200 transition-colors">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-bl-full -z-0 opacity-80 group-hover:scale-110 transition-transform"></div>
                            <p className="relative z-10 text-xl md:text-2xl font-medium text-stone-800 leading-relaxed mb-0">
                                <strong className="text-orange-600">Phag Nimantran</strong> is the ceremonial Holi invitation sent from <span className="text-stone-900 border-b-2 border-orange-200 pb-0.5">Nandgaon</span> — the village associated with <strong>Krishna</strong> — to <span className="text-stone-900 border-b-2 border-orange-200 pb-0.5">Barsana</span>, the village of <strong>Radha</strong>.
                            </p>
                        </div>

                        <h3 className="text-xl font-bold text-stone-800 mb-6">Key Rituals of the Invitation:</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
                            <div className="flex items-start bg-orange-50 p-5 rounded-xl border border-orange-100 hover:shadow-md transition-all">
                                <div className="bg-white p-3 rounded-full mr-4 text-orange-600 shadow-sm">
                                    <Users className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-stone-800 text-lg m-0 mb-1">Devotional Processions</h4>
                                    <p className="text-stone-600 text-sm m-0 leading-tight">Devotees travel together in joyous celebration towards Barsana.</p>
                                </div>
                            </div>

                            <div className="flex items-start bg-orange-50 p-5 rounded-xl border border-orange-100 hover:shadow-md transition-all">
                                <div className="bg-white p-3 rounded-full mr-4 text-orange-600 shadow-sm">
                                    <Music className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-stone-800 text-lg m-0 mb-1">Traditional Braj Hori</h4>
                                    <p className="text-stone-600 text-sm m-0 leading-tight">Soulful folk singing echoing the eternal tales of Krishna and Radha.</p>
                                </div>
                            </div>

                            <div className="flex items-start bg-orange-50 p-5 rounded-xl border border-orange-100 hover:shadow-md transition-all">
                                <div className="bg-white p-3 rounded-full mr-4 text-orange-600 shadow-sm">
                                    <Flame className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-stone-800 text-lg m-0 mb-1">Temple Ceremonies</h4>
                                    <p className="text-stone-600 text-sm m-0 leading-tight">Sacred rituals performed gracefully within the historic Shriji Temple.</p>
                                </div>
                            </div>

                            <div className="flex items-start bg-orange-50 p-5 rounded-xl border border-orange-100 hover:shadow-md transition-all">
                                <div className="bg-white p-3 rounded-full mr-4 text-orange-600 shadow-sm">
                                    <CheckCircle className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-stone-800 text-lg m-0 mb-1">Formal Acceptance</h4>
                                    <p className="text-stone-600 text-sm m-0 leading-tight">The invitation is officially embraced, triggering the colorful festivities.</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-stone-100 rounded-lg p-6 border-l-4 border-stone-800 mb-12 shadow-sm">
                            <p className="m-0 text-lg italic text-stone-700 font-medium">
                                "This sacred exchange symbolises Krishna inviting Radha to celebrate Holi, and it officially begins the Holi festivities in the Braj region near Mathura, Uttar Pradesh."
                            </p>
                        </div>

                        <div className="rounded-2xl overflow-hidden my-12 shadow-xl border border-stone-200">
                            <img
                                src="/assets/blog2.jpg"
                                alt="Devotees thronging the Shriji Temple in Barsana during Holi"
                                className="w-full h-auto object-cover"
                            />
                            <div className="bg-white p-4 text-center text-sm text-stone-500 border-t border-stone-200">
                                The historic Shriji Temple complex filled with devotees during the beginning of Holi
                            </div>
                        </div>

                        <h2>FAQs :</h2>

                        <Accordion type="single" collapsible className="w-full mt-6 mb-12">
                            <AccordionItem value="item-1" className="bg-white border text-stone-800 rounded-lg mb-4 px-4">
                                <AccordionTrigger className="font-bold text-left hover:text-orange-600">
                                    1. When is Phag Nimantran and Laddu Mar Holi in 2026?
                                </AccordionTrigger>
                                <AccordionContent className="text-stone-600 text-lg">
                                    Phag Nimantran and Laddu Mar Holi will be celebrated on <strong>24 February 2026</strong>, starting in Nandgaon and followed by Laddu Mar Holi inside Shriji Temple, Barsana.
                                </AccordionContent>
                            </AccordionItem>

                            <AccordionItem value="item-2" className="bg-white border text-stone-800 rounded-lg mb-4 px-4">
                                <AccordionTrigger className="font-bold text-left hover:text-orange-600">
                                    2. What is Phag Nimantran festival?
                                </AccordionTrigger>
                                <AccordionContent className="text-stone-600 text-lg">
                                    Phag Nimantran is the ceremonial Holi invitation sent from Nandgaon to Barsana symbolising Krishna inviting Radha and marking the official start of Braj Holi celebrations.
                                </AccordionContent>
                            </AccordionItem>

                            <AccordionItem value="item-3" className="bg-white border text-stone-800 rounded-lg mb-4 px-4">
                                <AccordionTrigger className="font-bold text-left hover:text-orange-600">
                                    3. Where does Laddu Mar Holi take place?
                                </AccordionTrigger>
                                <AccordionContent className="text-stone-600 text-lg">
                                    Laddu Mar Holi is celebrated inside <strong>Shriji Temple, Barsana</strong>, where devotees play Holi with laddus as part of a sacred temple ritual.
                                </AccordionContent>
                            </AccordionItem>

                            <AccordionItem value="item-4" className="bg-white border text-stone-800 rounded-lg mb-4 px-4">
                                <AccordionTrigger className="font-bold text-left hover:text-orange-600">
                                    4. Is advance darshan booking needed for Barsana Holi?
                                </AccordionTrigger>
                                <AccordionContent className="text-stone-600 text-lg">
                                    Yes. Due to extremely heavy crowds, advance planning helps reduce waiting time and improves chances of smooth temple entry.
                                </AccordionContent>
                            </AccordionItem>

                            <AccordionItem value="item-5" className="bg-white border text-stone-800 rounded-lg mb-4 px-4">
                                <AccordionTrigger className="font-bold text-left hover:text-orange-600">
                                    5. What is the best time to reach for the celebration?
                                </AccordionTrigger>
                                <AccordionContent className="text-stone-600 text-lg">
                                    Early morning arrival is recommended because temple areas fill quickly and roads become restricted during main rituals.
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </div>
                </article>
            </main>

            <Footer />
        </div>
    );
};

export default PhagNimantranBlog;
