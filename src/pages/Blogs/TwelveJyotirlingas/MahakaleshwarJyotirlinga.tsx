import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Link } from "react-router-dom";
import { ChevronRight, Flame, Clock, MapPin, Calendar, Info, HelpCircle, BookOpen, CheckCircle2, Star } from "lucide-react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import BlogBreadcrumb from "@/components/common/BlogBreadcrumb";
import CommentSection from "@/components/common/CommentSection";
import LeadForm from "@/components/common/LeadForm";
import mahakalImage from "@/assets/blogs/twelveJyotirling/MahakaleshwarJyotirlinga.png";
import LordShivavsDushan from "@/assets/LordShivavsDushan.jpg"
import Mahakaleshwar_TempleUjjain from "@/assets/Mahakaleshwar_TempleUjjain.jpg"
import mahakalArchitectureImage from "@/assets/blogs/twelveJyotirling/MahakaleshwarJyotirlinga.png"

const MahakaleshwarJyotirlinga = () => {
    const tableOfContents = [
        { id: "intro", title: "Introduction" },
        { id: "importance", title: "Why it is Important" },
        { id: "legend", title: "Divine Legend" },
        { id: "spiritual-meaning", title: "Spiritual Meaning" },
        { id: "historical", title: "Historical Importance" },
        { id: "south-facing", title: "The South-Facing Mystery" },
        { id: "bhasma-aarti", title: "Sacred Bhasma Aarti" },
        { id: "architecture", title: "Temple Architecture" },
        { id: "ujjain-energy", title: "Spiritual Energy of Ujjain" },
        { id: "rituals", title: "Rituals & Festivals" },
        { id: "nearby", title: "Nearby Attractions" },
        { id: "travel-guide", title: "Travel Guide" },
        { id: "spiritual-benefits", title: "Spiritual Benefits" },
        { id: "conclusion", title: "Conclusion" },
        { id: "faq", title: "Frequently Asked Questions" }
    ];

    const recentPosts = [
        { title: "Trimbakeshwar Jyotirlinga Guide", link: "/blog/trimbakeshwar-jyotirlinga-nashik-guide" },
        { title: "Somnath Jyotirlinga Guide", link: "/blog/somnath-jyotirlinga-gujarat-guide" },
        { title: "Kashi Vishwanath Guide", link: "/blog/kashi-vishwanath-moksha-ganga-aarti-guide" }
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
                title="Mahakaleshwar Jyotirlinga Ujjain – History, Bhasma Aarti, Darshan & Travel Guide"
                description="Explore Mahakaleshwar Jyotirlinga in Ujjain, one of the 12 sacred Jyotirlingas of Lord Shiva. Learn about Bhasma Aarti, temple history, darshan timings, and spiritual significance."
            />
            <Header />

            <main className="pt-36 md:pt-48 lg:pt-52 pb-12">
                <div className="container mx-auto px-4">
                    <BlogBreadcrumb
                        pageTitle="Mahakaleshwar Jyotirlinga Guide"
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
                                        Mahakaleshwar Jyotirlinga – The Eternal Lord of Time and Death
                                    </h1>
                                    <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                                        <span className="flex items-center gap-1"><Calendar className="w-4 h-4 text-amber-500" /> 12 May 2026</span>
                                        <span>•</span>
                                        <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-amber-500" /> 15 min read</span>
                                        <span>•</span>
                                        <span className="flex items-center gap-1"><Flame className="w-4 h-4 text-amber-500" /> Jyotirlinga Guide</span>
                                    </div>
                                </div>

                                {/* Hero Image */}
                                <div className="relative">
                                    <div className="aspect-[16/9] bg-slate-100 flex items-center justify-center overflow-hidden border-b border-slate-100 group">
                                        <img
                                            src={mahakalImage}
                                            alt="Mahakaleshwar Jyotirlinga Temple"
                                            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                                        />
                                    </div>
                                    <div className="absolute top-4 left-4">
                                        <span className="bg-amber-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg">
                                            Sacred Jyotirlinga
                                        </span>
                                    </div>
                                </div>

                                {/* Content Section */}
                                <div className="p-8 md:p-10 space-y-8 text-lg leading-relaxed text-slate-700">
                                    <section id="intro">
                                        <p className="lead text-xl font-medium text-slate-900 mb-6 italic border-l-4 border-amber-500 pl-6">
                                            "Mahakaleshwar Jyotirlinga is one of the most powerful and spiritually revered among the 12 Jyotirlingas of Lord Shiva. Located in the ancient city of Ujjain, it stands as the eternal ruler of Time."
                                        </p>
                                        <p>
                                            Mahakaleshwar Jyotirlinga is one of the most powerful and spiritually revered among the 12 Jyotirlingas of Lord Shiva. Located in the ancient city of Ujjain in Madhya Pradesh, this sacred temple stands on the banks of the holy Kshipra River and attracts millions of devotees every year.
                                        </p>
                                        <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 my-6">
                                            <p className="font-bold text-amber-900 mb-2">The word “Mahakaleshwar” comes from two Sanskrit words:</p>
                                            <ul className="list-disc pl-6 space-y-2 text-sm text-slate-700">
                                                <li><span className="font-bold">Maha</span> – meaning great</li>
                                                <li><span className="font-bold">Kala</span> – meaning time or death</li>
                                            </ul>
                                            <p className="mt-3 text-sm italic text-slate-600">Thus, Mahakaleshwar refers to the “Great Lord of Time and Death.”</p>
                                        </div>
                                        <p>
                                            Lord Shiva in this form is believed to govern time, destiny, destruction, and liberation. Devotees worship Mahakaleshwar to seek protection from fear, untimely death, negative energies, and suffering.
                                        </p>
                                    </section>

                                    <hr className="my-8 border-slate-100" />

                                    <section id="importance">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display flex items-center gap-2">
                                            <Info className="w-8 h-8 text-amber-500" /> Why Mahakaleshwar Jyotirlinga is So Important
                                        </h2>
                                        <p>
                                            Mahakaleshwar Jyotirlinga is regarded as one of the most spiritually intense Shiva temples in India. Devotees believe that worshipping Lord Mahakal helps:
                                        </p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                                            {["Protect from untimely death", "Remove fear and negativity", "Destroy evil influences", "Grant inner strength and courage", "Bring spiritual awakening", "Help attain liberation (moksha)"].map((item, index) => (
                                                <div key={index} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 transition-hover hover:border-amber-200">
                                                    <CheckCircle2 className="w-5 h-5 text-amber-500 flex-shrink-0" />
                                                    <span className="text-sm font-medium text-slate-800">{item}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </section>

                                    <section id="legend">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display">The Divine Story Behind Mahakaleshwar</h2>
                                        <div className="space-y-4">
                                            <h3 className="text-xl font-bold text-slate-800">The Devoted Brahmin Family of Ujjain</h3>
                                            <p>
                                                Long ago, in the holy city of Ujjain, there lived a deeply devoted Brahmin named <strong>Vedapriya</strong>. He and his four sons were sincere devotees of Lord Shiva and spent their lives performing prayers, rituals, and meditation. At the same time, a powerful demon named <strong>Dushan</strong> began terrorizing the region. Dushan hated religious practices and ordered the people to stop worshipping Lord Shiva. However, Vedapriya and his sons refused to abandon their devotion.
                                            </p>
                                            <div className="my-8 aspect-[16/9] bg-slate-50 rounded-2xl overflow-hidden border border-slate-100 shadow-lg group">
                                                <img
                                                    src={LordShivavsDushan}
                                                    alt="Lord Shiva destroying demon Dushan"
                                                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                                                />
                                                <div className="absolute bottom-4 left-4 right-4 bg-black/40 backdrop-blur-md p-3 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                    <p className="text-white text-xs font-medium text-center italic">Lord Shiva appearing as Mahakal to destroy Dushan</p>
                                                </div>
                                            </div>
                                            <h3 className="text-xl font-bold text-slate-800">Lord Shiva Appears as Mahakal</h3>
                                            <p>
                                                Enraged by their faith, Dushan attacked the Brahmin family. At that moment, the earth trembled and a brilliant pillar of divine light emerged. From this energy appeared Lord Shiva in his fierce Mahakal form. With a terrifying roar, Lord Shiva destroyed the demon instantly and protected his devotees.
                                            </p>
                                            <div className="bg-amber-50 border-l-4 border-amber-500 p-5 rounded-r-2xl mt-4">
                                                <p className="text-slate-700 text-sm leading-relaxed">
                                                    The people of Ujjain were overwhelmed by this divine miracle. They requested Lord Shiva to <strong>remain there permanently</strong> and continue protecting the city from evil forces. Accepting their prayers, Lord Shiva manifested himself as <strong>Mahakaleshwar Jyotirlinga</strong>. Since then, Ujjain has remained under the divine protection of Lord Mahakal.
                                                </p>
                                            </div>
                                        </div>
                                    </section>

                                    <hr className="my-8 border-slate-100" />

                                    <section id="spiritual-meaning">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display">Spiritual Meaning of Mahakaleshwar</h2>
                                        <p>
                                            Mahakaleshwar represents the eternal truth that time eventually destroys all worldly attachments. The energy of Mahakal teaches devotees to live with awareness, humility, and spiritual focus.
                                        </p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                                            {[
                                                { icon: "⚔️", title: "Victory over Fear & Death", desc: "Lord Mahakal grants fearlessness and courage to face all obstacles in life." },
                                                { icon: "🔥", title: "Destruction of Ego & Negativity", desc: "The fierce form of Mahakal dissolves pride, ego, and all negative energies." },
                                                { icon: "✨", title: "Eternal Nature of the Soul", desc: "Devotees are reminded that the soul is everlasting while the material world is temporary." },
                                                { icon: "🙏", title: "Power of Devotion & Surrender", desc: "True surrender to Mahakal brings spiritual awakening and inner peace." },
                                                { icon: "🕉️", title: "Liberation from Cycle of Birth & Death", desc: "Worshipping Lord Mahakal helps devotees attain moksha — freedom from the endless cycle of birth and death." }
                                            ].map((item, i) => (
                                                <div key={i} className="bg-gradient-to-br from-amber-50 to-orange-50 p-5 rounded-2xl border border-amber-100">
                                                    <div className="text-2xl mb-2">{item.icon}</div>
                                                    <h4 className="font-bold text-amber-900 mb-1 text-sm">{item.title}</h4>
                                                    <p className="text-xs text-slate-600">{item.desc}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </section>

                                    <hr className="my-8 border-slate-100" />

                                    <section id="historical">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display flex items-center gap-2">
                                            <BookOpen className="w-8 h-8 text-amber-500" /> Historical Importance of Mahakaleshwar Temple
                                        </h2>
                                        <p>
                                            Mahakaleshwar Temple is one of the oldest and most historically important Shiva temples in India. The ancient city of Ujjain itself has immense spiritual and historical significance.
                                        </p>
                                        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-6 my-6">
                                            <h4 className="font-bold text-amber-900 mb-3">Ancient Ujjain – A Seat of Knowledge</h4>
                                            <p className="text-sm text-slate-700 mb-3">Ujjain was once one of the most important cultural, educational, and spiritual centers of ancient India. The city is associated with:</p>
                                            <ul className="list-disc pl-6 space-y-1 text-sm text-slate-700">
                                                <li>King Vikramaditya and his legendary court</li>
                                                <li>The great poet Kalidasa</li>
                                                <li>Ancient astronomy and mathematics</li>
                                                <li>Kumbh Mela traditions (Simhastha)</li>
                                            </ul>
                                        </div>
                                        <div className="bg-slate-900 text-white p-6 rounded-2xl">
                                            <h4 className="text-amber-400 font-bold mb-3 uppercase tracking-widest text-xs">Mentioned in Sacred Scriptures</h4>
                                            <ul className="space-y-2 text-sm text-slate-300">
                                                <li className="flex gap-3"><CheckCircle2 className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" /> <strong className="text-white">Shiva Purana</strong> – Describes the divine origin and glory of Mahakaleshwar</li>
                                                <li className="flex gap-3"><CheckCircle2 className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" /> <strong className="text-white">Skanda Purana</strong> – Details the spiritual significance of Ujjain and the Jyotirlinga</li>
                                                <li className="flex gap-3"><CheckCircle2 className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" /> <strong className="text-white">Ancient Sanskrit Literature</strong> – Multiple references to Mahakal as the supreme deity of Ujjain</li>
                                            </ul>
                                        </div>
                                        <p className="mt-4 text-sm text-slate-600">
                                            The original temple faced destruction during medieval invasions but was later rebuilt and restored by Hindu rulers. The present structure reflects strong <strong>Maratha architectural influence</strong> and remains one of the holiest pilgrimage destinations in India.
                                        </p>
                                    </section>

                                    <hr className="my-8 border-slate-100" />

                                    <section id="south-facing">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display flex items-center gap-2">
                                            <MapPin className="w-8 h-8 text-amber-500" /> The South-Facing Jyotirlinga (Dakshinamukhi)
                                        </h2>
                                        <p>
                                            Mahakaleshwar Jyotirlinga is unique because it faces south. This south-facing form is known as <strong>"Dakshinamukhi"</strong> and is considered extremely sacred in tantric traditions.
                                        </p>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 my-5">
                                            {[
                                                { icon: "💀", label: "Death" },
                                                { icon: "🔄", label: "Transformation" },
                                                { icon: "👣", label: "Ancestors" },
                                                { icon: "⏳", label: "Time" }
                                            ].map((item, i) => (
                                                <div key={i} className="bg-slate-900 text-white rounded-xl p-4 text-center">
                                                    <div className="text-2xl mb-1">{item.icon}</div>
                                                    <p className="text-xs font-bold text-amber-400">{item.label}</p>
                                                </div>
                                            ))}
                                        </div>
                                        <p className="text-sm text-slate-600">
                                            In Hindu spiritual traditions, the south direction is associated with all four of the above. Devotees believe that worshipping this rare Dakshinamukhi form removes the fear of death, connects them with their ancestors, and grants immense spiritual strength.
                                        </p>
                                    </section>

                                    <section id="bhasma-aarti">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display flex items-center gap-2">
                                            <Flame className="w-8 h-8 text-amber-500" /> The Famous Bhasma Aarti
                                        </h2>
                                        <p>
                                            One of the most extraordinary rituals is the <strong>Bhasma Aarti</strong>, performed daily before sunrise. Lord Mahakal is worshipped with sacred ash (Bhasma), symbolizing the ultimate reality that all physical existence eventually turns into ashes.
                                        </p>
                                        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 my-4">
                                            <p className="text-sm text-slate-700 italic">
                                                The powerful <strong>chants, drum beats, conch sounds</strong>, and deeply spiritual atmosphere during Bhasma Aarti create an unforgettable experience. Witnessing the Bhasma Aarti is considered highly auspicious by all devotees.
                                            </p>
                                        </div>
                                        <div className="bg-slate-900 p-8 rounded-3xl text-white my-8 shadow-2xl relative overflow-hidden">
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
                                            <h4 className="text-amber-400 font-bold mb-3 uppercase tracking-widest text-xs">Spiritual Meaning of Bhasma</h4>
                                            <ul className="space-y-3 text-sm text-slate-300">
                                                <li className="flex gap-3"><CheckCircle2 className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" /> Life is temporary — the soul is eternal</li>
                                                <li className="flex gap-3"><CheckCircle2 className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" /> Material attachments are temporary; divine consciousness is everlasting</li>
                                                <li className="flex gap-3"><CheckCircle2 className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" /> Witnessing the aarti is considered highly auspicious</li>
                                            </ul>
                                        </div>
                                    </section>

                                    <section id="architecture">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display">Architecture of Mahakaleshwar Temple</h2>
                                        <p>
                                            The temple reflects traditional Hindu architecture combined with Maratha influence. The Jyotirlinga is installed in the <strong>underground sanctum</strong>, creating a deeply mystical and spiritual atmosphere.
                                        </p>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 my-5">
                                            {["Multiple Levels", "Beautiful Pillars", "Carved Walls", "Large Courtyards", "Sacred Shrines", "Underground Sanctum"].map((feature, i) => (
                                                <div key={i} className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3">
                                                    <CheckCircle2 className="w-4 h-4 text-amber-500 flex-shrink-0" />
                                                    <span className="text-xs font-medium text-slate-700">{feature}</span>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="my-8 aspect-video bg-slate-100 rounded-3xl overflow-hidden border border-slate-100 shadow-xl group relative">
                                            <img
                                                src={Mahakaleshwar_TempleUjjain}
                                                alt="Mahakaleshwar Temple Complex Architecture"
                                                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                                                <p className="text-white text-sm font-medium italic">The grand architectural splendor of the Mahakaleshwar Temple complex.</p>
                                            </div>
                                        </div>
                                        <p>
                                            The temple complex also contains dedicated shrines for:
                                        </p>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                                            {["Lord Ganesha", "Goddess Parvati", "Kartikeya", "Nagchandreshwar"].map((shrine, i) => (
                                                <div key={i} className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-center">
                                                    <p className="text-sm font-bold text-amber-900">{shrine}</p>
                                                </div>
                                            ))}
                                        </div>
                                        <p className="text-sm text-slate-600 mt-3">
                                            The <strong>Nagchandreshwar</strong> shrine is especially rare — it opens only once a year on <strong>Nag Panchami</strong>, drawing massive crowds of devotees.
                                        </p>
                                    </section>

                                    <section id="ujjain-energy">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display">Spiritual Energy of Ujjain</h2>
                                        <p>
                                            Ujjain is considered one of the <strong>seven sacred Moksha-puris</strong> in Hinduism and has been an important spiritual center for thousands of years. The holy <strong>Kshipra River</strong> flowing near the temple further enhances the spiritual significance of Mahakaleshwar. Many saints and spiritual seekers meditate in Ujjain to experience the divine energy of Lord Mahakal.
                                        </p>
                                        <div className="mt-6 bg-gradient-to-r from-amber-600 to-orange-600 text-white p-6 rounded-2xl">
                                            <p className="font-bold text-lg mb-1 italic">"For many pilgrims, the experience of Mahakal Darshan becomes spiritually life-changing."</p>
                                            <p className="text-sm opacity-80">– Devotees of Lord Mahakaleshwar</p>
                                        </div>
                                    </section>

                                    <hr className="my-8 border-slate-100" />

                                    <section id="rituals">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display flex items-center gap-2">
                                            <Calendar className="w-8 h-8 text-amber-500" /> Important Rituals & Festivals
                                        </h2>
                                        <div className="space-y-4">
                                            <div className="bg-amber-50 p-5 rounded-2xl border border-amber-100">
                                                <h4 className="font-bold text-amber-900 mb-1">🔥 Bhasma Aarti</h4>
                                                <p className="text-sm">The most sacred ritual performed before sunrise daily. Lord Mahakal is worshipped with holy ash symbolizing the impermanence of the physical world.</p>
                                            </div>
                                            <div className="bg-amber-50 p-5 rounded-2xl border border-amber-100">
                                                <h4 className="font-bold text-amber-900 mb-1">🪔 Rudrabhishek</h4>
                                                <p className="text-sm">The Jyotirlinga is bathed with milk, water, honey, ghee, and Bilva leaves. Devotees believe Rudrabhishek removes obstacles and brings spiritual peace.</p>
                                            </div>
                                            <div className="bg-amber-50 p-5 rounded-2xl border border-amber-100">
                                                <h4 className="font-bold text-amber-900 mb-1">💧 Jalabhishek</h4>
                                                <p className="text-sm">Offering sacred water to Lord Shiva is considered highly auspicious. Devotees pour Gangajal and Kshipra water on the Shivalinga with deep devotion.</p>
                                            </div>
                                            <div className="bg-amber-50 p-5 rounded-2xl border border-amber-100">
                                                <h4 className="font-bold text-amber-900 mb-1">🌿 Special Shravan Month Pujas</h4>
                                                <p className="text-sm">Special rituals and pujas are organized throughout the holy month of Shravan. The temple witnesses massive crowds of devotees during this period.</p>
                                            </div>
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-800 mt-8 mb-4">Festivals at Mahakaleshwar</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {[
                                                { name: "Mahashivratri", desc: "Celebrated on a grand scale with night-long prayers and devotional processions." },
                                                { name: "Shravan Month", desc: "The temple witnesses massive crowds and special daily rituals throughout this holy month." },
                                                { name: "Nag Panchami", desc: "The Nagchandreshwar shrine opens exclusively on this day, once a year, drawing huge crowds." },
                                                { name: "Simhastha Kumbh Mela", desc: "Ujjain hosts the Simhastha Kumbh Mela every 12 years, attracting millions of pilgrims from across the world." }
                                            ].map((fest, i) => (
                                                <div key={i} className="flex gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
                                                    <Calendar className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                                                    <div>
                                                        <p className="font-bold text-slate-800 text-sm">{fest.name}</p>
                                                        <p className="text-xs text-slate-600 mt-1">{fest.desc}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </section>

                                    <hr className="my-8 border-slate-100" />

                                    <section id="nearby">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display flex items-center gap-2">
                                            <MapPin className="w-8 h-8 text-amber-500" /> Nearby Places to Visit in Ujjain
                                        </h2>
                                        <p className="mb-6">Ujjain is a city full of sacred sites. Along with Mahakaleshwar, devotees can visit several important temples and spiritual landmarks nearby.</p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {[
                                                { name: "Kal Bhairav Temple", desc: "A highly revered temple dedicated to Kal Bhairav, the fierce guardian deity of Ujjain. This temple is known for its unique ritual of offering wine as prasad." },
                                                { name: "Ram Ghat", desc: "A sacred bathing ghat on the banks of the Kshipra River. It is a spiritually powerful spot for rituals and evening aarti." },
                                                { name: "Harsiddhi Temple (Shakti Peeth)", desc: "One of the most important Shakti temples in Ujjain, dedicated to Goddess Harsiddhi. It is among the 51 Shakti Peethas of India." },
                                                { name: "Sandipani Ashram", desc: "Believed to be the gurukul where Lord Krishna and Sudama received their education from Guru Sandipani. A place of deep historical importance." },
                                                { name: "Vedh Shala (Ancient Observatory)", desc: "An ancient astronomical observatory associated with the great tradition of Indian astronomy and mathematics in Ujjain." },
                                                { name: "Nagchandreshwar Shrine", desc: "Located inside the Mahakaleshwar complex, this shrine opens only once a year on Nag Panchami, making it one of the rarest darshans in India." }
                                            ].map((place, i) => (
                                                <div key={i} className="p-5 bg-amber-50 rounded-2xl border border-amber-100 hover:border-amber-300 transition-colors">
                                                    <h4 className="font-bold text-amber-900 mb-1 text-sm">{place.name}</h4>
                                                    <p className="text-xs text-slate-600">{place.desc}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </section>

                                    <section id="travel-guide">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display flex items-center gap-2">
                                            <MapPin className="w-8 h-8 text-amber-500" /> Travel Guide
                                        </h2>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                                                <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                                                    <Clock className="w-5 h-5 text-amber-500" /> Best Time to Visit
                                                </h3>
                                                <p className="text-sm"><strong>October to March:</strong> Pleasant weather ideal for darshan. <br /><strong>Mahashivratri:</strong> Spiritually significant but extremely crowded.</p>
                                            </div>
                                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                                                <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                                                    <MapPin className="w-5 h-5 text-amber-500" /> How to Reach
                                                </h3>
                                                <ul className="text-sm space-y-2">
                                                    <li><strong>Air:</strong> Devi Ahilyabai Holkar Airport, Indore</li>
                                                    <li><strong>Train:</strong> Ujjain Junction Railway Station</li>
                                                    <li><strong>Road:</strong> Well connected to Indore, Bhopal, Ahmedabad, and Kota. Regular buses and taxis are available.</li>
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
                                                { q: "Where is Mahakaleshwar Jyotirlinga located?", a: "Mahakaleshwar Temple is located in Ujjain, Madhya Pradesh, on the banks of the holy Kshipra River." },
                                                { q: "Why is Mahakaleshwar famous?", a: "It is famous for the world-renowned Bhasma Aarti and for being the only south-facing (Dakshinamukhi) Jyotirlinga among the 12 Jyotirlingas of Lord Shiva." },
                                                { q: "What is the meaning of Mahakal?", a: "Mahakal means the Lord of Time and Death — Maha means great, and Kala means time or death. Lord Shiva in this form governs time, destiny, destruction, and liberation." },
                                                { q: "Can devotees attend Bhasma Aarti?", a: "Yes, devotees can attend by following temple guidelines. Prior online booking is required and slots are limited, so booking in advance is highly recommended." },
                                                { q: "Why is the Jyotirlinga south-facing?", a: "Known as Dakshinamukhi, it represents Shiva's mastery over death and the southern direction (associated with Yama, the lord of death). It is extremely sacred in tantric traditions." },
                                                { q: "Which river flows near Mahakaleshwar Temple?", a: "The sacred Kshipra River flows near the temple. Its waters are considered holy and devotees take ritual baths at Ram Ghat before darshan." },
                                                { q: "What is the best time to visit Mahakaleshwar?", a: "October to March is considered ideal due to pleasant weather. Mahashivratri and Shravan month are spiritually significant but extremely crowded." },
                                                { q: "What scriptures mention Mahakaleshwar?", a: "The Mahakaleshwar Jyotirlinga is mentioned in the Shiva Purana, Skanda Purana, and various ancient Sanskrit literary works, confirming its ancient sacred status." }
                                            ].map((faq, i) => (
                                                <div key={i} className="border-b border-slate-100 pb-4">
                                                    <h3 className="font-bold text-slate-800 mb-2">{faq.q}</h3>
                                                    <p className="text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </section>



                                    <hr className="my-8 border-slate-100" />

                                    <section id="spiritual-benefits">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display flex items-center gap-2">
                                            <CheckCircle2 className="w-8 h-8 text-amber-500" /> Spiritual Benefits of Visiting Mahakaleshwar
                                        </h2>
                                        <p className="mb-5">Devotees believe that visiting Mahakaleshwar Temple brings profound spiritual transformation. The divine energy of Lord Mahakal bestows:</p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {[
                                                { icon: "🛡️", benefit: "Protection from untimely death" },
                                                { icon: "🌿", benefit: "Removal of fear and negativity" },
                                                { icon: "💪", benefit: "Brings courage and confidence" },
                                                { icon: "🕉️", benefit: "Helps attain spiritual liberation (moksha)" },
                                                { icon: "🔥", benefit: "Strengthens devotion toward Lord Shiva" },
                                                { icon: "✨", benefit: "Inner peace and spiritual awakening" }
                                            ].map((item, i) => (
                                                <div key={i} className="flex items-center gap-3 p-3 bg-amber-50 rounded-xl border border-amber-100">
                                                    <span className="text-xl">{item.icon}</span>
                                                    <span className="text-sm font-medium text-slate-800">{item.benefit}</span>
                                                </div>
                                            ))}
                                        </div>
                                        <p className="mt-5 text-sm text-slate-600 italic text-center">For many pilgrims, the experience of Mahakal Darshan becomes spiritually life-changing.</p>
                                    </section>

                                    <hr className="my-8 border-slate-100" />

                                    <section id="conclusion" className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100 rounded-3xl p-8 mb-8">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-4 font-display flex items-center gap-2">
                                            <BookOpen className="w-8 h-8 text-amber-500" /> Conclusion
                                        </h2>
                                        <p className="text-slate-700 leading-relaxed mb-4">
                                            Mahakaleshwar Jyotirlinga is not just a sacred temple but a divine symbol of time, transformation, and eternal consciousness. The fierce yet compassionate form of Lord Mahakal reminds devotees that while worldly life is temporary, spiritual truth remains eternal.
                                        </p>
                                        <p className="text-slate-700 leading-relaxed mb-4">
                                            From the powerful <strong>Bhasma Aarti</strong> to the ancient spiritual energy of Ujjain, every aspect of Mahakaleshwar Temple creates a deeply transformative experience.
                                        </p>
                                        <p className="text-slate-700 leading-relaxed">
                                            For devotees of Lord Shiva, visiting Mahakaleshwar Jyotirlinga is a sacred journey toward <strong>courage, devotion, inner peace, and liberation</strong>.
                                        </p>
                                    </section>

                                    <section id="faq" className="mb-8">
                                        <h2 className="text-3xl font-bold text-slate-900 mb-6 font-display flex items-center gap-2">
                                            <HelpCircle className="w-8 h-8 text-amber-500" /> Frequently Asked Questions
                                        </h2>
                                        <Accordion type="single" collapsible className="w-full">
                                            {[
                                                { q: "Where is Mahakaleshwar Jyotirlinga located?", a: "Mahakaleshwar Jyotirlinga is located in the ancient city of Ujjain, Madhya Pradesh, on the banks of the Shipra River." },
                                                { q: "What is Bhasma Aarti?", a: "Bhasma Aarti is a unique and powerful ritual performed only at Mahakaleshwar, where the Jyotirlinga is worshipped with sacred ash before sunrise." },
                                                { q: "Why is Mahakaleshwar called Dakshinamukhi?", a: "Unlike most other Jyotirlingas that face East, the Mahakaleshwar Linga faces South, which is why it is called Dakshinamukhi (South-facing)." },
                                                { q: "What is the best time to visit Ujjain?", a: "The best time to visit is from October to March. Mahashivratri is the most significant festival celebrated here with grand fervor." },
                                                { q: "Is registration required for Bhasma Aarti?", a: "Yes, online or offline prior registration is mandatory for participating in the Bhasma Aarti ritual." },
                                                { q: "What scriptures mention Mahakaleshwar?", a: "The Mahakaleshwar Jyotirlinga is mentioned in the Shiva Purana, Skanda Purana, and various ancient Sanskrit literary works, confirming its ancient sacred status." }
                                            ].map((faq, i) => (
                                                <AccordionItem
                                                    key={i}
                                                    value={`item-${i}`}
                                                    className="bg-white border text-stone-800 rounded-lg mb-4 px-4 shadow-sm hover:shadow transition-shadow"
                                                >
                                                    <AccordionTrigger className="font-bold text-left hover:text-orange-600 hover:no-underline py-4">
                                                        {i + 1}. {faq.q}
                                                    </AccordionTrigger>
                                                    <AccordionContent className="text-stone-600 text-lg pb-4 pt-2">
                                                        {faq.a}
                                                    </AccordionContent>
                                                </AccordionItem>
                                            ))}
                                        </Accordion>
                                    </section>

                                    <section id="services" className="bg-gradient-to-br from-orange-600 to-red-700 rounded-2xl p-8 text-white shadow-lg mb-8">
                                        <div className="bg-orange-50 border-l-4 border-orange-500 p-6 md:p-8 rounded-r-2xl shadow-sm">
                                            <h2 className="text-3xl md:text-4xl font-bold text-stone-900 font-display mb-5 leading-tight">
                                                Plan Your Mahakaleshwar Jyotirlinga Yatra with Naman Darshan
                                            </h2>

                                            <p className="text-lg leading-8 text-stone-700 mb-6">
                                                Experience the divine energy of Mahakal with complete travel assistance and priority darshan support.
                                            </p>

                                            <div className="mb-8">
                                                <p className="font-semibold text-stone-900 mb-4 text-lg">
                                                    Our services include:
                                                </p>

                                                <ul className="space-y-3">
                                                    {[
                                                        "VIP Darshan Assistance",
                                                        "Bhasma Aarti Booking Guidance",
                                                        "Jyotirlinga Tour Packages",
                                                        "Hotel Booking",
                                                        "Transportation Services",
                                                        "Customized Pilgrimage Tours",
                                                    ].map((item) => (
                                                        <li key={item} className="flex items-start gap-3 text-stone-700 text-lg">
                                                            <span className="mt-2 w-2 h-2 rounded-full bg-orange-500 shrink-0" />
                                                            {item}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>

                                            <div className="flex flex-col sm:flex-row gap-4">
                                                <Link to="/darshan/mahakaleshwar-vipdarshan">
                                                    <button className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-all text-sm md:text-base">
                                                        Book VIP Darshan Online
                                                    </button>
                                                </Link>
                                                <a href="https://wa.me/919311973199" target="_blank" rel="noopener noreferrer">
                                                    <button className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-all text-sm md:text-base flex items-center gap-2">
                                                        WhatsApp Support
                                                    </button>
                                                </a>
                                            </div>
                                        </div>
                                    </section>

                                    <p className="text-center font-bold text-amber-600 mt-8 mb-8 bg-amber-50 py-4 rounded-xl border border-amber-100 flex items-center justify-center gap-2 italic">
                                        Jai Mahakal! 🙏🕉️ हर हर महादेव!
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
                                            <span>Bhasma Aarti</span>
                                            <span className="text-amber-700">04:00 AM</span>
                                        </div>
                                        <div className="p-3 bg-amber-50 rounded-lg flex justify-between items-center font-medium">
                                            <span>Location</span>
                                            <span className="text-amber-700">Ujjain, MP</span>
                                        </div>
                                        <div className="p-3 bg-amber-50 rounded-lg flex justify-between items-center font-medium text-center">
                                            <span className="w-full">Dakshinamukhi Jyotirlinga</span>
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

export default MahakaleshwarJyotirlinga;