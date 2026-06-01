import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";

// Mock Data for Popular Temples
const popularTemples = [
  {
    id: 1,
    name: "Tirupati Balaji",
    location: "Andhra Pradesh",
    count: "12 Dharamshalas",
    image: "https://images.unsplash.com/photo-1600080644346-6084534a66fc?q=80&w=2070&auto=format&fit=crop",
    slug: "tirupati-balaji",
  },
  {
    id: 2,
    name: "Kashi Vishwanath",
    location: "Varanasi",
    count: "18 Dharamshalas",
    image: "https://images.unsplash.com/photo-1561361058-c24cecae35ca?q=80&w=2072&auto=format&fit=crop",
    slug: "kashi-vishwanath",
  },
  {
    id: 3,
    name: "Ram Mandir",
    location: "Ayodhya",
    count: "9 Dharamshalas",
    image: "https://images.unsplash.com/photo-1705663738096-b6329c542111?q=80&w=2070&auto=format&fit=crop",
    slug: "ram-mandir",
  },
  {
    id: 4,
    name: "Mahakaleshwar",
    location: "Ujjain",
    count: "15 Dharamshalas",
    image: "https://images.unsplash.com/photo-1643905090432-8df21b0b4119?q=80&w=2070&auto=format&fit=crop",
    slug: "mahakaleshwar",
  },
  {
    id: 5,
    name: "Kedarnath",
    location: "Uttarakhand",
    count: "8 Dharamshalas",
    image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?q=80&w=2070&auto=format&fit=crop",
    slug: "kedarnath",
  },
  {
    id: 6,
    name: "Golden Temple",
    location: "Amritsar",
    count: "10 Dharamshalas",
    image: "https://images.unsplash.com/photo-1604108848777-6a1005a5a1f6?q=80&w=2070&auto=format&fit=crop",
    slug: "golden-temple",
  },
];

const featuredDharamshalas = [
  {
    id: 1,
    name: "Shri Ram Dharamshala",
    location: "Ayodhya • 200m from Ram Mandir",
    price: "₹300/night",
    amenities: ["Meals", "Parking", "Senior Friendly", "Verified"],
    buttonLabel: "Book Dharamshala near Ram Mandir",
    slug: "shri-ram-dharamshala"
  },
  {
    id: 2,
    name: "Kashi Seva Niwas",
    location: "Varanasi • 150m from Kashi Vishwanath",
    price: "₹250/night",
    amenities: ["AC Rooms", "Get Assisted Darshan Available", "Meals", "Verified"],
    buttonLabel: "Book Dharamshala near Kashi Vishwanath",
    slug: "kashi-seva-niwas"
  },
  {
    id: 3,
    name: "Mahakal Bhakta Niwas",
    location: "Ujjain • 100m from Mahakaleshwar",
    price: "₹350/night",
    amenities: ["Bhasma Aarti Booking", "Parking", "Family Rooms", "Verified"],
    buttonLabel: "Book Dharamshala near Mahakaleshwar",
    slug: "mahakal-bhakta-niwas"
  }
];

const faqs = [
  {
    question: "What is a dharamshala and how is it different from a hotel?",
    answer: "A dharamshala is a spiritual guest house typically located near temples or pilgrimage sites. Unlike standard hotels, they offer a more serene, community-focused environment aligned with spiritual practices, often providing simple, clean accommodations at affordable rates."
  },
  {
    question: "How is the distance from temple measured and verified?",
    answer: "We physically verify the walking distance from the dharamshala's main gate to the temple's main entrance. All distances listed on our platform are accurate and checked by our local teams."
  },
  {
    question: "Can I book dharamshalas for senior citizens and families?",
    answer: "Yes, many of our listed properties are senior-friendly and offer family rooms. You can use our 'Senior Friendly' and 'Family Rooms' filters to find accommodations with ground-floor access, elevators, and larger living spaces."
  },
  {
    question: "Are meals and other amenities included?",
    answer: "Many dharamshalas provide pure vegetarian meals (Satvik Bhojan) either included in the booking or at a nominal extra cost. You can check the specific amenities listed on each property's details page."
  },
  {
    question: "How does Get Assisted Darshan booking integration work?",
    answer: "For select temples, we offer bundled packages where you can book your stay and Get Assisted Darshan tickets together. Our team handles the coordination to ensure a seamless spiritual experience."
  },
  {
    question: "What is your cancellation and refund policy?",
    answer: "Cancellation policies vary by property. Most allow free cancellation up to 48 hours before check-in. The specific policy for your chosen dharamshala will be clearly displayed during the booking process."
  }
];

const FaqItem = ({ question, answer }: { question: string, answer: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden mb-3 transition-all duration-200">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between font-bold text-stone-900 text-left focus:outline-none hover:bg-stone-50"
      >
        <span className="pr-4">{question}</span>
        <svg 
          className={`w-5 h-5 flex-shrink-0 text-stone-900 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} 
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6"></path>
        </svg>
      </button>
      {isOpen && (
        <div className="px-6 pb-4 text-stone-600 text-sm leading-relaxed pt-1">
          {answer}
        </div>
      )}
    </div>
  );
};

const FilterPill = ({ label, slug }: { label: string, slug: string }) => (
  <Link
    to={`/accommodation/${slug}`}
    className="px-6 py-2 rounded-full font-medium text-sm transition-all shadow-sm bg-white text-[#D77E1E] border border-[#D77E1E] hover:bg-[#D77E1E] hover:text-white"
  >
    {label}
  </Link>
);

const AccommodationLanding = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const navigate = useNavigate();

  const filteredTemples = popularTemples.filter(temple => 
    temple.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    temple.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // In a real app, this might navigate to a search results page or filter a list.
      // For now, if it matches a known slug, we navigate, otherwise just console log.
      const slug = searchQuery.toLowerCase().replace(/\s+/g, '-');
      navigate(`/accommodation/${slug}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFCF6] font-sans text-stone-800">
      <SEO title="Find Dharamshalas Near Your Temple | Naman Darshan" />
      <Header />

      <main className="flex-grow pt-52 md:pt-60 lg:pt-64 pb-24 px-4 md:px-8 lg:px-12 max-w-7xl mx-auto w-full">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-display text-stone-900 mb-6 tracking-tight">
            Find <span className="text-[#D77E1E]">Dharamshalas</span> Near Your Temple
          </h1>
          <p className="text-stone-600 text-lg md:text-xl max-w-3xl mx-auto leading-relaxed mb-10">
            Book trusted, verified stays at pilgrimage destinations across India
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-4xl mx-auto flex flex-col sm:flex-row gap-3 mb-8 relative">
            <div className="relative flex-grow">
              <input
                type="text"
                placeholder="Search temple name or location..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                className="w-full px-6 py-4 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#D77E1E] focus:border-transparent text-lg shadow-sm"
              />
              
              {/* Autocomplete Dropdown */}
              {showSuggestions && searchQuery.trim() !== "" && filteredTemples.length > 0 && (
                <div className="absolute z-20 w-full mt-2 bg-white rounded-xl border border-stone-200 shadow-xl max-h-60 overflow-y-auto text-left">
                  {filteredTemples.map((temple) => (
                    <div 
                      key={temple.id}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setSearchQuery(temple.name);
                        setShowSuggestions(false);
                        navigate(`/accommodation/${temple.slug}`);
                      }}
                      className="px-6 py-3 hover:bg-stone-50 cursor-pointer flex items-center gap-3 border-b border-stone-100 last:border-0"
                    >
                      <span className="text-xl">📍</span>
                      <div>
                        <div className="font-bold text-stone-900">{temple.name}</div>
                        <div className="text-sm text-stone-500">{temple.location}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button
              type="submit"
              className="px-8 py-4 bg-stone-100 text-stone-900 font-bold rounded-xl border border-stone-300 hover:bg-stone-200 transition-colors text-lg whitespace-nowrap shadow-sm"
            >
              Search
            </button>
          </form>

          {/* Filter Pills */}
          <div className="flex flex-wrap justify-center gap-3 max-w-5xl mx-auto">
            <FilterPill label="Tirupati Balaji" slug="tirupati-balaji" />
            <FilterPill label="Kashi Vishwanath" slug="kashi-vishwanath" />
            <FilterPill label="Ram Mandir Ayodhya" slug="ram-mandir" />
            <FilterPill label="Mahakaleshwar" slug="mahakaleshwar" />
            <FilterPill label="Kedarnath" slug="kedarnath" />
            <FilterPill label="Golden Temple" slug="golden-temple" />
          </div>
        </div>

        {/* Popular Temples Section */}
        <div className="mb-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold font-display text-stone-900 mb-10 tracking-tight">
            Popular Temples
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
            {popularTemples.map((temple) => (
              <Link
                to={`/accommodation/${temple.slug}`}
                key={temple.id}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-200 hover:shadow-md transition-all flex flex-col h-full"
              >
                <div className="h-64 overflow-hidden relative bg-[#ded7cc] flex items-center justify-center group-hover:bg-[#d4cdce] transition-colors duration-500">
                  <span className="text-stone-500 font-medium">[Image]</span>
                </div>
                <div className="p-6 flex flex-col flex-grow justify-start">
                  <div className="mb-6">
                    <h3 className="text-xl font-bold text-stone-900 mb-1">{temple.name}</h3>
                    <p className="text-stone-500 text-sm mb-4">{temple.location}</p>
                    <p className="text-[#D77E1E] font-medium font-sans">
                      {temple.count}
                    </p>
                  </div>
                  <div className="w-full py-3 px-4 rounded-xl bg-[#D77E1E] border border-[#D77E1E] text-center text-sm sm:text-base text-white font-bold group-hover:bg-[#c2711b] group-hover:border-[#c2711b] transition-colors flex items-center justify-center gap-2 shadow-sm">
                    Book Dharamshala
                    <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Featured Dharamshalas Section */}
        <div className="mt-16 mb-8 max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold font-display text-stone-900 mb-2 tracking-tight">
              Featured Dharamshalas
            </h2>
          </div>

          <div className="text-sm text-stone-500 font-medium mb-4 text-center md:text-left">
            Showing 24 dharamshalas · Sorted by: Closest to Temple
          </div>

          <div className="flex flex-col gap-4">
            {featuredDharamshalas.map((dharamshala) => (
              <div key={dharamshala.id} className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4 flex flex-col md:flex-row gap-6 hover:shadow-md transition-shadow">
                {/* Photo Placeholder */}
                <div className="w-full md:w-56 h-48 md:h-auto rounded-xl overflow-hidden relative bg-[#ded7cc] flex items-center justify-center flex-shrink-0">
                  <span className="text-stone-500 font-medium">[Photo]</span>
                </div>

                {/* Content */}
                <div className="flex-grow flex flex-col py-2">
                  <div className="mb-3">
                    <h3 className="text-xl font-bold text-stone-900 mb-1">{dharamshala.name}</h3>
                    <p className="text-stone-600 text-sm font-medium">
                      {dharamshala.location} <span className="mx-1">•</span> {dharamshala.price}
                    </p>
                  </div>

                  {/* Amenities */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#D77E1E] font-medium mb-6">
                    {dharamshala.amenities.map((amenity, idx) => (
                      <React.Fragment key={idx}>
                        <span className="flex items-center gap-1">
                          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                          {amenity}
                        </span>
                        {idx < dharamshala.amenities.length - 1 && <span className="text-stone-300">•</span>}
                      </React.Fragment>
                    ))}
                  </div>

                  {/* Buttons */}
                  <div className="mt-auto flex flex-col sm:flex-row gap-3">
                    <Link to={`/accommodation/${dharamshala.slug}`} className="px-6 py-2.5 rounded-xl border border-stone-300 text-stone-800 font-bold text-center hover:bg-stone-50 transition-colors">
                      View Details
                    </Link>
                    <Link to={`/accommodation/${dharamshala.slug}?book=true`} className="px-6 py-2.5 rounded-xl bg-[#D77E1E] border border-[#D77E1E] text-white font-bold text-center hover:bg-[#c2711b] hover:border-[#c2711b] transition-colors shadow-sm">
                      {dharamshala.buttonLabel}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Featured Collections Section */}
        <div className="mt-16 mb-8 max-w-5xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold font-display text-stone-900 mb-8 tracking-tight">
            Featured Collections
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { icon: "📍", title: "Within 500m" },
              { icon: "💰", title: "Budget Stays" },
              { icon: "👨‍👩‍👧‍👦", title: "Family Rooms" },
              { icon: "👴", title: "Senior Friendly" },
              { icon: "🍛", title: "Meals Included" },
              { icon: "☑️", title: "Verified Only" },
            ].map((collection, idx) => (
              <div key={idx} className="bg-white rounded-xl border border-stone-200 shadow-sm p-6 flex flex-col items-center justify-center hover:shadow-md transition-shadow cursor-pointer hover:border-stone-300">
                <span className="text-3xl mb-3">{collection.icon}</span>
                <span className="text-stone-900 font-bold text-sm md:text-base">{collection.title}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Why Book With Naman Darshan Section */}
        <div className="mt-16 mb-12 max-w-5xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold font-display text-stone-900 mb-8 tracking-tight">
            Why Book With Naman Darshan
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { icon: "✓", title: "Verified Properties", isSvg: true },
              { icon: "📍", title: "Distance Verified" },
              { icon: "🙏", title: "Pilgrim Friendly" },
              { icon: "🔒", title: "Secure Booking" },
              { icon: "📞", title: "24/7 Support" },
              { icon: "🎫", title: "Darshan Linked" },
            ].map((feature, idx) => (
              <div key={idx} className="bg-white rounded-xl border border-stone-200 shadow-sm p-6 flex flex-col items-center justify-center">
                {feature.isSvg ? (
                  <svg className="w-8 h-8 mb-3 text-stone-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                ) : (
                  <span className="text-3xl mb-3">{feature.icon}</span>
                )}
                <span className="text-stone-900 font-bold text-sm md:text-base">{feature.title}</span>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-20 mb-16 max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold font-display text-stone-900 tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="flex flex-col">
            {faqs.map((faq, idx) => (
              <FaqItem key={idx} question={faq.question} answer={faq.answer} />
            ))}
          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
};

export default AccommodationLanding;
