import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { ChevronRight, Phone, ArrowRight, CheckCircle2, Footprints, MapPin, Utensils, Snowflake, Users, Accessibility } from "lucide-react";

const accommodationData = [
  {
    id: 1,
    name: "Mahakaleshwar Bhakt Niwas",
    price: 1250,
    verified: true,
    walkingTime: "3 min",
    distance: "200 m",
    subtitle: "Safest 3 AM walk",
    food: "Prasadam",
    ac: "AC",
    occupancy: "Open",
    accessibility: "Lift + wheelchair",
    phoneNumber: "+91 92532 81189",
    slug: "mahakaleshwar"
  },
  {
    id: 2,
    name: "Yadav Dharamshala",
    price: 900,
    verified: true,
    walkingTime: "2 min",
    distance: "200 m",
    subtitle: "Closest to gate",
    food: "None",
    ac: "No AC",
    occupancy: "Families",
    accessibility: "Stairs only",
    phoneNumber: null,
    slug: "mahakaleshwar"
  },
  {
    id: 3,
    name: "Balmukund Aashram",
    price: 800,
    verified: true,
    walkingTime: "5 min",
    distance: "400 m",
    subtitle: "Top solo pick",
    food: "None",
    ac: "AC",
    occupancy: "Open",
    accessibility: "Ground floor rooms",
    phoneNumber: "+91 734 255 0563",
    slug: "mahakaleshwar"
  },
  {
    id: 4,
    name: "Shree Hatkeshwar Dham",
    price: 1000,
    verified: true,
    walkingTime: "8 min",
    distance: "550 m",
    subtitle: "Lift available",
    food: "None",
    ac: "AC",
    occupancy: "Open",
    accessibility: "Lift + lockers",
    phoneNumber: "+91 734 255 9277",
    slug: "mahakaleshwar"
  },
  {
    id: 5,
    name: "Ramanuj Kot",
    price: 500,
    verified: true,
    walkingTime: "10 min",
    distance: "700 m",
    subtitle: "Best for elders",
    food: "Veg meals",
    ac: "AC",
    occupancy: "Open",
    accessibility: "Ramps + ground",
    phoneNumber: "+91 734 258 4402",
    slug: "mahakaleshwar"
  },
  {
    id: 6,
    name: "Agarwal Bhawan",
    price: 800,
    verified: true,
    walkingTime: "12 min",
    distance: "850 m",
    subtitle: "Group dorm",
    food: "Veg meals",
    ac: "AC",
    occupancy: "Open",
    accessibility: "No lift, 16-bed",
    phoneNumber: null,
    slug: "mahakaleshwar"
  }
];

const FilterPill = ({ active, label, onClick }: { active: boolean, label: string, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`px-6 py-2 rounded-full font-medium text-sm transition-all shadow-sm ${
      active 
        ? "bg-[#D77E1E] text-white border-transparent" 
        : "bg-white text-stone-700 border border-stone-300 hover:border-stone-400"
    }`}
  >
    {label}
  </button>
);

const DharamshalaCard = ({ data }: { data: any }) => {
  return (
    <div className="bg-[#FAF8F5] border-2 border-stone-800 p-4 rounded-xl flex flex-col gap-4 shadow-[4px_4px_0px_0px_rgba(28,25,23,1)]">
      {/* Image Placeholder */}
      <div className="w-full h-40 border-2 border-stone-800 bg-[#EFECE6] flex items-center justify-center relative overflow-hidden">
        {/* Simple SVG temple line art */}
        <svg viewBox="0 0 100 50" className="w-full h-full opacity-40 px-4" preserveAspectRatio="none">
          <path d="M10 50 L10 30 L30 10 L50 30 L50 50 Z" stroke="currentColor" fill="none" strokeWidth="2" />
          <path d="M50 50 L50 35 L65 20 L80 35 L80 50 Z" stroke="currentColor" fill="none" strokeWidth="2" />
          <path d="M80 50 L80 40 L90 30 L100 40 L100 50 Z" stroke="currentColor" fill="none" strokeWidth="2" />
        </svg>
      </div>

      {/* Header */}
      <div className="flex justify-between items-start mt-1">
        <h3 className="font-bold text-stone-900 text-lg leading-tight w-[60%] font-display">
          {data.name}
        </h3>
        <div className="font-bold text-stone-800 text-sm text-right">
          ₹{data.price}<span className="font-medium text-stone-500">/n</span>
        </div>
      </div>

      {/* Badges */}
      <div className="flex flex-wrap gap-2 text-[11px] font-bold tracking-wide">
        {data.verified && (
          <div className="flex items-center gap-1 border border-red-400 text-red-600 px-2 py-1 rounded-full bg-white shadow-sm">
            <CheckCircle2 className="w-3 h-3" /> Naman verified
          </div>
        )}
        <div className="flex items-center gap-1 border border-green-400 text-green-700 px-2 py-1 rounded-full bg-green-50 shadow-sm">
          <Footprints className="w-3 h-3" /> {data.walkingTime}
        </div>
        <div className="flex items-center gap-1 border border-stone-400 text-stone-700 px-2 py-1 rounded-full bg-white shadow-sm">
          {data.distance}
        </div>
      </div>

      {/* Subtitle */}
      <div className="italic text-stone-600 text-sm font-medium mt-1">
        {data.subtitle}
      </div>

      {/* Amenities Grid */}
      <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-[13px] text-stone-800 font-bold mt-2 mb-2">
        <div className="flex items-center gap-2">
          <Utensils className="w-4 h-4 text-stone-400" /> {data.food}
        </div>
        <div className="flex items-center gap-2">
          <Snowflake className="w-4 h-4 text-stone-400" /> {data.ac}
        </div>
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#2E86C1]" /> {data.occupancy}
        </div>
        <div className="flex items-center gap-2">
          <Accessibility className="w-4 h-4 text-[#2E86C1]" /> {data.accessibility}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-2 mt-auto pt-2">
        {data.phoneNumber ? (
          <button className="flex-grow bg-[#D77E1E] text-white font-bold py-2.5 px-3 border-2 border-stone-800 shadow-[2px_2px_0px_0px_rgba(28,25,23,1)] hover:bg-[#b86a16] transition-colors flex items-center justify-center gap-2 text-sm rounded-none">
            <Phone className="w-4 h-4" /> {data.phoneNumber}
          </button>
        ) : (
          <button className="flex-grow bg-white text-stone-800 font-bold py-2.5 px-3 border-2 border-stone-800 shadow-[2px_2px_0px_0px_rgba(28,25,23,1)] text-sm rounded-none" disabled>
            Number unverified
          </button>
        )}
        <button className="bg-white text-stone-800 font-bold py-2.5 px-4 border-2 border-stone-800 shadow-[2px_2px_0px_0px_rgba(28,25,23,1)] hover:bg-stone-50 transition-colors flex items-center justify-center gap-1 text-sm whitespace-nowrap rounded-none">
          Details <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

const Accommodation = () => {
  const { slug } = useParams();
  const [activeFilter, setActiveFilter] = useState("All");

  const filteredData = accommodationData.filter((item) => {
    if (activeFilter === "All") return true;
    if (activeFilter === "Budget") return item.price <= 800;
    if (activeFilter === "AC Rooms") return item.ac === "AC";
    if (activeFilter === "With Food") return item.food !== "None";
    return true;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFCF6] font-sans text-stone-800">
      <SEO title="Accommodation Near Temple | Naman Darshan" />
      <Header />

      <main className="flex-grow pt-40 md:pt-48 lg:pt-52 pb-24 px-4 md:px-8 lg:px-12 max-w-7xl mx-auto w-full">
        {/* Breadcrumbs */}
        <div className="flex items-center text-sm text-stone-500 mb-8 font-medium">
          <Link to="/" className="hover:text-[#D77E1E] transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2" />
          <Link to="/accommodation" className="hover:text-[#D77E1E] transition-colors">Accommodation</Link>
          <ChevronRight className="w-4 h-4 mx-2" />
          <span className="text-stone-800 font-bold capitalize">Dharamshala near {slug?.replace(/-/g, ' ')}</span>
        </div>

        {/* Header Section */}
        <div className="mb-10">
          <h1 className="text-4xl md:text-5xl font-bold font-display text-stone-900 mb-4 tracking-tight capitalize">
            Dharamshalas Near {slug?.replace(/-/g, ' ')}
          </h1>
          <p className="text-stone-600 text-lg max-w-3xl leading-relaxed italic">
            Find verified, budget-friendly dharamshalas within walking distance.<br/>
            Compare price, distance, AC and food options — call directly to book your stay.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-12">
          {["All", "Budget", "AC Rooms", "With Food"].map((filter) => (
            <FilterPill
              key={filter}
              label={filter}
              active={activeFilter === filter}
              onClick={() => setActiveFilter(filter)}
            />
          ))}
        </div>

        {/* Cards Grid Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredData.map((item) => (
            <DharamshalaCard key={item.id} data={item} />
          ))}
        </div>
        
        {filteredData.length === 0 && (
          <div className="py-12 text-center text-stone-500 font-medium">
            No Dharamshalas found matching this filter.
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Accommodation;
