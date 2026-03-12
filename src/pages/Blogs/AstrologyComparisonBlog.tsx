import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ChevronRight, Home, Sparkles, Moon, Sun } from "lucide-react";
import blogImage from "@/assets/blogs/vedic-vs-western-astrology.jpg";
import CommentSection from "@/components/common/CommentSection";

import { ShareGuide } from "@/components/common/ShareGuide";
import CommentSection from "@/components/common/CommentSection";

const blogImage = "/assets/vedic-vs-western-astrology.jpg";

const AstrologyComparisonBlog = () => {
    const tableOfContents = [
        { id: "intro", title: "Introduction" },
        { id: "what-is-vedic", title: "What Is Vedic Astrology?" },
        { id: "what-is-western", title: "What Is Western Astrology?" },
        { id: "zodiac-difference", title: "Sidereal vs Tropical Zodiac" },
        { id: "prediction-methods", title: "Prediction Methods Compared" },
        { id: "destiny-vs-psychology", title: "Destiny vs Psychology" },
        { id: "accuracy", title: "Which System Is More Accurate?" },
        { id: "sign-change", title: "Why Your Zodiac Sign Changes" },
        { id: "faq", title: "Frequently Asked Questions" }
    ];

    const recentPosts = [
        { title: "Dauji Huranga 2026 Guide", link: "/blog/dauji-huranga-baldeo-guide" },
        { title: "Phalen Gaon Fire Holi", link: "/blog/phalen-gaon-fire-holi-guide" },
        { title: "Gokul Chhadimar Holi", link: "/blog/chhadimar-holi-gokul-guide" }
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
        "headline": "Vedic vs Western Astrology — Understanding the Real Difference",
        "description": "Learn the real difference between Vedic and Western astrology including zodiac systems, prediction techniques, and accuracy comparison.",
        "author": { "@type": "Person", "name": "Naman Darshan" },
        "publisher": { "@type": "Organization", "name": "Naman Darshan" },
        "datePublished": "2026-02-27",
        "mainEntityOfPage": { "@type": "WebPage", "@id": "https://namandarshan.com/blog/vedic-vs-western-astrology-difference" }
    };

    const faqSchema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {
                "@type": "Question",
                "name": "What is the difference between Vedic and Western astrology?",
                "acceptedAnswer": { "@type": "Answer", "text": "Vedic astrology uses the Sidereal zodiac based on actual constellations, while Western astrology uses the Tropical zodiac based on seasonal positions." }
            },
            {
                "@type": "Question",
                "name": "Which astrology is more accurate?",
                "acceptedAnswer": { "@type": "Answer", "text": "Accuracy depends more on the astrologer's skill than the system. Vedic astrology is often preferred for predictions, while Western astrology is popular for personality analysis." }
            },
            {
                "@type": "Question",
                "name": "Why does my zodiac sign change in Vedic astrology?",
                "acceptedAnswer": { "@type": "Answer", "text": "This happens because Vedic astrology uses the Sidereal zodiac, which differs by about 23–24 degrees from the Tropical zodiac used in Western astrology." }
            }
        ]
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

            <SEO
                title="Vedic vs Western Astrology — Real Difference Explained Simply"
                keywords={["Vedic vs Western astrology", "sidereal vs tropical zodiac", "Jyotish vs Western", "astrology accuracy"]}
                description="Discover the real difference between Vedic and Western astrology, including zodiac systems, prediction methods, and accuracy comparison explained clearly."
            />
            <Header />
            <main className="pt-32 pb-16">
                <div className="container mx-auto px-4">
                    {/* Breadcrumbs */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Link to="/" className="hover:text-primary flex items-center gap-1"><Home className="w-4 h-4" /> Home</Link>
                            <ChevronRight className="w-4 h-4" />
                            <Link to="/blog" className="hover:text-primary">Blog</Link>
                            <ChevronRight className="w-4 h-4" />
                            <span className="text-primary font-medium truncate">Vedic vs Western Astrology</span>
                        </div>
                        <ShareGuide />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        {/* Left Sidebar - Guide Content TOC */}
                        <aside className="lg:col-span-3">
                            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-36 border border-slate-100">
                                <h3 className="font-bold text-lg mb-4 text-slate-900 border-b pb-3 text-primary">Guide Content</h3>
                                <nav className="space-y-2">
                                    {tableOfContents.map((item) => (
                                        <button
                                            key={item.id}
                                            onClick={() => scrollToSection(item.id)}
                                            className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:text-primary hover:bg-orange-50 rounded-lg transition-colors flex items-center gap-2"
                                        >
                                            <Sparkles className="w-3 h-3 text-orange-500 shrink-0" />
                                            {item.title}
                                        </button>
                                    ))}
                                </nav>
                            </div>
                        </aside>

                        {/* Main Article */}
                        <article className="lg:col-span-6">
                            <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-100">
                                <div className="p-8 md:p-10">
                                    <div className="inline-block bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-semibold mb-4">
                                        Astrology Guide
                                    </div>
                                    <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-6 leading-tight">
                                        Vedic vs Western Astrology: Understanding the Real Difference
                                    </h1>

                                    <div className="flex items-center gap-4 text-sm text-slate-600 mb-8">
                                        <span>📅 27 February 2026</span>
                                        <span>•</span>
                                        <span>12 min read</span>
                                    </div>

                                    <div className="bg-slate-50 border-l-4 border-primary p-4 mb-8">
                                        <p className="text-slate-700 font-medium italic">
                                            <strong>Key Takeaway:</strong> The core distinction lies in the zodiac systems. Western astrology follows the Tropical zodiac (seasonal), while Vedic astrology uses the Sidereal zodiac (fixed stars), creating a 23–24 degree difference.
                                        </p>
                                    </div>
                                </div>

                                <div className="w-full h-64 md:h-96 bg-slate-200">
                                    <img src={blogImage} alt="Vedic and Western Astrology Systems" className="w-full h-full object-cover" />
                                    <img src={blogImage} alt="Vedic and Western Astrology Systems" className="w-full h-full object-top" />
                                </div>

                                <div className="p-8 md:p-10 space-y-8 text-lg leading-relaxed text-slate-700">
                                    <section id="intro">
                                        <p>
                                            Astrology is much more than just a morning newspaper column. It is an ancient map of human potential. However, as seekers go deeper, they often encounter two distinct paths: <strong>Vedic (Jyotish)</strong> and <strong>Western</strong>. While both use the same twelve signs and planets, their calculations and philosophies differ significantly. Let's break down the <strong>Vedic vs Western astrology</strong> debate to help you find the system that resonates most with your journey.
                                        </p>
                                    </section>

                                    <section id="what-is-vedic" className="space-y-4 bg-slate-50 p-6 rounded-xl">
                                        <h2 className="text-3xl font-bold text-gray-900 font-display">What Is Vedic Astrology?</h2>
                                        <p>
                                            Vedic Astrology, or <strong>Jyotish Shastra</strong> (The Science of Light), traces its roots back over 5,000 years to the ancient Indian Vedas. It is built on the law of karma, suggesting that your birth chart is a snapshot of your soul's past actions and future potential.
                                        </p>
                                        <ul className="list-disc pl-6 space-y-2">
                                            <li><strong>Karmic Focus:</strong> It emphasizes why things happen based on spiritual debts and lessons.</li>
                                            <li><strong>Lunar Emphasis:</strong> While Western astrology prioritizes the Sun, Vedic astrology places more importance on the Moon and the Nakshatras (Lunar Mansions).</li>
                                            <li><strong>Remedies:</strong> It offers practical tools like mantras, gemstones, and rituals to balance planetary energies.</li>
                                        </ul>
                                    </section>

                                    <section id="what-is-western" className="space-y-4">
                                        <h2 className="text-3xl font-bold text-gray-900 font-display">What Is Western Astrology?</h2>
                                        <p>
                                            Western astrology evolved from Hellenistic origins and has modern additions from Jungian psychology. In the 20th century, it shifted focus from "fated events" to "psychological growth."
                                        </p>
                                        <ul className="list-disc pl-6 space-y-2">
                                            <li><strong>Solar Focus:</strong> The Sun sign represents the core identity and ego, forming the basis of "Sun-sign horoscopes."</li>
                                            <li><strong>Psychological Clarity:</strong> It excels at explaining <em>why</em> you feel a certain way or your personality dynamics.</li>
                                            <li><strong>Outer Planets:</strong> It heavily integrates Uranus, Neptune, and Pluto, whereas traditional Vedic astrology focuses on the seven visible planets and the nodes (Rahu/Ketu).</li>
                                        </ul>
                                    </section>

                                    <section id="zodiac-difference" className="bg-orange-50 p-6 rounded-xl border border-orange-100">
                                        <h2 className="text-3xl font-bold text-orange-900 mb-4 font-display">Sidereal vs Tropical Zodiac</h2>
                                        <p className="mb-4">
                                            This is the "technical rift." Because of the Earth’s axial precession (a slow wobble), the positions of the stars shift slightly relative to our seasons over thousands of years.
                                            This is the "technical rift." Because of the Earth's axial precession (a slow wobble), the positions of the stars shift slightly relative to our seasons over thousands of years.
                                        </p>
                                        <ul className="space-y-4">
                                            <li className="flex gap-3">
                                                <div className="shrink-0 w-6 h-6 rounded-full bg-orange-200 text-orange-700 flex items-center justify-center font-bold text-sm mt-1">1</div>
                                                <p><strong>Western (Tropical):</strong> Fixed to the Spring Equinox. 0° Aries always starts on March 21st, regardless of where the actual stars are.</p>
                                            </li>
                                            <li className="flex gap-3">
                                                <div className="shrink-0 w-6 h-6 rounded-full bg-orange-200 text-orange-700 flex items-center justify-center font-bold text-sm mt-1">2</div>
                                                <p><strong>Vedic (Sidereal):</strong> Fixed to the actual constellations. It accounts for the shift (Ayanamsa), which is currently about 24 degrees. This is why your Vedic sign is likely one sign "back" from your Western sign.</p>
                                            </li>
                                        </ul>
                                    </section>

                                    <section id="prediction-methods" className="space-y-4">
                                        <h2 className="text-3xl font-bold text-gray-900 mb-4 font-display">Prediction Methods Compared</h2>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="p-6 border border-slate-200 rounded-xl bg-white shadow-sm">
                                                <h4 className="font-bold text-xl mb-3 flex items-center gap-2 text-indigo-700"><Moon className="w-5 h-5" /> Vedic Dashas</h4>
                                                <p className="text-sm">The <strong>Vimshottari Dasha</strong> system is unique to Vedic astrology. It divides your life into planetary mathematical cycles, allowing for precise timing of wealth, health, or career shifts.</p>
                                            </div>
                                            <div className="p-6 border border-slate-200 rounded-xl bg-white shadow-sm">
                                                <h4 className="font-bold text-xl mb-3 flex items-center gap-2 text-orange-600"><Sun className="w-5 h-5" /> Western Transits</h4>
                                                <p className="text-sm">Primarily uses <strong>Transits and Progressions</strong>. It looks at where planets are <em>now</em> in relation to where they were at your birth to describe current life "moods" and growth phases.</p>
                                            </div>
                                        </div>
                                    </section>

                                    <section id="destiny-vs-psychology" className="space-y-4">
                                        <h2 className="text-3xl font-bold text-gray-900 font-display">Destiny vs Psychology</h2>
                                        <p>
                                            If you want to know <strong>"Will I get this job?"</strong> or <strong>"When will I meet my spouse?"</strong>, Vedic astrology's event-based framework is often incredibly accurate.
                                        </p>
                                        <p>
                                            If you want to understand <strong>"How do I process trauma?"</strong> or <strong>"What kind of partner fulfills my emotional needs?"</strong>, Western astrology's psychological nuance offers deep introspection.
                                        </p>
                                    </section>

                                    <section id="accuracy" className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                                        <h2 className="text-3xl font-bold text-gray-900 mb-4 font-display">Which Astrology System Is More Accurate?</h2>
                                        <p>
                                            Accuracy is subjective. Vedic astrology is widely regarded as more mathematically complex and better for <strong>concrete life predictions</strong>. Western astrology is more accessible and better for <strong>personal empowerment and self-discovery</strong>.
                                        </p>
                                        <p className="mt-2 text-sm italic">Pro Tip: Many modern astrologers use a hybrid approach, using Vedic for timing and Western for character analysis.</p>
                                    </section>

                                    <section id="sign-change" className="space-y-4">
                                        <h2 className="text-3xl font-bold text-gray-900 font-display">Why Your Zodiac Sign Changes</h2>
                                        <p>
                                            Many people are shocked to find they are a "Leo" in Western and a "Cancer" in Vedic. This isn't a mistake—it's just a different lens. If you look at the sky with a telescope today, the Sun is actually in the constellation Vedic astrology says it is. Western astrology uses the seasonal position of the Sun as a symbolic marker.
                                        </p>
                                    </section>

                                    <section id="faq" className="space-y-6">
                                        <h2 className="text-3xl font-bold text-gray-900 font-display">Frequently Asked Questions</h2>
                                        <div className="divide-y divide-slate-100">
                                            <div className="py-4">
                                                <h3 className="font-bold text-lg text-slate-900">1. Why is my Vedic sign different?</h3>
                                                <p className="text-slate-600 mt-2 text-base">Vedic astrology accounts for the precession of the equinoxes. This creates a ~24-degree difference, often shifting your sign one position backward.</p>
                                            </div>
                                            <div className="py-4">
                                                <h3 className="font-bold text-lg text-slate-900">2. Is Jyotish the same as Vedic astrology?</h3>
                                                <p className="text-slate-600 mt-2 text-base">Yes. Jyotish is the Sanskrit term meaning "science of light," which is what we commonly call Vedic astrology today.</p>
                                            </div>
                                            <div className="py-4">
                                                <h3 className="font-bold text-lg text-slate-900">3. Which system is better for marriage matching?</h3>
                                                <p className="text-slate-600 mt-2 text-base">Vedic astrology's "Ashta Koota" (36-point matching) system is historically the most detailed for assessing long-term compatibility.</p>
                                            </div>
                                        </div>
                                    </section>

                                    <section className="bg-gradient-to-br from-primary to-orange-600 rounded-2xl p-8 text-white shadow-xl text-center">
                                        <h3 className="text-3xl font-bold mb-4">Uncover Your Divine Map</h3>
                                        <p className="text-lg mb-8 opacity-95 max-w-xl mx-auto">
                                            Every chart is a conversation between you and the universe. Our expert Vedic and Western astrologers can help you translate that language.
                                        </p>
                                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                            <Link to="/contact">
                                                <Button size="lg" className="bg-white text-primary hover:bg-orange-50 font-bold px-8 py-6 text-lg rounded-xl">
                                                    Book a Consultation
                                                </Button>
                                            </Link>
                                            <Link to="/astro-naman">
                                                <Button size="lg" className="bg-white text-primary hover:bg-orange-50 font-bold px-8 py-6 text-lg rounded-xl">
                                                    Explore Our Services
                                                </Button>
                                            </Link>
                                        </div>
                                    </section>
                                </div>
                            </div>
                            <CommentSection />
                        </article>

                        <aside className="lg:col-span-3">
                            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-36 border border-slate-100">
                                <h3 className="font-bold text-lg mb-4 text-slate-900 bg-primary text-white px-4 py-3 -mx-6 -mt-6 rounded-t-xl">Latest Insights</h3>
                                <div className="space-y-4 mt-6">
                                    {recentPosts.map((post, index) => (
                                        <Link key={index} to={post.link} className="block p-3 hover:bg-orange-50 rounded-lg border-b last:border-0 border-slate-100 group transition-all">
                                            <p className="text-sm font-medium text-slate-800 group-hover:text-primary transition-colors">{post.title}</p>
                                        </Link>
                                    ))}
                        {/* Right Sidebar - Latest Insights */}
                        <aside className="lg:col-span-3">
                            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-36 border border-slate-100 flex flex-col gap-8">
                                <div>
                                    <h3 className="font-bold text-lg mb-4 bg-primary text-white px-4 py-3 -mx-6 -mt-6 rounded-t-xl">Latest Insights</h3>
                                    <div className="space-y-4 mt-6">
                                        {recentPosts.map((post, index) => (
                                            <Link key={index} to={post.link} className="block p-3 hover:bg-orange-50 rounded-lg border-b last:border-0 border-slate-100 group transition-all">
                                                <p className="text-sm font-medium text-slate-800 group-hover:text-primary transition-colors">{post.title}</p>
                                            </Link>
                                        ))}
                                    </div>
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

export default AstrologyComparisonBlog;