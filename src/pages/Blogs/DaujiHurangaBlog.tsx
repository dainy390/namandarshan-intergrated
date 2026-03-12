import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ChevronRight, Home, Waves } from "lucide-react";
// Ensure you have a relevant image in your assets
import blogImage from "@/assets/blogs/dauji-huranga-baldeo.jpg";
import CommentSection from "@/components/common/CommentSection";

const DaujiHurangaBlog = () => {
    const tableOfContents = [
        { id: "intro", title: "Introduction" },
        { id: "what-is-dauji", title: "What is Dauji Huranga" },
        { id: "why-different", title: "Why This Holi is Different" },
        { id: "experience", title: "Temple Celebration Experience" },
        { id: "timing-entry", title: "Darshan Timing & Entry Guide" },
        { id: "ground-reality", title: "Crowd Reality on Huranga Day" },
        { id: "travel-route", title: "Travel Routes to Baldeo" },
        { id: "combining-tour", title: "Combining with Braj Holi Tour" },
        { id: "faq", title: "Frequently Asked Questions" }
    ];

    const recentPosts = [
        { title: "Phalen Gaon Fire Holi Guide", link: "/blog/phalen-gaon-fire-holi-guide" },
        { title: "Gokul Chhadimar Holi Guide", link: "/blog/chhadimar-holi-gokul-guide" },
        { title: "Mathura Janmabhoomi Huranga", link: "/blog/mathura-janmabhoomi-huranga" }
    ];
import { Link } from "react-router-dom";
import { ChevronRight, Home, Flame, MapPin, Calendar, Clock, ArrowRight, ShieldCheck, Map, Users, Droplet, Zap } from "lucide-react";
import { useState } from "react";
import BookingModal from "@/components/booking/BookingModal";

import { ShareGuide } from "@/components/common/ShareGuide";
const DaujiHurangaBlog = () => {
    const schemas = [
        {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "headline": "Dauji Huranga 2026 Baldeo Darshan Travel Guide",
            "description": "Complete guide for Dauji Huranga in Baldeo including temple darshan tips, travel planning, routes, timing, and crowd advice for a smooth Braj Holi experience.",
            "keywords": [
                "Dauji Huranga",
                "Baldeo Holi 2026",
                "Dauji Temple Holi",
                "Braj Holi festival",
                "Holi in Baldeo",
                "Mathura Holi events",
                "Dauji Huranga guide",
                "Braj pilgrimage planning"
            ],
            "datePublished": "2026-01-01",
            "author": {
                "@type": "Organization",
                "name": "Naman Darshan"
            },
            "publisher": {
                "@type": "Organization",
                "name": "Naman Darshan"
            },
            "mainEntityOfPage": {
                "@type": "WebPage"
            },
            "articleSection": "Festival Travel Guide",
            "inLanguage": "en",
            "about": {
                "@type": "Event",
                "name": "Dauji Huranga 2026",
                "location": {
                    "@type": "Place",
                    "name": "Baldeo, Mathura, Uttar Pradesh, India"
                }
            }
        }
    ];

    const [isBookingOpen, setIsBookingOpen] = useState(false);

    const scrollToSection = (id: string) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const blogSchema = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "headline": "Dauji Huranga 2026 Baldeo Darshan Travel Guide",
        "description": "Complete guide for Dauji Huranga in Baldeo including temple darshan tips, travel planning, routes, timing, and crowd advice for a smooth Braj Holi experience.",
        "keywords": [
            "Dauji Huranga", "Baldeo Holi 2026", "Dauji Temple Holi", "Braj Holi festival",
            "Holi in Baldeo", "Mathura Holi events", "Dauji Huranga guide"
        ],
        "datePublished": "2026-01-01",
        "author": { "@type": "Organization", "name": "Naman Darshan" },
        "publisher": { "@type": "Organization", "name": "Naman Darshan" },
        "mainEntityOfPage": { "@type": "WebPage" },
        "articleSection": "Festival Travel Guide",
        "inLanguage": "en",
        "about": {
            "@type": "Event",
            "name": "Dauji Huranga 2026",
            "location": { "@type": "Place", "name": "Baldeo, Mathura, Uttar Pradesh, India" }
        }
    };

    const faqSchema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {
                "@type": "Question",
                "name": "When is Dauji Huranga celebrated in 2026?",
                "acceptedAnswer": { "@type": "Answer", "text": "Dauji Huranga is celebrated during the Braj Holi period in March 2026 at Dauji Temple in Baldeo near Mathura." }
            },
            {
                "@type": "Question",
                "name": "What happens during Dauji Huranga festival?",
                "acceptedAnswer": { "@type": "Answer", "text": "Devotees gather inside the temple courtyard where coloured water is thrown, rituals are performed, and traditional customs take place." }
            },
            {
                "@type": "Question",
                "name": "Is Dauji Huranga more intense than other Holi celebrations?",
                "acceptedAnswer": { "@type": "Answer", "text": "Yes. Dauji Huranga is considered one of the most energetic and immersive Holi celebrations in Braj due to dense crowds and vibrant rituals." }
            }
        ]
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

            <SEO
                title="Dauji Huranga 2026 Baldeo Darshan Travel Guide Tips"
                keywords={["Dauji Huranga", "Baldeo Holi", "Balaram Temple Holi", "Mathura Huranga"]}
                description="Plan your visit to Dauji Huranga 2026 in Baldeo with this complete travel guide. Learn temple entry tips, crowd advice, and timing for Dauji Temple Holi."
            />
            <Header />
            <main className="pt-32 pb-16">
                <div className="container mx-auto px-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600 mb-6">
                        <Link to="/" className="hover:text-primary flex items-center gap-1"><Home className="w-4 h-4" /> Home</Link>
                        <ChevronRight className="w-4 h-4" />
                        <Link to="/blog" className="hover:text-primary">Blog</Link>
                        <ChevronRight className="w-4 h-4" />
                        <span className="text-primary font-medium truncate">Dauji Huranga Baldeo</span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        <aside className="lg:col-span-3">
                            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-36 border border-slate-100">
                                <h3 className="font-bold text-lg mb-4 text-slate-900 border-b pb-3">Jump to Section</h3>
                                <nav className="space-y-2">
                                    {tableOfContents.map((item) => (
                                        <button
                                            key={item.id}
                                            onClick={() => scrollToSection(item.id)}
                                            className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:text-primary hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-2"
                                        >
                                            <Waves className="w-3 h-3 text-blue-500 shrink-0" />
                                            {item.title}
                                        </button>
                                    ))}
                                </nav>
                            </div>
                        </aside>

                        <article className="lg:col-span-6">
                            <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-100">
                                <div className="p-8 md:p-10">
                                    <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-4 leading-tight">
                                        Dauji Huranga 2026 in Baldeo: The Most Powerful Holi Experience
                                    </h1>
                                    <div className="flex items-center gap-4 text-sm text-slate-600">
                                        <span>📅 01 January 2026</span>
                                        <span>•</span>
                                        <span>10 min read</span>
                                    </div>
                                </div>

                                <div className="w-full h-64 md:h-96 bg-slate-200">
                                    <img src={blogImage} alt="Dauji Huranga Celebration" className="w-full h-full object-cover" />
                                </div>

                                <div className="p-8 md:p-10 space-y-8 text-lg leading-relaxed text-slate-700">
                                    <p id="intro" className="text-xl font-medium text-slate-800 border-l-4 border-blue-600 pl-6 italic">
                                        There is Holi… and then there is Dauji Huranga. Held at the sacred Dauji Temple dedicated to Lord Balarama, this celebration is considered one of the most intense and unforgettable events of Braj Holi.
                                    </p>

                                    <section id="what-is-dauji" className="bg-slate-50 p-6 rounded-xl">
                                        <h2 className="text-3xl font-bold text-gray-900 mb-4 font-display">What is Dauji Huranga Festival?</h2>
                                        <p className="mb-4">
                                            Dauji Huranga is a traditional Holi celebration that takes place inside the courtyard of Dauji Temple in Baldeo. Here’s what happens:
                                        </p>
                                        <ul className="list-disc pl-6 space-y-2">
                                            <li>Women playfully tear the men’s upper garments in a ritualistic play.</li>
                                            <li>The fabric is soaked in coloured water and used symbolically.</li>
                                            <li>Buckets of coloured water are thrown from all sides of the courtyard.</li>
                                            <li>The entire temple turns into a sea of red, pink, and saffron.</li>
                                        </ul>
                                    </section>

                                    <section id="why-different">
                                        <h2 className="text-3xl font-bold text-gray-900 mb-4 font-display">Why This Holi is Different from Others</h2>
                                        <p>
                                            If Barsana is divine play and Mathura is grandeur, <strong>Dauji Huranga represents strength and energy</strong>. Honoring Lord Balarama's bold character, this is not a spectator event—it is immersive. Once you enter, you are part of the raw Braj energy.
                                        </p>
                                    </section>

                                    <section id="experience" className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                                        <h2 className="text-3xl font-bold text-blue-900 mb-4 font-display">Dauji Temple Celebration Experience</h2>
                                        <p>
                                            The atmosphere becomes electric as devotees chant "Dauji Maharaj Ki Jai" while coloured water rains down from balconies. It is playful, powerful, and overwhelming in scale.
                                        </p>
                                    </section>

                                    <section id="timing-entry">
                                        <h2 className="text-3xl font-bold text-gray-900 mb-4 font-display">Darshan Timing & Entry Guide</h2>
                                        <p>
                                            Regular darshan timings are affected on Huranga day. Entry is strictly controlled, and movement slows significantly. Waiting times increase drastically, making advance planning essential for a smooth visit.
                                        </p>
                                    </section>

                                    <section id="ground-reality">
                                        <h2 className="text-3xl font-bold text-gray-900 mb-4 font-display">Ground Reality on Huranga Day</h2>
                                        <ul className="list-disc pl-6 space-y-2">
                                            <li>Extremely dense crowds inside the temple courtyard.</li>
                                            <li>Slippery surfaces due to continuous water splashing.</li>
                                            <li>Restricted entry once the temple reaches full capacity.</li>
                                            <li>Temporary pauses in regular darshan during peak rituals.</li>
                                        </ul>
                                    </section>

                                    <section id="travel-route">
                                        <h2 className="text-3xl font-bold text-gray-900 mb-4 font-display">Travel Routes to Baldeo</h2>
                                        <ul className="list-disc pl-6 space-y-2">
                                            <li><strong>Distance:</strong> Around 20–25 km from Mathura city.</li>
                                            <li><strong>Access:</strong> Best reached by road from Mathura Junction.</li>
                                            <li><strong>Tip:</strong> Roads become crowded hours before the start; arrive early.</li>
                                        </ul>
                                    </section>

                                    <section id="combining-tour">
                                        <h2 className="text-3xl font-bold text-gray-900 mb-4 font-display">Combining Dauji with Braj Holi Tour</h2>
                                        <p>
                                            Many pilgrims complete their journey starting from Barsana Lathmar Holi and ending with Dauji Huranga. At Naman Darshan, we assist with structured itinerary coordination and temple darshan planning to avoid physical exhaustion.
                                        </p>
                                    </section>

                                    <section id="faq">
                                        <h2 className="text-3xl font-bold text-gray-900 mb-6 font-display">Frequently Asked Questions</h2>
                                        <div className="space-y-6">
                                            <div>
                                                <h3 className="font-bold text-lg text-slate-800">1. When is Dauji Huranga celebrated in 2026?</h3>
                                                <p className="text-slate-600">Dauji Huranga will be celebrated during the Braj Holi period in March 2026.</p>
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-lg text-slate-800">2. Is it more intense than Barsana Holi?</h3>
                                                <p className="text-slate-600">Yes, it is considered one of the most energetic and water-intensive Holi celebrations in Braj.</p>
                                            </div>
                                        </div>
                                    </section>

                                    <section className="bg-gradient-to-br from-blue-700 to-indigo-800 rounded-2xl p-8 text-white shadow-lg">
                                        <h3 className="text-3xl font-bold mb-4 flex items-center gap-2"><span>🙏</span> Experience the Energy of Dauji</h3>
                                        <p className="text-lg mb-6 opacity-90">
                                            Don't let logistics stress you out. Let Naman Darshan help you plan your darshan timing and travel for Dauji Huranga.
                                        </p>
                                        <Link to="/contact">
                                            <Button size="lg" className="bg-white text-blue-800 hover:bg-blue-50 font-bold">
                                                Plan My Baldeo Visit
                                            </Button>
                                        </Link>
                                    </section>
                                </div>
                            </div>
                            <CommentSection />
                        </article>

                        <aside className="lg:col-span-3">
                            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-36 border border-slate-100">
                                <h3 className="font-bold text-lg mb-4 text-slate-900 bg-blue-600 text-white px-4 py-3 -mx-6 -mt-6 rounded-t-xl">Braj Holi Series</h3>
                                <div className="space-y-4 mt-6">
                                    {recentPosts.map((post, index) => (
                                        <Link key={index} to={post.link} className="block p-3 hover:bg-slate-50 rounded-lg border-b last:border-0 border-slate-100 group transition-all">
                                            <p className="text-sm font-medium text-slate-800 group-hover:text-blue-600">{post.title}</p>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </aside>
                    </div>
                </div>
            </main>
            const offset = 100; // offset for fixed header
            const bodyRect = document.body.getBoundingClientRect().top;
            const elementRect = element.getBoundingClientRect().top;
            const elementPosition = elementRect - bodyRect;
            const offsetPosition = elementPosition - offset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    };

    return (
        <div className="min-h-screen bg-stone-50 font-sans selection:bg-rose-200 selection:text-rose-900">
            <SEO
                title="Dauji Huranga 2026 Baldeo Darshan Travel Guide Tips"
                description="Plan your visit to Dauji Huranga 2026 in Baldeo with this complete travel and darshan guide. Learn temple entry tips, crowd advice, timing, and routes to attend Dauji Temple Holi smoothly and experience one of Braj’s most energetic and immersive festival celebrations."
                keywords={[
                    "Dauji Huranga",
                    "Baldeo Holi 2026",
                    "Dauji Temple Holi",
                    "Braj Holi festival",
                    "Holi in Baldeo",
                    "Mathura Holi events",
                    "Dauji Huranga guide",
                    "Braj pilgrimage planning"
                ]}
                schemas={schemas}
            />

            <Header />

            {/* Hero Section with Parallax Effect and Gradient Overlay */}
            <div className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 overflow-hidden bg-stone-900">
                <div className="absolute inset-0 z-0">
                    <img
                        src="/assets/blog14.jpg"
                        alt="Dauji Huranga in Baldeo, Uttar Pradesh"
                        className="w-full h-full object-cover opacity-40 scale-105 transform hover:scale-100 transition-transform duration-10000"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/80 to-transparent"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-rose-900/50 to-orange-900/50 mix-blend-multiply"></div>
                </div>

                <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                        <div className="inline-flex items-center gap-2 text-white/70 text-sm overflow-x-auto whitespace-nowrap pb-2 backdrop-blur-sm bg-black/20 px-4 py-2 rounded-full border border-white/10">
                            <Link to="/" className="hover:text-amber-400 transition-colors flex items-center gap-1">
                                <Home className="w-4 h-4" /> Home
                            </Link>
                            <ChevronRight className="w-3 h-3 text-white/40" />
                            <Link to="/blogs" className="hover:text-amber-400 transition-colors">Blog</Link>
                            <ChevronRight className="w-3 h-3 text-white/40" />
                            <span className="text-white font-medium">Dauji Huranga 2026</span>
                        </div>
                        <ShareGuide />
                    </div>

                    <div className="max-w-lg lg:max-w-4xl mx-auto text-center animate-fade-in-up">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-rose-500 to-orange-500 text-white text-xs font-bold uppercase tracking-widest rounded-full mb-6 shadow-lg shadow-rose-500/30">
                            <Flame className="w-4 h-4" /> Festival Travel Guide
                        </div>
                        <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-white mb-6 leading-tight drop-shadow-2xl font-serif">
                            Dauji Huranga in Baldeo
                        </h1>
                        <p className="text-xl sm:text-2xl text-rose-100/90 mb-10 max-w-3xl mx-auto font-light leading-relaxed">
                            The Most Powerful Braj Holi at Dauji Temple – Complete Darshan & Travel Guide
                        </p>

                        <div className="flex flex-wrap items-center justify-center gap-6 text-white/90 text-sm font-medium">
                            <span className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl backdrop-blur-md border border-white/10 shadow-xl">
                                <Calendar className="w-4 h-4 text-rose-400" /> March 2026
                            </span>
                            <span className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl backdrop-blur-md border border-white/10 shadow-xl">
                                <Clock className="w-4 h-4 text-rose-400" /> 7 min read
                            </span>
                            <span className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl backdrop-blur-md border border-white/10 shadow-xl">
                                <MapPin className="w-4 h-4 text-rose-400" /> Baldeo, Mathura
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 max-w-7xl mx-auto">

                    {/* Main Content Area */}
                    <div className="lg:col-span-8 space-y-12">

                        {/* Featured Image */}
                        <div className="rounded-3xl overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-stone-100 group relative">
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 pointer-events-none"></div>
                            <img src="/assets/blog14.jpg" alt="Dauji Huranga in Baldeo, Uttar Pradesh" className="w-full h-auto transform group-hover:scale-105 transition-transform duration-700" />
                        </div>

                        {/* Intro Card */}
                        <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-stone-100 relative overflow-hidden group hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow duration-500">
                            <div className="absolute top-0 right-0 p-8 opacity-5 text-rose-500 transform group-hover:scale-110 transition-transform duration-700">
                                <Zap size={120} />
                            </div>

                            <div id="introduction" className="relative z-10">
                                <h2 className="text-3xl font-bold text-stone-900 mb-6 flex items-center gap-3 font-serif">
                                    <span className="w-10 h-1 bg-gradient-to-r from-rose-500 to-orange-500 rounded-full inline-block"></span>
                                    There is Holi... and then there is Dauji Huranga
                                </h2>
                                <p className="text-lg text-stone-600 mb-5 leading-relaxed">
                                    If you have experienced Barsana's Lathmar Holi, admired the grandeur of Mathura Janmabhoomi, or walked through the colours of Vrindavan — Dauji Huranga in Baldeo feels completely different.
                                </p>
                                <p className="text-lg text-stone-600 mb-5 leading-relaxed">
                                    It is louder.<br />
                                    It is wilder.<br />
                                    It is drenched — not just in colour — but in raw Braj energy.
                                </p>
                                <p className="text-lg text-stone-600 mb-5 leading-relaxed">
                                    Held at the sacred Dauji Temple dedicated to <strong>Balarama</strong>, the elder brother of <strong>Krishna</strong>, this celebration is considered one of the most intense and unforgettable events of Braj Holi.
                                </p>
                                <div className="bg-rose-50/50 border-l-4 border-rose-500 p-6 rounded-r-xl my-8">
                                    <p className="text-xl text-stone-800 font-medium italic m-0">
                                        "And if you are planning to attend — planning ahead is not optional. It is essential."
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* What is it Section */}
                        <div id="what-is-huranga" className="bg-white rounded-3xl p-8 sm:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-stone-100">
                            <h2 className="text-3xl font-bold text-stone-900 mb-8 font-serif">What is Dauji Huranga?</h2>
                            <p className="text-lg text-stone-600 mb-6 leading-relaxed">
                                Dauji Huranga is a traditional Holi celebration that takes place inside the courtyard of Dauji Temple in Baldeo, located in the Mathura district of Uttar Pradesh.
                            </p>
                            <p className="text-lg text-stone-600 mb-6 leading-relaxed">
                                Unlike Lathmar Holi where sticks are used, Dauji Huranga is a water-drenched spectacle.
                            </p>

                            <h3 className="font-bold text-xl text-stone-800 mb-5">Here's what happens:</h3>
                            <div className="grid sm:grid-cols-2 gap-4 mb-8">
                                {[
                                    { text: "Women playfully tear the men's upper garments", icon: Users },
                                    { text: "The cloth is soaked in coloured water", icon: Droplet },
                                    { text: "The wet fabric is symbolically used in the ritual", icon: ShieldCheck },
                                    { text: "Buckets of coloured water are thrown from all sides", icon: Droplet },
                                    { text: "The temple courtyard turns into a sea of red, pink, and saffron", icon: Zap }
                                ].map((item, idx) => {
                                    const Icon = item.icon;
                                    return (
                                        <div key={idx} className="flex items-start gap-4 p-4 rounded-xl bg-stone-50 border border-stone-100 hover:border-rose-200 hover:bg-rose-50/30 transition-colors">
                                            <div className="p-2 bg-white rounded-lg shadow-sm text-rose-500 shrink-0">
                                                <Icon size={20} />
                                            </div>
                                            <p className="text-stone-700 font-medium leading-snug">{item.text}</p>
                                        </div>
                                    )
                                })}
                            </div>

                            <p className="text-stone-600 leading-relaxed text-lg mb-4">
                                The atmosphere becomes electric. Devotees chant "Dauji Maharaj Ki Jai" while coloured water rains down from balconies and platforms.
                            </p>
                            <p className="text-stone-800 font-medium leading-relaxed bg-stone-50 p-6 rounded-2xl border border-stone-100 text-lg italic text-center">
                                It is playful, but powerful. Traditional, yet overwhelming in scale.
                            </p>
                        </div>

                        {/* Significance Grid */}
                        <div id="significance" className="grid sm:grid-cols-2 gap-6">
                            <div className="bg-gradient-to-br from-indigo-900 to-purple-900 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-10 -mt-10 transform group-hover:scale-150 transition-transform duration-1000"></div>
                                <ShieldCheck className="w-10 h-10 text-indigo-300 mb-6" />
                                <h3 className="text-2xl font-bold mb-4 font-serif">A Unique Personality</h3>
                                <p className="text-indigo-100 leading-relaxed text-sm">
                                    Every Braj Holi celebration has its personality. Barsana represents divine play, Mathura represents sacred grandeur, and Vrindavan represents devotional colour.
                                </p>
                            </div>
                            <div className="bg-gradient-to-br from-rose-600 to-orange-700 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden group">
                                <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -ml-10 -mb-10 transform group-hover:scale-150 transition-transform duration-1000"></div>
                                <Zap className="w-10 h-10 text-rose-200 mb-6" />
                                <h3 className="text-2xl font-bold mb-4 font-serif">Strength and Energy</h3>
                                <p className="text-rose-100 leading-relaxed text-sm">
                                    But <strong>Dauji Huranga represents strength and energy</strong>. Lord Balarama, known for his bold and powerful character, is honoured through this high-intensity celebration.
                                </p>
                            </div>
                        </div>

                        <div className="bg-stone-900 text-white rounded-3xl p-8 sm:p-12 text-center shadow-2xl relative overflow-hidden">
                            <div className="absolute inset-0 bg-[url('/pattern.svg')] opacity-10 mix-blend-overlay"></div>
                            <h2 className="relative z-10 text-3xl font-extrabold italic font-serif">This is not a spectator event.</h2>
                            <h2 className="relative z-10 text-3xl font-extrabold italic font-serif mt-2 mb-6 text-rose-400">This is immersive.</h2>
                            <p className="relative z-10 text-xl text-stone-300 font-light">Once you enter the courtyard, you are part of it.</p>
                        </div>

                        {/* Practical Guide Section */}
                        <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-stone-100">
                            <h2 className="text-3xl font-bold text-stone-900 mb-8 font-serif">Planning Your Visit</h2>

                            <div className="space-y-10">
                                <div id="travel-guide">
                                    <h3 className="text-xl font-bold text-stone-800 flex items-center gap-3 mb-5">
                                        <Map className="text-rose-500" /> Dauji Huranga 2026 – Date, Location & Access
                                    </h3>
                                    <div className="bg-stone-50 rounded-2xl p-6 border border-stone-100">
                                        <ul className="space-y-4">
                                            <li className="flex items-start gap-4 text-stone-700">
                                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0"></span>
                                                <span><strong>Location:</strong> Baldeo town, Mathura district, Uttar Pradesh</span>
                                            </li>
                                            <li className="flex items-start gap-4 text-stone-700">
                                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0"></span>
                                                <span><strong>Temple:</strong> Dauji Temple</span>
                                            </li>
                                            <li className="flex items-start gap-4 text-stone-700">
                                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0"></span>
                                                <span><strong>Distance:</strong> Around 20–25 km from Mathura city</span>
                                            </li>
                                            <li className="flex items-start gap-4 text-stone-700">
                                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0"></span>
                                                <span><strong>Access:</strong> Nearest Railway Station: Mathura Junction</span>
                                            </li>
                                        </ul>
                                    </div>
                                    <p className="mt-6 text-stone-600 leading-relaxed border-l-4 border-amber-500 pl-4 bg-amber-50/50 p-4 rounded-r-lg">
                                        On Huranga day, Baldeo transforms completely. Roads become crowded hours before the celebration begins. Parking areas fill quickly. Temple access becomes tightly regulated. Those arriving without planning often struggle to even reach the main temple entrance.
                                    </p>
                                </div>

                                <div id="what-to-expect" className="grid sm:grid-cols-2 gap-8">
                                    <div>
                                        <h3 className="text-xl font-bold text-stone-800 flex items-center gap-3 mb-5">
                                            <Users className="text-rose-500" /> Ground Reality: Expect Intense
                                        </h3>
                                        <ul className="space-y-3 text-stone-600">
                                            <li className="flex items-center gap-2 px-3 py-2 bg-rose-50/50 rounded-lg text-sm border border-rose-100"><ArrowRight size={14} className="text-rose-400 shrink-0" /> Extremely dense crowd inside temple courtyard</li>
                                            <li className="flex items-center gap-2 px-3 py-2 bg-rose-50/50 rounded-lg text-sm border border-rose-100"><ArrowRight size={14} className="text-rose-400 shrink-0" /> Continuous splashing of coloured water</li>
                                            <li className="flex items-center gap-2 px-3 py-2 bg-rose-50/50 rounded-lg text-sm border border-rose-100"><ArrowRight size={14} className="text-rose-400 shrink-0" /> Slippery surfaces</li>
                                            <li className="flex items-center gap-2 px-3 py-2 bg-rose-50/50 rounded-lg text-sm border border-rose-100"><ArrowRight size={14} className="text-rose-400 shrink-0" /> Restricted entry once capacity is reached</li>
                                            <li className="flex items-center gap-2 px-3 py-2 bg-rose-50/50 rounded-lg text-sm border border-rose-100"><ArrowRight size={14} className="text-rose-400 shrink-0" /> Temporary pause in darshan during peak ritual</li>
                                        </ul>
                                    </div>
                                    <div id="crowd">
                                        <h3 className="text-xl font-bold text-stone-800 flex items-center gap-3 mb-5">
                                            <Clock className="text-amber-500" /> Darshan Planning Matters
                                        </h3>
                                        <p className="text-stone-600 mb-3 text-sm">Because the celebration happens inside temple premises:</p>
                                        <ul className="space-y-3 text-stone-600">
                                            <li className="flex items-center gap-2 px-3 py-2 bg-amber-50/50 rounded-lg text-sm border border-amber-100"><ArrowRight size={14} className="text-amber-400 shrink-0" /> Regular darshan timings are affected</li>
                                            <li className="flex items-center gap-2 px-3 py-2 bg-amber-50/50 rounded-lg text-sm border border-amber-100"><ArrowRight size={14} className="text-amber-400 shrink-0" /> Entry is controlled</li>
                                            <li className="flex items-center gap-2 px-3 py-2 bg-amber-50/50 rounded-lg text-sm border border-amber-100"><ArrowRight size={14} className="text-amber-400 shrink-0" /> Waiting time increases drastically</li>
                                            <li className="flex items-center gap-2 px-3 py-2 bg-amber-50/50 rounded-lg text-sm border border-amber-100"><ArrowRight size={14} className="text-amber-400 shrink-0" /> Movement slows significantly</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Naman Darshan Promo */}
                        <div id="naman-darshan" className="bg-gradient-to-br from-stone-900 to-stone-800 text-white rounded-3xl p-8 sm:p-12 shadow-[0_20px_50px_rgb(0,0,0,0.2)] text-center relative overflow-hidden group">
                            <div className="absolute inset-0 bg-[url('/pattern.svg')] opacity-10 mix-blend-overlay"></div>
                            <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl transform group-hover:translate-x-10 group-hover:-translate-y-10 transition-transform duration-1000"></div>

                            <h2 className="relative z-10 text-3xl font-bold mb-6 font-serif">How Naman Darshan Helps You Experience Dauji Huranga Smoothly</h2>
                            <p className="relative z-10 text-stone-300 mb-6 max-w-2xl mx-auto text-lg leading-relaxed">
                                At Naman Darshan, we understand that devotees do not travel to Braj just to stand in queues.<br />
                                They come for darshan.<br />
                                They come for devotion.<br />
                                They come for experience.
                            </p>

                            <p className="relative z-10 text-stone-300 mb-6 max-w-2xl mx-auto text-md leading-relaxed">
                                Many pilgrims complete their Braj Holi journey with Barsana Lathmar Holi, Nandgaon celebration, Vrindavan Rangbharni, Mathura Janmabhoomi Huranga, and finally, Dauji Huranga in Baldeo. Without structured coordination, the last and most energetic celebration can become physically exhausting instead of spiritually uplifting.
                            </p>

                            <div className="relative z-10 flex flex-wrap justify-center gap-4 mb-10">
                                {["Dauji Temple Darshan Planning", "Proper Timing Guidance", "Structured Itinerary Coordination", "Travel Planning in Mathura", "Support during High-Footfall Days"].map(tag => (
                                    <span key={tag} className="px-4 py-2 bg-white/5 border border-white/10 rounded-full text-sm font-medium text-stone-300">
                                        {tag}
                                    </span>
                                ))}
                            </div>

                            <p className="relative z-10 text-rose-200 mb-10 italic">
                                Our role is not to interfere with tradition — but to help you experience it without unnecessary stress. When the courtyard fills and the colour begins to pour, you should be focused on devotion — not logistics.
                            </p>

                            <Link to="/darshan/banke-bihari" className="relative z-10 inline-block">
                                <button className="group flex items-center gap-3 bg-gradient-to-r from-rose-500 to-orange-600 text-white font-bold py-4 px-10 rounded-full shadow-[0_0_40px_rgba(244,63,94,0.4)] hover:shadow-[0_0_60px_rgba(244,63,94,0.6)] transform hover:-translate-y-1 transition-all duration-300">
                                    Plan Your Braj Holi Yatra
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                                </button>
                            </Link>
                        </div>

                        {/* FAQs */}
                        <div id="faqs" className="bg-stone-50 rounded-3xl p-8 sm:p-12 border border-stone-200">
                            <h2 className="text-3xl font-bold text-stone-900 mb-8 font-serif">Frequently Asked Questions</h2>
                            <div className="space-y-6">
                                {[
                                    { q: "1. When is Dauji Huranga celebrated in 2026?", a: "Dauji Huranga will be celebrated during the Braj Holi period in March 2026 at Dauji Temple in Baldeo near Mathura." },
                                    { q: "2. What happens during Dauji Huranga festival?", a: "During Dauji Huranga, devotees gather inside the temple courtyard where coloured water is thrown, traditional rituals are performed, and playful customs take place symbolising celebration and devotion." },
                                    { q: "3. Is Dauji Huranga more intense than other Holi celebrations?", a: "Yes. Dauji Huranga is considered one of the most energetic and immersive Holi festivals in Braj due to dense crowds, water rituals, and high devotional excitement." },
                                    { q: "4. Is Dauji Temple crowded on Huranga day?", a: "Yes. The temple becomes extremely crowded, entry is regulated, and darshan waiting times increase significantly during peak celebration hours." },
                                    { q: "5. How far is Baldeo from Mathura and how can I reach?", a: "Baldeo is about 20-25 km from Mathura city and can be reached easily by road from Mathura Junction railway station." }
                                ].map((faq, idx) => (
                                    <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 hover:border-stone-200 transition-colors">
                                        <h3 className="font-bold text-lg text-stone-800 mb-3">{faq.q}</h3>
                                        <p className="text-stone-600 leading-relaxed">{faq.a}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Footer Outro */}
                        <div className="bg-gradient-to-r from-rose-50 to-orange-50 rounded-3xl p-8 sm:p-12 text-center border border-rose-100/50">
                            <Zap className="w-12 h-12 text-rose-400 mx-auto mb-6 opacity-80" />
                            <h2 className="text-2xl font-bold text-stone-900 mb-4 font-serif">The Final Burst of Braj Holi Energy</h2>
                            <p className="text-stone-700 text-lg mb-6 max-w-2xl mx-auto leading-relaxed">
                                By the time Dauji Huranga arrives, Braj has already celebrated for days.<br />
                                But Baldeo does not slow down.<br />
                                <strong>It explodes.</strong>
                            </p>
                            <p className="text-stone-700 text-lg mb-6 max-w-2xl mx-auto leading-relaxed">
                                Standing inside Dauji Temple as water and colour rain down from every direction, you understand why this celebration has survived for centuries.
                            </p>
                            <p className="text-stone-700 text-lg mb-8 italic font-medium">
                                If you are planning to attend Dauji Huranga 2026 in Baldeo, make sure your temple darshan and travel planning are arranged in advance. Because when the colour begins to flow — there is no space for confusion. Only devotion.
                            </p>
                            <p className="font-bold text-2xl text-transparent bg-clip-text bg-gradient-to-r from-rose-600 to-orange-600">
                                Radhe Radhe 🙏
                            </p>
                        </div>
                    </div>

                    {/* Sidebar / Sticky Menu */}
                    <div className="hidden lg:block lg:col-span-4">
                        <div className="sticky top-32 space-y-8">
                            {/* Article Navigation */}
                            <div className="bg-white rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-stone-100">
                                <h3 className="font-bold text-xl text-stone-900 mb-6 font-serif flex items-center gap-2">
                                    <MapPin className="text-rose-500 w-5 h-5" /> Quick Navigation
                                </h3>
                                <ul className="space-y-1 font-medium text-stone-600">
                                    {[
                                        { id: 'introduction', label: 'Introduction' },
                                        { id: 'what-is-huranga', label: 'About the Ritual' },
                                        { id: 'significance', label: 'Why It Is Different' },
                                        { id: 'travel-guide', label: 'Planning Your Visit' },
                                        { id: 'what-to-expect', label: 'Expectations & Crowds' },
                                        { id: 'naman-darshan', label: 'Pilgrimage Assistance' },
                                        { id: 'faqs', label: 'FAQs' }
                                    ].map(link => (
                                        <li key={link.id}>
                                            <button
                                                onClick={() => scrollToSection(link.id)}
                                                className="text-left w-full px-4 py-2.5 rounded-xl hover:bg-rose-50 hover:text-rose-700 transition-colors flex items-center justify-between group"
                                            >
                                                {link.label}
                                                <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-rose-400" />
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            {/* Help CTA */}
                            <div className="bg-stone-900 rounded-3xl p-8 text-white relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/20 rounded-full blur-3xl transform group-hover:scale-150 transition-transform duration-1000"></div>
                                <h3 className="font-bold text-2xl mb-3 font-serif relative z-10">Need Assistance?</h3>
                                <p className="text-stone-400 mb-8 text-sm leading-relaxed relative z-10">
                                    Navigating Dauji Huranga requires precise timing and transport. Let our experts arrange your darshan.
                                </p>

                                <BookingModal
                                    isOpen={isBookingOpen}
                                    onClose={() => setIsBookingOpen(false)}
                                    type="darshan"
                                    serviceName="Dauji Huranga 2026"
                                />
                                <button
                                    onClick={() => setIsBookingOpen(true)}
                                    className="w-full bg-white text-stone-900 font-bold py-3.5 rounded-xl hover:bg-rose-50 transition-colors shadow-lg mt-2 relative z-10 cursor-pointer"
                                >
                                    Book Darshan / Request Callback
                                </button>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            <Footer />
        </div>
    );
};

export default DaujiHurangaBlog;
export default DaujiHurangaBlog;
