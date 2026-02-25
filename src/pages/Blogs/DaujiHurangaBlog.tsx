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
            <Footer />
        </div>
    );
};

export default DaujiHurangaBlog;