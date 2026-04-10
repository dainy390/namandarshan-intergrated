import Layout from "@/components/layout/Layout";
import { Container } from "@/components/ui/container";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronRight, ArrowRight, UserCheck, Flower2, Gift, HandHeart } from "lucide-react";
import BookingModal from "@/components/booking/BookingModal";
import kedarnathImage from "@/assets/blogs/kedarnath.jpg";
import jagannathImage from "@/assets/blogs/jagannath.jpg";
import mathuraHurangaImage from "@/assets/blogs/MathuraHurangaBlog.jpg";
import astrologyComparisonImage from "@/assets/blogs/vedic-vs-western-astrology.jpg";
import daujiHurangaImage from "@/assets/blogs/dauji-huranga-baldeo.jpg";
import gokulHoliImage from "@/assets/blogs/gokul-chhadimar-holi.jpg";
import phalenHoliImage from "@/assets/blogs/phalen-fire-holi.jpg";
import SEO from "@/components/SEO";



const blogs = [
    {
        title: "Sabarimala Case Explained: Complete Story, Legal Battle, Timeline & Latest Updates (2026)",
        excerpt: "A comprehensive guide to the Sabarimala case, exploring its historical background, legal journey, constitutional significance, and the ongoing debate in 2026.",
        image: "/assets/sabarimala-case-main.png",
        date: "09 April 2026",
        link: "/blog/sabarimala-case-explained-complete-story-legal-battle",
        readTime: "15 min read"
    },
    {
        title: "Graha Shanti Puja: Balance Planetary Energies & Bring Peace",
        excerpt: "Complete guide to Graha Shanti Puja. Learn about the rituals, timing, benefits, and how to book online Graha Shanti puja for planetary balance.",
        image: "/assets/GrahaShantiPujaBlog.png",
        date: "30 March 2026",
        link: "/blog/graha-shanti-puja-planetary-balance-guide",
        readTime: "9 min read"
    },
    {
        title: "Vastu Shanti Puja: Why It’s Essential Before Entering a New Home",
        excerpt: "Complete guide to Vastu Shanti Puja. Learn about the benefits, timing, vidhi, and how to book online Vastu Shanti puja for home energy correction.",
        image: "/assets/VastuShantiPujaBlog.jpg",
        date: "30 March 2026",
        link: "/blog/vastu-shanti-puja-new-home-guide",
        readTime: "8 min read"
    },
    {
        title: "Satyanarayan Pooja: A Simple Ritual That Brings Peace, Positivity & Blessings",
        excerpt: "Complete guide to Satyanarayan Pooja. Learn about the katha, puja vidhi at home, and how to book online Satyanarayan puja for peace.",
        image: "/assets/SatyanarayanPoojaBlog.png",
        date: "30 March 2026",
        link: "/blog/satyanarayan-pooja-peace-positivity-guide",
        readTime: "7 min read"
    },
    {
        title: "April Full Moon 2026 (Pink Moon): Date, Time, Spiritual Meaning & Significance",
        excerpt: "Complete guide to April Full Moon 2026 including date, time (IST), spiritual meaning, Chaitra Purnima significance, and temple darshan tips.",
        image: "/assets/PinkMoon2026_Main.png",
        date: "02 April 2026",
        link: "/blog/april-full-moon-2026-pink-moon-guide",
        readTime: "8 min read"
    },
    {
        title: "Krishna Janmashtami 2026 – Date, Puja Vidhi, Significance, Rituals",
        excerpt: "Celebrate Krishna Janmashtami 2026 with our complete guide. Find dates, auspicious midnight puja timings, fasting rules, Dahi Handi rituals, and Krishna's birth story.",
        image: "/assets/KrishnaJanmashtami2026.png",
        date: "04 September 2026",
        link: "/blog/krishna-janmashtami-2026-date-puja-rituals",
        readTime: "20 min read"
    },
    {
        title: "Chaitra Navratri 2026: Dates, Muhurat Timings & Fasting Rituals",
        excerpt: "Celebrate Chaitra Navratri 2026 with our complete guide. Find dates, auspicious muhurat timings, daily goddess rituals, fasting rules, and Shakti temple darshan guides.",
        image: "/assets/ChaitraNavratri2026.png",
        date: "19 March 2026",
        link: "/blog/chaitra-navratri-2026-dates-muhurat-rituals",
        readTime: "15 min read"
    },
    {
        title: "Hanuman Jayanti 2026: Date, Puja Timings, Rituals & Temple Celebrations",
        excerpt: "Celebrate Hanuman Jayanti 2026 with our complete guide. Find dates, auspicious puja timings, rituals, fasting rules, and famous Hanuman temples in Mathura and Vrindavan.",
        image: "/assets/HanumanJayanti2026_v2.png",
        date: "02 April 2026",
        link: "/blog/hanuman-jayanti-2026-date-puja-rituals",
        readTime: "10 min read"
    },
    {
        title: "Vedic vs Western Astrology: Understanding the Real Difference",
        excerpt: "Learn the real difference between Vedic and Western astrology including zodiac systems, prediction techniques, and accuracy comparison.",
        image: "/assets/vedic-vs-western-astrology.jpg",
        date: "27 February 2026",
        link: "/blog/vedic-vs-western-astrology-difference",
        readTime: "12 min read"
    },
    {
        title: "Sun Sign vs Moon Sign Explained — Powerful Personality Combination",
        excerpt: "Learn the real difference between Sun Sign and Moon Sign, how they shape your personality, and explore zodiac traits and powerful element combinations.",
        image: "/assets/sunSignvsMoonSign.jpg",
        date: "27 February 2026",
        link: "/blog/sun-sign-vs-moon-sign-difference",
        readTime: "6 min read"
    },
    {
        title: "Dauji Huranga 2026 in Baldeo",
        excerpt: "Plan your visit to Dauji Huranga 2026 in Baldeo with this complete travel and darshan guide. Learn temple entry tips, crowd advice, timing, and routes to attend Dauji Temple Holi smoothly.",
        image: "/assets/blog14.jpg",
        date: "25 February 2026",
        link: "/blog/dauji-huranga-2026-baldeo-darshan-guide-tips",
        readTime: "7 min read"
    },
    {
        title: "Phalen Gaon Ki Holi (Near Kosi Kalan)",
        excerpt: "Plan your visit to Phalen Gaon Holi 2026 with this complete travel guide. Learn fire ritual timings, crowd tips, routes, and planning advice...",
        image: "/assets/blog13.jpg",
        date: "01 March 2026",
        link: "/blog/phalen-gaon-ki-holi-2026-fire-ritual-travel-guide-tips",
        readTime: "6 min read"
    },
    {
        title: "Chhadimar Holi Celebration in Gokul",
        excerpt: "Plan your visit to Chhadimar Holi 2026 in Gokul with this complete travel and darshan guide. Learn temple entry tips, crowd advice, timing, and routes to attend Bal Krishna Holi celebrations...",
        image: "/assets/blog12.jpg",
        date: "01 March 2026",
        link: "/blog/chhadimar-holi-gokul-2026-darshan-guide-tips",
        readTime: "8 min read"
    },
    {
        title: "Mathura Janmabhoomi Huranga 2026: Darshan Guide",
        excerpt: "Plan your visit to Mathura Janmabhoomi Huranga 2026 with this complete darshan and travel guide. Learn entry rules, temple tips, security checks, and crowd planning.",
        image: "/assets/blog11.jpg",
        date: "28 February 2026",
        link: "/blog/mathura-janmabhoomi-huranga-2026-darshan-guide",
        readTime: "7 min read"
    },
    {
        title: "Rangbharni Ekadashi Vrindavan 2026 Darshan Travel Guide",
        excerpt: "Plan your visit to Rangbharni Ekadashi 2026 in Vrindavan with this complete darshan and travel guide. Know temple timings, crowd tips, routes, and festival insights.",
        image: "/assets/blog9.jpg",
        date: "27 February 2026",
        link: "/blog/rangbharni-ekadashi-vrindavan-2026-darshan-guide",
        readTime: "12 min read"
    },
    {
        title: "Nandgaon Lathmar Holi 2026 Darshan Travel Guide",
        excerpt: "Attend Nandgaon Lathmar Holi 2026 with a complete travel and darshan planning guide. Learn temple access tips, crowd advice, routes, and timing.",
        image: "/assets/blog7.jpg",
        date: "26 February 2026",
        link: "/blog/nandgaon-lathmar-holi-2026-darshan-guide",
        readTime: "12 min read"
    },
    {
        title: "Lathmar Holi Celebration in Barsana 2026 Darshan Guide",
        excerpt: "Discover what makes Lathmar Holi in Barsana unique with this complete guide. Learn temple darshan tips, crowd insights, travel routes, and planning advice.",
        image: "/assets/blog4.jpg",
        date: "25 February 2026",
        link: "/blog/lathmar-holi-barsana-2026-darshan-guide",
        readTime: "12 min read"
    },
    {
        title: "Laddu Mar Holi at Shriji Temple, Barsana Darshan Guide",
        excerpt: "Experience Laddu Mar Holi at Shriji Temple Barsana with darshan planning tips, travel info, crowd guide, and Phag Nimantran festival details.",
        image: "/assets/blog3.jpg",
        date: "24 February 2026",
        link: "/blog/laddu-mar-holi-barsana-guide",
        readTime: "10 min read"
    },
    {
        title: "Phag Nimantran in Nandgaon & Laddu Mar Holi in Barsana",
        excerpt: "Plan Shriji Temple Barsana Holi darshan for Phag Nimantran and Laddu Mar Holi 2026 with travel tips, crowd guide, timings and booking advice.",
        image: "/assets/blog1.jpg",
        date: "24 February 2026",
        link: "/blog/phag-nimantran-barsana-holi-guide",
        readTime: "12 min read"
    },
    {
        title: "Kedarnath Temple: The Eternal Abode of Lord Shiva",
        excerpt: "Standing tall amidst the majestic Garhwal Himalayas, Kedarnath is more than just a temple—it is a testament to faith, resilience, and the eternal power of Lord Shiva.",
        image: kedarnathImage,
        date: "22 January 2026",
        link: "/blog/kedarnath-temple-yatra-history-legend",
        readTime: "15 min read"
    },
    {
        title: "Ram Mandir Ayodhya: The 500-Year Wait Ends",
        excerpt: "The Grand Ram Mandir in Ayodhya is not just a structure of stone; it is a symbol of civilizational resilience, cultural revival, and the unwavering faith of a nation.",
        image: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp_Image_2026-02-04_at_15.12.54_uyqvre.jpg",
        date: "22 January 2026",
        link: "/blog/ram-mandir-ayodhya-history-darshan-guide",
        readTime: "20 min read"
    },
    {
        title: "Tirupati Balaji: The Richest Temple & its Mysterious Legends",
        excerpt: "Perched atop the seven hills of Seshachalam, the Tirumala Venkateswara Temple is often called 'Kaliyuga Vaikuntha'. Discover the legends and debt to Kubera.",
        image: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp_Image_2026-02-04_at_15.13.27_dynuus.jpg",
        date: "24 January 2026",
        link: "/blog/tirupati-balaji-darshan-booking-laddu-mystery",
        readTime: "18 min read"
    },
    {
        title: "Mysteries of Jagannath Puri: Where Science Bows to Divinity",
        excerpt: "The Jagannath Temple in Puri is a place where physical laws seem to suspend. From the flag flying against the wind to the cooking miracles, explore the divine mysteries.",
        image: jagannathImage,
        date: "20 January 2026",
        link: "/blogs/mysteries-of-jagannath-puri",
        readTime: "12 min read"
    },
    {
        title: "The Legend of Kedarnath: The Divine Hump & the Pandavas' Redemption",
        excerpt: "Explore the ancient legend of how the Pandavas sought redemption from Lord Shiva, leading to the creation of the Panch Kedar and the divine hump at Kedarnath.",
        image: kedarnathImage,
        date: "20 January 2026",
        link: "/blogs/legend-of-kedarnath",
        readTime: "10 min read"
    },
    {
        title: "Golden Temple Yatra: The Shining Jewel of Amritsar",
        excerpt: "Discover the Golden Temple in Amritsar—a serene haven drawing countless visitors seeking peace and spirituality. Explore its history and architectural splendor.",
        image: "https://imgcld.yatra.com/holiday-india/image/upload/t_yt_blog_w_800_c_fill_g_auto_q_auto:good_f_jpg/v1441876623/blog/Golden_Temple_of_the_Darbar_Sahib.jpg",
        date: "31 January 2026",
        link: "/blog/golden-temple-amritsar-history-langar-guide",
        readTime: "10 min read"
    },
    {
        title: "Chardham Yatra: Essential Medical & Travel Tips",
        excerpt: "Traveling to the high Himalayas requires preparation. Learn about medical tips, essential packing, and the best time to visit Yamunotri, Gangotri, Kedarnath, and Badrinath.",
        image: "https://www.shivkhori.in/wp-content/uploads/2025/11/Chardham-Registration--768x432.webp",
        date: "31 January 2026",
        link: "/blog/chardham-yatra-medical-tips-packing-guide",
        readTime: "8 min read"
    },
    {
        title: "Kashi: The City of Light & Moksha",
        excerpt: "Kashi is older than history. Discover the spiritual significance of Varanasi, the Ganga Aarti, and the new Kashi Vishwanath Corridor.",
        image: "/kashi-vishwanath.png",
        date: "31 January 2026",
        link: "/blog/kashi-vishwanath-moksha-ganga-aarti-guide",
        readTime: "7 min read"
    },
    {
        title: "Mahakaleshwar Ujjain: The Lord of Time",
        excerpt: "Jai Mahakal! Explore the city of Ujjain, the unique South-facing Jyotirlinga, the mesmerizing Bhasma Aarti, and the grand Mahakal Lok Corridor.",
        image: "https://trainyatra.com/assets/images/bus-yatra/mahakaleshwar.jpg",
        date: "31 January 2026",
        link: "/blog/mahakaleshwar-ujjain-jyotirlinga-bhasma-aarti",
        readTime: "9 min read"
    },
    {
        title: "Shirdi Sai Baba’s 11 Promises (11 Vachan)",
        excerpt: "To reassure his devotees, Sai Baba gave 11 Golden Promises before taking Samadhi. Read these promises that continue to guide millions.",
        image: "https://upload.wikimedia.org/wikipedia/commons/b/b2/Sri_Sai_Baba_Temple_%2C_Shirdi.jpg",
        date: "31 January 2026",
        link: "/blog/shirdi-sai-baba-11-vachan-promises-meaning",
        readTime: "6 min read"
    },
    {
        title: "Shirdi Sai Baba Yatra",
        excerpt: "Embark on a spiritual journey to Shirdi, the abode of Sai Baba. A guide to the temple, darshan timings, and the peaceful atmosphere of Sai's home.",
        image: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp_Image_2026-02-04_at_15.05.09_o78rkp.jpg",
        date: "15 January 2026",
        link: "/blog/shirdi-yatra",
        readTime: "8 min read"
    },
    {
        title: "Vedic Astrology & Temple Remedies – Divine Guidance for Your Life",
        excerpt: "Discover how Vedic astrology connects with divine temple remedies. Learn about planetary influences, doshas, and how sacred darshan can bring balance to your life.",
        image: "/assets/ChatGPT Image Feb 16, 2026 at 04_25_40 PM.png",
        date: "17 February 2026",
        link: "/blog/vedic-astrology-temple-remedies",
        readTime: "15 min read"
    },
    {
        title: "Holi Festival 2026: History, Significance, Rituals & Celebration Guide",
        excerpt: "Explore the complete guide to Holi 2026. Learn about Holika Dahan, the legend of Prahlad, auspicious timings, rituals, and how India celebrates the Festival of Colors.",
        image: "/assets/Picture 2.png",
        date: "03 March 2026",
        link: "/blog/holi-2026-history-significance-rituals",
        readTime: "5 min read"
    }
];

const sidebarLinks = [
    {
        title: "Book a Darshan",
        description: "VIP & Special Entry",
        icon: <UserCheck className="w-5 h-5" />,
        link: "/darshan",
        color: "bg-blue-50 text-blue-600 hover:bg-blue-100"
    },
    {
        title: "Book a Puja",
        description: "Perform rituals online",
        icon: <Flower2 className="w-5 h-5" />,
        link: "/puja",
        color: "bg-orange-50 text-orange-600 hover:bg-orange-100"
    },
    {
        title: "Exclusive Packages",
        description: "Complete Yatra planning",
        icon: <Gift className="w-5 h-5" />,
        link: "/exclusive-temple-darshan-packeges",
        color: "bg-purple-50 text-purple-600 hover:bg-purple-100"
    },
    {
        title: "Get Prasad",
        description: "Delivered to your home",
        icon: <Gift className="w-5 h-5" />,
        link: "/prasadam",
        color: "bg-Amber-50 text-amber-600 hover:bg-amber-100"
    },
    {
        title: "Offer Chadhava",
        description: "offerings to deity",
        icon: <HandHeart className="w-5 h-5" />,
        link: "/chadhava",
        color: "bg-rose-50 text-rose-600 hover:bg-rose-100"
    }
];

const Blogs = () => {
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

    // Sort blogs by date (latest first)
    const sortedBlogs = [...blogs].sort((a, b) => {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    return (
        <Layout>
            <SEO 
                title="Spiritual Blogs & Temple Stories" 
                description="Explore temples, darshan guides, puja services, prasad offerings, and spiritual blogs in one place."
                keywords={["Temple Blogs", "Spiritual Stories", "Hindu Mythology", "Vedic Wisdom", "Pilgrimage Guide"]}
            />
            <Container className="py-12">
                {/* Page Header */}
                <div className="text-center mb-8">
                    <h1 className="font-display text-4xl md:text-5xl font-bold text-stone-900 mb-4">
                        Our Blogs
                    </h1>
                    <p className="text-lg text-stone-600 max-w-2xl mx-auto">
                        Explore the divine history, legends, and mysteries of India's most sacred temples.
                    </p>
                    <div className="h-1 w-24 bg-gradient-to-r from-orange-400 to-red-500 mx-auto mt-6 rounded-full" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    {/* Main Content - Blog List */}
                    <div className="lg:col-span-8 flex flex-col gap-8">
                        {sortedBlogs.map((blog, index) => (
                            <Link
                                to={blog.link}
                                key={index}
                                className="group block bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden border border-stone-100"
                            >
                                <div className="grid md:grid-cols-3 gap-0">
                                    <div className={`h-48 md:h-full w-full overflow-hidden ${/(hanuman|krishna-janmashtami|chaitra-navratri|pink-moon|satyanarayan|vastu-shanti|graha-shanti)/.test(blog.link) ? 'bg-[#FFF8F0] flex items-center justify-center p-4' : ''}`}>
                                        <img
                                            src={blog.image}
                                            alt={blog.title}
                                            className={`w-full h-full transform group-hover:scale-105 transition-transform duration-500 rounded-xl ${/(hanuman|krishna-janmashtami|chaitra-navratri|pink-moon|satyanarayan|vastu-shanti|graha-shanti)/.test(blog.link) ? 'object-contain shadow-sm' : 'object-cover'}`}
                                        />
                                    </div>
                                    <div className="p-6 md:p-8 md:col-span-2 flex flex-col justify-center">
                                        <div className="flex items-center gap-3 text-xs md:text-sm text-stone-500 mb-3">
                                            <span>{blog.date}</span>
                                            <span className="w-1 h-1 bg-stone-300 rounded-full"></span>
                                            <span>{blog.readTime}</span>
                                        </div>
                                        <h2 className="font-display text-2xl font-bold text-stone-900 mb-3 group-hover:text-orange-600 transition-colors">
                                            {blog.title}
                                        </h2>
                                        <p className="text-stone-600 mb-4 line-clamp-2 md:line-clamp-3 leading-relaxed">
                                            {blog.excerpt}
                                        </p>
                                        <div className="mt-auto pt-4 flex items-center text-orange-600 font-medium">
                                            Read Full Story <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Sidebar */}
                    <aside className="lg:col-span-4">
                        <div className="sticky top-32 space-y-8">
                            <div className="bg-white rounded-2xl shadow-sm p-6 border border-stone-100">
                                <h3 className="font-display text-xl font-bold text-stone-900 mb-6 pb-2 border-b border-stone-100">
                                    Quick Services
                                </h3>
                                <div className="space-y-3">
                                    {sidebarLinks.map((item, index) => (
                                        <Link
                                            key={index}
                                            to={item.link}
                                            className={`flex items-center gap-4 p-4 rounded-xl transition-all duration-300 group hover:shadow-md ${item.color}`}
                                        >
                                            <div className="bg-white p-2 rounded-lg shadow-sm group-hover:scale-110 transition-transform">
                                                {item.icon}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="font-bold text-stone-900 group-hover:text-stone-700 transition-colors">{item.title}</span>
                                                <span className="text-xs text-stone-600">{item.description}</span>
                                            </div>
                                            <ChevronRight className="w-4 h-4 ml-auto text-stone-400 group-hover:translate-x-1 transition-transform" />
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-gradient-to-br from-orange-600 to-red-700 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white opacity-10 rounded-full transform rotate-12 transition-transform group-hover:scale-150 duration-700" />
                                <h3 className="font-display text-2xl font-bold mb-4 relative z-10 italic">Personalized Consultation</h3>
                                <p className="text-orange-50 mb-6 relative z-10 text-sm leading-relaxed">
                                    Connect with our expert consultants for a detailed analysis of your spiritual journey.
                                </p>
                                <Link to="/consultation">
                                    <Button className="w-full bg-white text-orange-600 hover:bg-orange-50 font-bold py-6 rounded-xl shadow-lg transition-all relative z-10">
                                        Book Consultation
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </aside>
                </div>
            </Container>

            <BookingModal
                isOpen={isBookingModalOpen}
                onClose={() => setIsBookingModalOpen(false)}
                title="Custom Yatra Request"
                type="yatra"
            />
        </Layout>
    );
};

export default Blogs;
