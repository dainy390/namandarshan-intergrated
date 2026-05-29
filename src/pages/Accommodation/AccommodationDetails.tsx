import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { getApiUrl } from "@/utils/api";
import { 
  ChevronRight, Phone, ArrowRight, CheckCircle2, Footprints, MapPin, 
  Utensils, Snowflake, Users, Accessibility, ArrowLeft, Calendar, Star, Compass, Info 
} from "lucide-react";

// Fallback mock properties matching Ujjain and other routes if not in DB yet
const staticMockLookup: Record<string, any> = {
  "mahakaleshwar-bhakt-niwas": {
    name: "Mahakaleshwar Bhakt Niwas",
    price: 1250,
    verified: true,
    walkingTime: "3 min",
    distance: "200 m",
    subtitle: "Safest 3 AM walk",
    food: "Prasadam",
    ac: "AC Available",
    occupancy: "Open to all",
    accessibility: "Lift + wheelchair",
    phoneNumber: "+91 92532 81189",
    slug: "mahakaleshwar-bhakt-niwas",
    temple: "Mahakaleshwar",
    about: "<p>Mahakaleshwar Bhakt Niwas offers comfortable, clean, and safe lodging options close to the holy shrine. Highly recommended for senior citizens and family travelers.</p>",
    heroContent: "Safest and closest stay choice near Mahakaleshwar Temple gate.",
    whyChoose: "<ul><li>Unbeatable location</li><li>Clean and quiet environment</li><li>Excellent hospitality</li></ul>",
    roomTypes: [
      { typeName: "Standard Room", capacity: "2 Guests", priceRange: "₹1,200/night", bestSuitableFor: "Couples" },
      { typeName: "Family Suite", capacity: "4 Guests", priceRange: "₹2,200/night", bestSuitableFor: "Family groups" }
    ],
    attractions: [
      { name: "Mahakaleshwar Temple", distance: "200 m", time: "3 mins" },
      { name: "Harsiddhi Temple", distance: "800 m", time: "10 mins" }
    ]
  },
  "yadav-dharamshala": {
    name: "Yadav Dharamshala",
    price: 900,
    verified: true,
    walkingTime: "2 min",
    distance: "200 m",
    subtitle: "Closest to gate",
    food: "None",
    ac: "No AC",
    occupancy: "Families Only",
    accessibility: "Stairs only",
    slug: "yadav-dharamshala",
    temple: "Mahakaleshwar",
    about: "<p>A traditional style Dharamshala keeping you right next to the temple gate. Features simple living blocks at unbeatable pocket-friendly rates.</p>",
    roomTypes: [
      { typeName: "Non-AC Standard", capacity: "2 Guests", priceRange: "₹800/night", bestSuitableFor: "Budget pilgrims" }
    ]
  }
};

const AccommodationDetails = () => {
  const { temple_name, dharamshala_name } = useParams();
  const [stay, setStay] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const activePathType = window.location.pathname.includes("/hotel/")
    ? "Hotel"
    : window.location.pathname.includes("/ashram/")
      ? "Ashram"
      : "Dharamshala";

  useEffect(() => {
    if (!dharamshala_name) return;
    setLoading(true);

    // Fetch from backend slug endpoint
    fetch(getApiUrl(`/api/accommodations/slug/${dharamshala_name}`))
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data) {
          setStay(data.data);
        } else {
          // Check static lookup fallbacks
          const localMatch = staticMockLookup[dharamshala_name.toLowerCase()];
          if (localMatch) {
            setStay(localMatch);
          }
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching stay detail:", err);
        // Fall back to local mock lookup
        const localMatch = staticMockLookup[dharamshala_name.toLowerCase()];
        if (localMatch) {
          setStay(localMatch);
        }
        setLoading(false);
      });
  }, [dharamshala_name]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FFFCF6] text-stone-850">
        <Header />
        <main className="flex-grow flex items-center justify-center pt-48">
          <div className="text-center">
            <div className="w-10 h-10 border-4 border-stone-850 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="font-bold text-stone-600">Loading details...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!stay) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FFFCF6] text-stone-850">
        <Header />
        <main className="flex-grow pt-48 max-w-3xl mx-auto px-4 text-center">
          <div className="p-8 border-4 border-stone-800 bg-[#FAF8F5] shadow-[6px_6px_0px_0px_rgba(28,25,23,1)]">
            <h2 className="text-2xl font-black text-stone-900 mb-2">Property Not Found</h2>
            <p className="text-stone-600 mb-6">The accommodation details could not be found. It may have been removed or spelling is incorrect.</p>
            <Link 
              to={`/accommodation/${temple_name}?type=${activePathType}`}
              className="inline-flex items-center gap-2 bg-[#D77E1E] text-white font-extrabold px-6 py-3 border-2 border-stone-800 shadow-[3px_3px_0px_0px_rgba(28,25,23,1)] hover:bg-[#c2711b] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back to listings
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFCF6] font-sans text-stone-850">
      <SEO 
        title={`${stay.name} Stays Near ${stay.temple || temple_name?.replace(/-/g, ' ')} | Naman Darshan`} 
        description={stay.metaDescription || `Reserve your room at ${stay.name} close to ${stay.temple} with Naman Darshan.`}
      />
      <Header />

      <main className="flex-grow pt-40 md:pt-48 lg:pt-52 pb-24 px-4 md:px-8 lg:px-12 max-w-7xl mx-auto w-full">
        {/* Breadcrumbs */}
        <div className="flex items-center text-xs md:text-sm text-stone-500 mb-8 font-medium flex-wrap gap-y-1">
          <Link to="/" className="hover:text-[#D77E1E] transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-1.5 shrink-0" />
          <Link to="/accommodation" className="hover:text-[#D77E1E] transition-colors">Accommodation</Link>
          <ChevronRight className="w-4 h-4 mx-1.5 shrink-0" />
          <Link to={`/accommodation/${temple_name}?type=${activePathType}`} className="hover:text-[#D77E1E] transition-colors capitalize">
            {temple_name?.replace(/-/g, ' ')}
          </Link>
          <ChevronRight className="w-4 h-4 mx-1.5 shrink-0" />
          <span className="text-stone-800 font-bold">{stay.name}</span>
        </div>

        {/* Neo-brutalist master Layout Card */}
        <div className="bg-[#FAF8F5] border-4 border-stone-800 rounded-2xl shadow-[8px_8px_0px_0px_rgba(28,25,23,1)] overflow-hidden">
          
          {/* Header Hero Cover */}
          <div className="p-6 md:p-8 border-b-4 border-stone-800 bg-[#FAF8F5] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span className="bg-stone-900 text-white font-extrabold text-[10px] tracking-wider uppercase px-2.5 py-0.5">
                  {stay.type || "Hotel"}
                </span>
                {stay.verified && (
                  <span className="flex items-center gap-1 border-2 border-red-500 text-red-600 font-black text-[10px] tracking-wide uppercase bg-white px-2 py-0.5">
                    ✓ Naman Verified
                  </span>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-stone-900 font-display leading-tight tracking-tight">
                {stay.h1 || stay.name}
              </h1>
              {stay.address && (
                <p className="text-stone-600 text-sm md:text-base font-semibold flex items-center gap-2 mt-2">
                  <MapPin className="w-4 h-4 text-stone-400 shrink-0" /> {stay.address}
                </p>
              )}
            </div>
            
            {/* Quick Actions */}
            <div className="flex flex-wrap gap-3 w-full md:w-auto items-stretch">
              {stay.phoneNumber ? (
                <a 
                  href={`tel:${stay.phoneNumber.replace(/\s+/g, '')}`} 
                  className="px-6 py-3.5 border-2 border-stone-800 bg-[#D77E1E] text-white font-extrabold hover:bg-[#c2711b] transition-all shadow-[3px_3px_0px_0px_rgba(28,25,23,1)] hover:translate-y-[-1px] text-center flex items-center justify-center gap-2 w-full md:w-auto"
                >
                  <Phone className="w-4 h-4" /> Book Room Now
                </a>
              ) : (
                <a 
                  href="tel:+918591222999" 
                  className="px-6 py-3.5 border-2 border-stone-800 bg-[#107050] text-white font-extrabold hover:bg-[#0c5940] transition-all shadow-[3px_3px_0px_0px_rgba(28,25,23,1)] hover:translate-y-[-1px] text-center flex items-center justify-center gap-2 w-full md:w-auto"
                >
                  <Phone className="w-4 h-4" /> Call Support
                </a>
              )}
            </div>
          </div>

          {/* Body Content */}
          <div className="p-6 md:p-8 space-y-10">
            
            {/* Hero content banner */}
            {stay.heroContent && (
              <div 
                dangerouslySetInnerHTML={{ __html: stay.heroContent }}
                className="p-4 border-2 border-stone-800 bg-[#FFF9F2] italic text-stone-700 font-medium text-sm md:text-base leading-relaxed rounded-xl prose prose-stone max-w-none shadow-sm"
              />
            )}

            {/* Split layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              
              {/* LEFT COLUMN: Media images, Description, timings */}
              <div className="space-y-8">
                
                {/* Images grid/slider */}
                {stay.images && stay.images.length > 0 && (
                  <div className="space-y-3">
                    <div className="border-4 border-stone-800 rounded-2xl overflow-hidden aspect-[16/10] bg-[#EFECE6] shadow-sm">
                      <img 
                        src={stay.images[0]} 
                        alt={stay.altTexts && stay.altTexts[0] ? stay.altTexts[0] : stay.name} 
                        className="w-full h-full object-cover" 
                      />
                    </div>
                    {stay.images.length > 1 && (
                      <div className="grid grid-cols-3 gap-3">
                        {stay.images.slice(1, 4).map((imgUrl: string, idx: number) => (
                          <div key={idx} className="border-2 border-stone-800 rounded-xl overflow-hidden aspect-[4/3] bg-[#EFECE6]">
                            <img 
                              src={imgUrl} 
                              alt={stay.altTexts && stay.altTexts[idx + 1] ? stay.altTexts[idx + 1] : `${stay.name} gallery`} 
                              className="w-full h-full object-cover" 
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* About rich text */}
                {stay.about && (
                  <div className="space-y-3">
                    <h3 className="font-extrabold text-stone-900 border-b-4 border-stone-800 pb-1.5 text-lg flex items-center gap-2">
                      <Info className="w-5 h-5 text-stone-400" /> About the Property
                    </h3>
                    <div 
                      dangerouslySetInnerHTML={{ __html: stay.about }} 
                      className="text-stone-700 text-sm leading-relaxed prose prose-stone max-w-none"
                    />
                  </div>
                )}

                {/* Why Choose property */}
                {stay.whyChoose && (
                  <div className="space-y-3">
                    <h3 className="font-extrabold text-stone-900 border-b-4 border-stone-800 pb-1.5 text-lg flex items-center gap-2">
                      ★ Why Choose {stay.name}
                    </h3>
                    <div 
                      dangerouslySetInnerHTML={{ __html: stay.whyChoose }} 
                      className="text-stone-700 text-sm leading-relaxed prose prose-stone max-w-none ml-2"
                    />
                  </div>
                )}

                {/* Timings policies box */}
                <div className="p-5 border-2 border-stone-850 bg-white rounded-2xl space-y-4 font-semibold text-xs md:text-sm text-stone-850">
                  <h4 className="font-black text-stone-900 uppercase tracking-wider flex items-center gap-2 border-b border-stone-150 pb-2">
                    <Calendar className="w-5 h-5 text-[#D77E1E]" /> Room Timings & Policies
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-stone-400 text-xs">Standard Check-In:</span>
                      <p className="text-stone-950 font-bold mt-0.5 text-sm">{stay.checkInTime || "12:00 PM"}</p>
                    </div>
                    <div>
                      <span className="text-stone-400 text-xs">Standard Check-Out:</span>
                      <p className="text-stone-950 font-bold mt-0.5 text-sm">{stay.checkOutTime || "11:00 AM"}</p>
                    </div>
                  </div>
                  {stay.earlyCheckIn && (
                    <p className="text-stone-600 text-xs pt-1">
                      <span className="text-stone-950 font-bold">Early Check-In Policy:</span> {stay.earlyCheckIn}
                    </p>
                  )}
                  {stay.lateCheckOut && (
                    <p className="text-stone-600 text-xs">
                      <span className="text-stone-950 font-bold">Late Check-Out Policy:</span> {stay.lateCheckOut}
                    </p>
                  )}
                </div>

              </div>

              {/* RIGHT COLUMN: Rooms rates, amenities, proximity attractions */}
              <div className="space-y-8">
                
                {/* Room Pricing grid */}
                {stay.roomTypes && stay.roomTypes.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="font-extrabold text-stone-900 border-b-4 border-stone-800 pb-1.5 text-lg">
                      🏠 Room Rates & Tiers
                    </h3>
                    <div className="border-2 border-stone-800 overflow-hidden rounded-2xl bg-white shadow-sm">
                      <table className="w-full border-collapse text-left text-xs md:text-sm">
                        <thead>
                          <tr className="bg-stone-900 text-white font-bold uppercase tracking-wider">
                            <th className="p-3 border-r border-stone-800">Room Type</th>
                            <th className="p-3 border-r border-stone-800">Capacity</th>
                            <th className="p-3 border-r border-stone-800">Price Range</th>
                            <th className="p-3">Suitable For</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-800 font-bold text-stone-850">
                          {stay.roomTypes.map((room: any, rIdx: number) => (
                            <tr key={rIdx} className="hover:bg-stone-50 transition-colors">
                              <td className="p-3 border-r border-stone-800">{room.typeName}</td>
                              <td className="p-3 border-r border-stone-800">{room.capacity}</td>
                              <td className="p-3 border-r border-stone-800 text-orange-600 font-black">{room.priceRange}</td>
                              <td className="p-3">{room.bestSuitableFor}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Amenities & Facilities list */}
                {(stay.amenities || stay.facilities) && (
                  <div className="p-5 border-2 border-stone-800 bg-[#FAF8F5] rounded-2xl space-y-4">
                    {stay.amenities && (
                      <div className="space-y-2">
                        <h4 className="font-extrabold text-stone-900 text-sm uppercase tracking-wider">In-Room Amenities</h4>
                        <div dangerouslySetInnerHTML={{ __html: stay.amenities }} className="text-stone-700 text-xs md:text-sm leading-normal prose prose-stone list-inside ml-1" />
                      </div>
                    )}
                    {stay.facilities && (
                      <div className="space-y-2 pt-3 border-t border-stone-200">
                        <h4 className="font-extrabold text-stone-900 text-sm uppercase tracking-wider">Property Facilities</h4>
                        <div dangerouslySetInnerHTML={{ __html: stay.facilities }} className="text-stone-700 text-xs md:text-sm leading-normal prose prose-stone list-inside ml-1" />
                      </div>
                    )}
                  </div>
                )}

                {/* Proximity Attractions table */}
                {stay.attractions && stay.attractions.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="font-extrabold text-stone-900 border-b-4 border-stone-800 pb-1.5 text-lg flex items-center gap-2">
                      <Compass className="w-5 h-5 text-stone-400" /> Famous Landmarks & Distances
                    </h3>
                    <div className="border-2 border-stone-800 overflow-hidden rounded-2xl bg-white shadow-sm">
                      <table className="w-full border-collapse text-left text-xs md:text-sm">
                        <thead>
                          <tr className="bg-stone-900 text-white font-bold uppercase tracking-wider">
                            <th className="p-3 border-r border-stone-800">Attraction</th>
                            <th className="p-3 border-r border-stone-800">Distance</th>
                            <th className="p-3">Travel Time</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-800 font-bold text-stone-850">
                          {stay.attractions.map((attr: any, aIdx: number) => (
                            <tr key={aIdx} className="hover:bg-stone-50 transition-colors">
                              <td className="p-3 border-r border-stone-800">{attr.name}</td>
                              <td className="p-3 border-r border-stone-800 text-green-700">{attr.distance}</td>
                              <td className="p-3 font-black">{attr.time}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Property rules */}
                {stay.rules && (
                  <div className="space-y-3">
                    <h3 className="font-extrabold text-stone-900 border-b-4 border-stone-800 pb-1.5 text-lg">
                      📋 House Rules & Guidelines
                    </h3>
                    <div 
                      dangerouslySetInnerHTML={{ __html: stay.rules }} 
                      className="text-stone-700 text-xs md:text-sm leading-relaxed prose prose-stone list-inside bg-white p-4 border-2 border-stone-850 rounded-2xl shadow-sm max-h-48 overflow-y-auto"
                    />
                  </div>
                )}

              </div>

            </div>

            {/* FAQS Accordion */}
            {stay.faqs && stay.faqs.length > 0 && (
              <div className="space-y-4 pt-6 border-t-4 border-stone-800">
                <h3 className="font-black text-stone-900 text-2xl">Frequently Asked Questions</h3>
                <div className="space-y-3">
                  {stay.faqs.map((faq: any, fIdx: number) => (
                    <div key={fIdx} className="p-5 border-2 border-stone-800 bg-white rounded-2xl shadow-[3px_3px_0px_0px_rgba(28,25,23,1)]">
                      <p className="font-black text-stone-900 text-sm md:text-base">Q. {faq.question}</p>
                      <p className="text-stone-600 text-xs md:text-sm font-semibold mt-2 pl-4 border-l-4 border-[#D77E1E] leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Guest Reviews */}
            {stay.reviews && stay.reviews.length > 0 && (
              <div className="space-y-4 pt-6 border-t-4 border-stone-800">
                <h3 className="font-black text-stone-900 text-2xl">Guest Reviews & Feedback</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {stay.reviews.map((rev: any, rIdx: number) => (
                    <div key={rIdx} className="p-5 border-2 border-stone-800 bg-[#FAF8F5] rounded-2xl flex flex-col gap-3 shadow-[3px_3px_0px_0px_rgba(28,25,23,1)]">
                      <div className="flex justify-between items-center">
                        <span className="font-extrabold text-stone-900 text-sm md:text-base">{rev.name}</span>
                        <div className="flex items-center gap-0.5 text-amber-500">
                          {Array.from({ length: rev.rating || 5 }).map((_, sI) => (
                            <Star key={sI} className="w-4 h-4 fill-current" />
                          ))}
                        </div>
                      </div>
                      <p className="text-stone-600 text-xs md:text-sm italic font-semibold leading-relaxed">
                        "{rev.text}"
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Footer Back action */}
          <div className="p-6 border-t-4 border-stone-800 bg-[#FAF8F5] flex justify-between items-center">
            <Link 
              to={`/accommodation/${temple_name}?type=${activePathType}`}
              className="px-6 py-3 border-2 border-stone-800 bg-white text-stone-800 font-extrabold hover:bg-stone-50 transition-all shadow-[3px_3px_0px_0px_rgba(28,25,23,1)] flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Listings
            </Link>
            <p className="text-stone-400 font-bold text-xs md:text-sm">Verified Accommodation Partner</p>
          </div>

        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AccommodationDetails;
