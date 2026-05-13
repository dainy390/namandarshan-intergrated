import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Link } from "react-router-dom";
import { ChevronRight, Waves, Clock, MapPin, Calendar, Info, HelpCircle, BookOpen, CheckCircle2, Star } from "lucide-react";
import BlogBreadcrumb from "@/components/common/BlogBreadcrumb";
import CommentSection from "@/components/common/CommentSection";
import SomnathJyotirlinga from '@/assets/blogs/twelveJyotirling/SomnathJyotirlinga.png';
import ChandraDev from '@/assets/ChandraDev.jpg';
import BaanStambh from '@/assets/BaanStambh.jpg';
const SomnathJyotrilinga = () => {
    const tableOfContents = [
        { id: "intro", title: "Introduction" },
        { id: "importance", title: "Why it is Important" },
        { id: "mythology", title: "Mythological Story" },
        { id: "spiritual-meaning", title: "Spiritual Meaning" },
        { id: "history", title: "Historical Importance" },
        { id: "architecture", title: "Architecture" },
        { id: "rituals", title: "Rituals & Aartis" },
        { id: "travel-guide", title: "Travel Guide" },
        { id: "faq", title: "Frequently Asked Questions" }
    ];

    const recentPosts = [
        { title: "Mahakaleshwar Jyotirlinga Guide", link: "/blog/mahakaleshwar-jyotirlinga-ujjain-guide" },
        { title: "Kashi Vishwanath Guide", link: "/blog/kashi-vishwanath-moksha-ganga-aarti-guide" },
        { title: "Kedarnath Temple Legend", link: "/blogs/legend-of-kedarnath" }
    ];

    const scrollToSection = (id: string) => {
        const element = document.getElementById(id);
        if (element) {
            const headerOffset = 180;
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: "smooth"
            });
        }
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <SEO
                title="Somnath Jyotirlinga – The Eternal Shrine of Lord Shiva | History & Guide"
                description="Explore Somnath Jyotirlinga in Gujarat, the first of the 12 sacred Jyotirlingas. Learn about its legendary history, architecture, darshan timings, and spiritual significance."
            />
            <Header />

            <main className="pt-36 md:pt-48 lg:pt-52 pb-12">
                <div className="container mx-auto px-4">
                    <BlogBreadcrumb
                        pageTitle="Somnath Jyotirlinga Guide"
                    />

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        {/* Left Sidebar - Table of Contents */}
                        <aside className="lg:col-span-3">
                            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-40 md:top-48 lg:top-52 border border-slate-100">
                                <h3 className="font-bold text-lg mb-4 text-slate-900 border-b pb-3 text-center">Table of Contents</h3>
                                <nav className="space-y-2">
                                    {tableOfContents.map((item) => (
                                        <button
                                            key={item.id}
                                            onClick={() => scrollToSection(item.id)}
                                            className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:text-primary hover:bg-amber-50 rounded-lg transition-colors flex items-center gap-2"
                                        >
                                            <ChevronRight className="w-3 h-3 text-amber-500" />
                                            {item.title}
                                        </button>
                                    ))}
                                </nav>
                            </div>
                        </aside>

                        {/* Main Content */}
                        <article className="lg:col-span-6">
                            <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-100">
                                {/* Title Section */}
                                <div className="p-8 md:p-10">
                                    <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-4 leading-tight">
                                        Somnath Jyotirlinga – The Eternal Shrine of Lord Shiva
                                    </h1>
                                    <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                                        <span className="flex items-center gap-1"><Calendar className="w-4 h-4 text-amber-500" /> 12 May 2026</span>
                                        <span>•</span>
                                        <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-amber-500" /> 18 min read</span>
                                        <span>•</span>
                                        <span className="flex items-center gap-1"><Waves className="w-4 h-4 text-amber-500" /> Gujarat Guide</span>
                                    </div>
                                </div>

                                {/* Hero Image */}
                                <div className="relative">
                                    <div className="aspect-[16/9] bg-slate-100 flex items-center justify-center overflow-hidden border-b border-slate-100 group">
                                        <img
                                            src={SomnathJyotirlinga}
                                            alt="Somnath Jyotirlinga Temple Gujarat"
                                            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                                        />
                                    </div>
                                    <div className="absolute top-4 left-4">
                                        <span className="bg-amber-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg">
                                            First Jyotirlinga
                                        </span>
                                    </div>
                                </div>

                                {/* Content Section */}
                                <div className="p-8 md:p-10 space-y-8 text-lg leading-relaxed text-slate-700">
                                    <section id="intro">
                                        <p className="lead text-xl font-medium text-slate-900 mb-6 italic border-l-4 border-amber-500 pl-6">
                                            "Somnath Jyotirlinga is considered the first and one of the most sacred among the 12 Jyotirlingas of Lord Shiva. It stands gracefully on the shores of the Arabian Sea, symbolizing eternal faith and resilience."
                                        </p>
                                        <p>
                                            Somnath Jyotirlinga is considered the first and one of the most sacred among the 12 Jyotirlingas of Lord Shiva. Located in Prabhas Patan near Veraval in Gujarat, this divine temple stands gracefully on the shores of the Arabian Sea and symbolizes eternal faith, devotion, and spiritual strength.
                                        </p>
                                        <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 my-6">
                                            <p className="font-bold text-amber-900 mb-2">Meaning of "Somnath":</p>
                                            <p className="text-sm italic text-slate-700">
                                                The word “Somnath” means “Lord of the Moon.” According to Hindu scriptures, the Moon God Chandra worshipped Lord Shiva here to free himself from a powerful curse.
                                            </p>
                                        </div>
                                        <p>
                                            For centuries, Somnath Temple has remained one of the most important pilgrimage destinations for devotees of Lord Shiva. Despite repeated invasions and destruction throughout history, the temple was rebuilt again and again, making it a timeless symbol of resilience.
                                        </p>
                                    </section>

                                    <hr className="my-8 border-slate-100" />

                                    <section id="importance">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display flex items-center gap-2">
                                            <Info className="w-8 h-8 text-amber-500" /> Why Somnath Jyotirlinga is So Important
                                        </h2>
                                        <p>
                                            Somnath holds immense spiritual significance as the foremost and most ancient shrine. Devotees believe that visiting Somnath Temple helps:
                                        </p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                                            {[
                                                "Remove negative energies",
                                                "Bring peace and prosperity",
                                                "Strengthen spiritual awareness",
                                                "Fulfill sincere wishes",
                                                "Grant divine blessings of Lord Shiva",
                                                "Liberation from negative karmas"
                                            ].map((item, index) => (
                                                <div key={index} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                                                    <CheckCircle2 className="w-5 h-5 text-amber-500 flex-shrink-0" />
                                                    <span className="text-sm font-medium text-slate-800">{item}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </section>

                                    <section id="mythology">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display">The Mythological Story of Somnath</h2>
                                        <div className="space-y-4">
                                            <h3 className="text-xl font-bold text-slate-800">The Curse of Daksha Prajapati</h3>
                                            <p>
                                                According to the Shiva Purana, Chandra Dev (the Moon God) was married to the 27 daughters of King Daksha Prajapati. However, Chandra loved only one wife, Rohini, more than the others. Angered by this favoritism, Daksha cursed him to gradually lose his brightness.
                                            </p>
                                            <div className="my-8 aspect-video bg-slate-50 rounded-2xl overflow-hidden border border-slate-100 shadow-lg group relative">
                                                <img 
                                                    src={ChandraDev} 
                                                    alt="Chandra Dev Moon God Penance" 
                                                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700" 
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                                                    <p className="text-white text-sm font-medium italic">Chandra Dev (the Moon God) performing intense penance to worship Lord Shiva.</p>
                                                </div>
                                            </div>
                                            <h3 className="text-xl font-bold text-slate-800">Lord Shiva Blesses Chandra</h3>
                                            <p>
                                                Chandra came to Prabhas Kshetra and began intense penance. Pleased with his devotion, Lord Shiva appeared as a radiant Jyotirlinga. He partially removed the curse, declaring that the moon would wax and wane every month—the origin of the lunar cycle. Out of gratitude, Chandra established this grand temple.
                                            </p>
                                        </div>
                                    </section>

                                    <hr className="my-8 border-slate-100" />

                                    <section id="spiritual-meaning">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display flex items-center gap-2">
                                            <Info className="w-8 h-8 text-amber-500" /> Spiritual Meaning
                                        </h2>
                                        <ul className="space-y-3">
                                            <li className="flex gap-3"><span className="text-amber-500 font-bold">•</span> <strong>Victory of devotion over suffering:</strong> Chandra's penance shows the power of faith.</li>
                                            <li className="flex gap-3"><span className="text-amber-500 font-bold">•</span> <strong>Restoration of balance:</strong> The waxing and waning moon teaches humility.</li>
                                            <li className="flex gap-3"><span className="text-amber-500 font-bold">•</span> <strong>Eternal Presence:</strong> Somnath represents the infinite light of consciousness.</li>
                                        </ul>
                                    </section>

                                    <section id="history">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display">Historical Importance & Resilience</h2>
                                        <p>
                                            Somnath Temple is a powerful symbol of India’s spiritual and cultural resilience. It has been destroyed and rebuilt multiple times.
                                        </p>
                                        <div className="bg-slate-900 p-8 rounded-3xl text-white my-8 shadow-2xl">
                                            <h4 className="text-amber-400 font-bold mb-4 uppercase tracking-widest text-xs">Invasions and Reconstruction</h4>
                                            <p className="text-sm text-slate-300 mb-4">
                                                The most famous invasion took place in 1025 CE by Mahmud of Ghazni. However, the temple was always rebuilt by Hindu kings.
                                            </p>
                                            <p className="text-sm text-slate-300">
                                                The current temple was reconstructed after India’s independence under the leadership of <strong>Sardar Vallabhbhai Patel</strong>.
                                            </p>
                                        </div>
                                    </section>

                                    <section id="architecture">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display">Architecture of Somnath Temple</h2>
                                        <p>
                                            Built in the <strong>Chalukya style</strong>, the temple features beautiful stone carvings and an intricately designed shikhara (spire) rising to 155 feet.
                                        </p>
                                        <div className="my-8 aspect-video bg-slate-100 rounded-3xl overflow-hidden border border-slate-100 shadow-xl group relative">
                                            <img 
                                                src={BaanStambh} 
                                                alt="Baan Stambh (Arrow Pillar) at Somnath Temple" 
                                                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700" 
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                                                <p className="text-white text-sm font-medium italic">The legendary Baan Stambh (Arrow Pillar) pointing directly to Antarctica without any landmass in between.</p>
                                            </div>
                                        </div>
                                        <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
                                            <h4 className="font-bold text-amber-900 mb-2">Arrow Pillar (Baan Stambh)</h4>
                                            <p className="text-sm">
                                                A unique pillar stating there is no landmass between the Somnath seashore and Antarctica in a straight line.
                                            </p>
                                        </div>
                                    </section>

                                    <section id="rituals">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display flex items-center gap-2">
                                            <Clock className="w-8 h-8 text-amber-500" /> Important Rituals and Aartis
                                        </h2>
                                        <p>Daily Aartis (Mangala, Noon, and Evening) create a deeply meditative atmosphere with the sound of ocean waves and Vedic chants.</p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                                <h5 className="font-bold text-slate-900 mb-1">Rudrabhishek</h5>
                                                <p className="text-xs text-slate-600">Bathing the Jyotirlinga with milk, honey, and Bilva leaves to purify the mind.</p>
                                            </div>
                                            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                                <h5 className="font-bold text-slate-900 mb-1">Mahashivratri</h5>
                                                <p className="text-xs text-slate-600">Celebrated with grand night-long worship and thousands of pilgrims.</p>
                                            </div>
                                        </div>
                                    </section>

                                    <section id="travel-guide">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display flex items-center gap-2">
                                            <MapPin className="w-8 h-8 text-amber-500" /> Travel Guide
                                        </h2>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                                                <h3 className="font-bold text-slate-900 mb-4">Best Time to Visit</h3>
                                                <p className="text-sm"><strong>October to March:</strong> Pleasant weather. <br /><strong>Shravan Month:</strong> Spiritually significant but crowded.</p>
                                            </div>
                                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                                                <h3 className="font-bold text-slate-900 mb-4">How to Reach</h3>
                                                <ul className="text-sm space-y-2">
                                                    <li><strong>Air:</strong> Diu or Rajkot Airport</li>
                                                    <li><strong>Train:</strong> Veraval Railway Station</li>
                                                    <li><strong>Road:</strong> Well connected to Dwarka and Ahmedabad</li>
                                                </ul>
                                            </div>
                                        </div>
                                    </section>

                                    <section id="faq">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display flex items-center gap-2">
                                            <HelpCircle className="w-8 h-8 text-amber-500" /> Frequently Asked Questions
                                        </h2>
                                        <div className="space-y-6">
                                            {[
                                                { q: "Where is Somnath Jyotirlinga located?", a: "Somnath Jyotirlinga is located in Prabhas Patan near Veraval in Gujarat." },
                                                { q: "Why is Somnath called the first Jyotirlinga?", a: "It is believed to be the first place where Lord Shiva manifested as a Jyotirlinga." },
                                                { q: "What is the meaning of Somnath?", a: "Somnath means 'Lord of the Moon'." },
                                                { q: "Which sea is near Somnath Temple?", a: "The temple is located right on the shores of the Arabian Sea." }
                                            ].map((faq, i) => (
                                                <div key={i} className="border-b border-slate-100 pb-4">
                                                    <h3 className="font-bold text-slate-800 mb-2">{faq.q}</h3>
                                                    <p className="text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </section>

                                    <section className="bg-gradient-to-br from-amber-600 to-orange-700 rounded-3xl p-8 text-white shadow-xl text-center">
                                        <h3 className="text-3xl font-bold mb-4 font-display">Plan Your Somnath Yatra</h3>
                                        <p className="text-lg mb-8 opacity-90 max-w-xl mx-auto italic">
                                            "Experience the divine energy of the First Jyotirlinga with complete pilgrimage support from Naman Darshan."
                                        </p>
                                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                            <Link
                                                to="/darshan"
                                                className="inline-block bg-white text-amber-600 font-bold text-lg px-8 py-3 rounded-full shadow-lg hover:bg-slate-100 transition-all transform hover:-translate-y-1"
                                            >
                                                Plan Your Pilgrimage
                                            </Link>
                                            <a href="https://wa.me/919311973199" target="_blank" rel="noopener noreferrer" className="inline-block bg-green-500 text-white font-bold text-lg px-8 py-3 rounded-full shadow-lg hover:bg-green-600 transition-all transform hover:-translate-y-1">
                                                WhatsApp Support
                                            </a>
                                        </div>
                                    </section>

                                    <p className="text-center font-bold text-amber-600 mt-8 mb-8 bg-amber-50 py-4 rounded-xl border border-amber-100 flex items-center justify-center gap-2 italic">
                                        Jai Somnath! 🙏🕉️ हर हर महादेव!
                                    </p>
                                </div>
                            </div>
                            <CommentSection />
                        </article>

                        {/* Right Sidebar */}
                        <aside className="lg:col-span-3">
                            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-40 md:top-48 lg:top-52 border border-slate-100 flex flex-col gap-8">
                                <div>
                                    <h3 className="font-bold text-lg mb-4 bg-amber-600 text-white px-4 py-3 -mx-6 -mt-6 rounded-t-xl text-center">Important Info</h3>
                                    <div className="space-y-4 mt-6 text-sm">
                                        <div className="p-3 bg-amber-50 rounded-lg flex justify-between items-center font-medium">
                                            <span>First Jyotirlinga</span>
                                            <span className="text-amber-700">Somnath</span>
                                        </div>
                                        <div className="p-3 bg-amber-50 rounded-lg flex justify-between items-center font-medium">
                                            <span>Location</span>
                                            <span className="text-amber-700">Veraval, Gujarat</span>
                                        </div>
                                        <div className="p-3 bg-amber-50 rounded-lg flex justify-between items-center font-medium">
                                            <span>Sea</span>
                                            <span className="text-amber-700">Arabian Sea</span>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="font-bold text-lg mb-4 border-b pb-2 text-slate-800">Recent Blogs</h3>
                                    <div className="space-y-4 text-xs font-medium">
                                        {recentPosts.map((post, i) => (
                                            <Link key={i} to={post.link} className="block hover:text-amber-600 transition-colors">{post.title}</Link>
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

export default SomnathJyotrilinga;
