import { lazy, Suspense } from "react";
import Header from "@/components/layout/Header";
import SEO from "@/components/SEO";
import Footer from "@/components/layout/Footer";
import HeroSection from "./components/HeroSection";
import RevealOnScroll from "@/components/ui/RevealOnScroll";
import AiYatraBanner from "./components/AiYatraBanner";

const MissionSection = lazy(() => import("./components/MissionSection"));
const PopularYatras = lazy(() => import("./components/PopularYatras"));
const PremiumTemples = lazy(() => import("./components/PremiumTemples"));
const DailyAartiSection = lazy(() => import("./components/DailyAartiSection"));
const LiveDarshan = lazy(() => import("./components/LiveDarshan"));
const PujaServices = lazy(() => import("./components/PujaServices"));
const WhyChooseUs = lazy(() => import("./components/WhyChooseUs"));
const Testimonials = lazy(() => import("./components/Testimonials"));
const CTASection = lazy(() => import("./components/CTASection"));
const SpiritualReads = lazy(() => import("./components/SpiritualReads"));
const FAQSection = lazy(() => import("./components/FAQSection"));
const AiKundaliSection = lazy(() => import("./components/AiKundaliSection"));

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://namandarshan.com/#organization",
      "name": "Naman VIP Darshan",
      "url": "https://namandarshan.com",
      "logo": "https://namandarshan.com/assets/naman-3UcdtI2V.webp",
      "email": "sales@namandarshan.com",
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": "+91 93119 73199",
        "contactType": "customer service",
        "areaServed": "IN",
        "availableLanguage": ["Hindi", "English"]
      },
      "address": {
        "@type": "PostalAddress",
        "addressCountry": "India"
      },
      "sameAs": [
        "https://www.facebook.com/people/Naman-Darshan/61562897897801/",
        "https://www.instagram.com/namandarshan5/",
        "https://www.youtube.com/@Naman.Darshan",
        "https://www.linkedin.com/company/naman-darshan/"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://namandarshan.com/#website",
      "url": "https://namandarshan.com",
      "name": "Naman VIP Darshan",
      "publisher": {
        "@id": "https://namandarshan.com/#organization"
      },
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://namandarshan.com/search?q={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    },
    {
      "@type": "Service",
      "serviceType": "VIP Temple Darshan Booking",
      "provider": {
        "@id": "https://namandarshan.com/#organization"
      },
      "areaServed": {
        "@type": "Country",
        "name": "India"
      },
      "description":
        "Book VIP temple darshan, online puja booking, prasad delivery and priority entry passes for major temples in India."
    },
    {
      "@type": "ContactPage",
      "url": "https://namandarshan.com/contact",
      "about": {
        "@id": "https://namandarshan.com/#organization"
      }
    }
  ]
};

const Index = () => {
  return (
    <div className="min-h-screen">

      <SEO
        title="Temple Booking & VIP Darshan Services"
        description="Experience the divine with Naman Darshan - India's most trusted platform for VIP Temple Darshan, Online Puja, and Priority Entry Passes. Book certified services for Kashi Vishwanath, Mahakaleshwar Ujjain, Tirupati Balaji, Shirdi Sai Baba, and Ayodhya Ram Mandir. Avoid long queues with our special entry tickets, book authentic Vedic Pujas performed by verified Pandits, and get sacred Prasad delivered to your doorstep. Plan your spiritual Yatra to Char Dham, Vaishno Devi, and Vrindavan with our comprehensive travel packages. Your gateway to hassle-free and blessed pilgrimage starts here.to Book VIP Temple Darshan, Online Puja & Prasad delivery with Naman Darshan. Skip queues at Kashi Vishwanath, Tirupati Balaji, Mahakaleshwar & Ayodhya Ram Mandir."
        keywords={[
          "darshan",
          "vip darshan",
          "priority darshan",
          "temple booking",
          "online puja",
          "fast darshan",
          "temple entry pass"
        ]}
        schemas={[schema]}
      />

      <Header />

      <main>
        {/* User Requested Sequence:
           Hero -> Bridging Gap (Mission) -> AI Yatra Banner -> Premium Darshan ->
           AI Kundli + Game -> Popular Packages (Yatras) -> Live Darshan -> Puja Services -> Rest 
        */}
        <HeroSection />

        <Suspense fallback={<div className="min-h-[200px] flex items-center justify-center">Loading Data...</div>}>

          <RevealOnScroll>
            <MissionSection />
          </RevealOnScroll>

          <RevealOnScroll>
            <AiYatraBanner />
          </RevealOnScroll>

          <RevealOnScroll>
            <PremiumTemples />
          </RevealOnScroll>

          {/* <RevealOnScroll>
            <DailyAartiSection />
          </RevealOnScroll> */}

          <RevealOnScroll>
            <AiKundaliSection />
          </RevealOnScroll>

          <RevealOnScroll>
            <PopularYatras />
          </RevealOnScroll>

          <RevealOnScroll>
            <LiveDarshan />
          </RevealOnScroll>

          <RevealOnScroll>
            <PujaServices />
          </RevealOnScroll>

          <RevealOnScroll>
            <WhyChooseUs />
          </RevealOnScroll>

          <RevealOnScroll>
            <Testimonials />
          </RevealOnScroll>

          <RevealOnScroll>
            <SpiritualReads />
          </RevealOnScroll>

          <RevealOnScroll>
            <CTASection />
          </RevealOnScroll>

          <RevealOnScroll>
            <FAQSection />
          </RevealOnScroll>

        </Suspense>
      </main>

      <Footer />
    </div>
  );
};

export default Index;