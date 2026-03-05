import Header from "@/components/layout/Header";
import SEO from "@/components/SEO";
import Footer from "@/components/layout/Footer";
import HeroSection from "./components/HeroSection";
import MissionSection from "./components/MissionSection";
import PopularYatras from "./components/PopularYatras";
import PremiumTemples from "./components/PremiumTemples";
import LiveDarshan from "./components/LiveDarshan";
import PujaServices from "./components/PujaServices";
import WhyChooseUs from "./components/WhyChooseUs";
import Testimonials from "./components/Testimonials";
import CTASection from "./components/CTASection";
import SpiritualReads from "./components/SpiritualReads";
import FAQSection from "./components/FAQSection";
import RevealOnScroll from "@/components/ui/RevealOnScroll";

const Index = () => {
  return (
    <div className="min-h-screen">
      <SEO
        title="Temple Booking & VIP Darshan Services"
        description="Experience the divine with Naman Darshan - India's most trusted platform for VIP Temple Darshan, Online Puja, and Priority Entry Passes. Book certified services for Kashi Vishwanath, Mahakaleshwar Ujjain, Tirupati Balaji, Shirdi Sai Baba, and Ayodhya Ram Mandir. Avoid long queues with our special entry tickets, book authentic Vedic Pujas performed by verified Pandits, and get sacred Prasad delivered to your doorstep. Plan your spiritual Yatra to Char Dham, Vaishno Devi, and Vrindavan with our comprehensive travel packages. Your gateway to hassle-free and blessed pilgrimage starts here.to Book VIP Temple Darshan, Online Puja & Prasad delivery with Naman Darshan. Skip queues at Kashi Vishwanath, Tirupati Balaji, Mahakaleshwar & Ayodhya Ram Mandir."
        keywords={[
          "darshan", "vip darshan", "priority darshan", "temple booking", "online puja",
          "fast darshan", "temple entry pass", "special darshan ticket", "chadhava",
          "temple tourism india", "online darshan booking", "kashi vishwanath vip darshan"
        ]}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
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
              "description": "Book VIP temple darshan, online puja booking, prasad delivery and priority entry passes for major temples in India."
            },
            {
              "@type": "ContactPage",
              "url": "https://namandarshan.com/contact",
              "about": {
                "@id": "https://namandarshan.com/#organization"
              }
            }
          ]
        })
      }} />
      <Header />
      <main>
        <HeroSection />

        <RevealOnScroll>
          <MissionSection />
        </RevealOnScroll>

        <RevealOnScroll>
          <PopularYatras />
        </RevealOnScroll>

        <RevealOnScroll>
          <PremiumTemples />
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
      </main>
      <Footer />
    </div>
  );
};

export default Index;
