import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { ChevronRight, Check } from "lucide-react";

// Mock Data (In the future, this can be fetched from API based on slug)
type FeatureStatus = "yes" | "no" | "dash";

const accommodationData = [
  { id: 1, name: "Shri Kashi Vishwanath Dharamshala", distance: 200, distanceStr: "200 m", price: 350, ac: "yes" as FeatureStatus, food: "yes" as FeatureStatus, community: "dash" as FeatureStatus },
  { id: 2, name: "Annapurna Bhawan", distance: 350, distanceStr: "350 m", price: 250, ac: "no" as FeatureStatus, food: "yes" as FeatureStatus, community: "yes" as FeatureStatus },
  { id: 3, name: "Birla Dharamshala", distance: 450, distanceStr: "450 m", price: 500, ac: "yes" as FeatureStatus, food: "dash" as FeatureStatus, community: "dash" as FeatureStatus },
  { id: 4, name: "Gujarati Samaj Bhawan", distance: 600, distanceStr: "600 m", price: 300, ac: "yes" as FeatureStatus, food: "yes" as FeatureStatus, community: "yes" as FeatureStatus },
  { id: 5, name: "Marwari Sewa Sadan", distance: 700, distanceStr: "700 m", price: 400, ac: "yes" as FeatureStatus, food: "yes" as FeatureStatus, community: "yes" as FeatureStatus },
  { id: 6, name: "Jain Dharamshala Godowlia", distance: 800, distanceStr: "800 m", price: 350, ac: "no" as FeatureStatus, food: "yes" as FeatureStatus, community: "yes" as FeatureStatus },
  { id: 7, name: "South Indian Yatri Niwas", distance: 900, distanceStr: "900 m", price: 450, ac: "yes" as FeatureStatus, food: "yes" as FeatureStatus, community: "yes" as FeatureStatus },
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

const FeatureCell = ({ status }: { status: FeatureStatus }) => {
  if (status === "dash") return <div className="text-center text-stone-400 font-bold">—</div>;
  if (status === "yes") return <div className="w-6 h-6 mx-auto rounded flex items-center justify-center bg-[#D77E1E]"><Check className="w-4 h-4 text-white" strokeWidth={3} /></div>;
  return <div className="w-6 h-6 mx-auto rounded flex items-center justify-center border-2 border-stone-300 bg-white"></div>;
};

const Accommodation = () => {
  const { slug } = useParams();
  const [activeFilter, setActiveFilter] = useState("All");

  const filteredData = accommodationData.filter((item) => {
    if (activeFilter === "All") return true;
    if (activeFilter === "Budget") return item.price <= 350;
    if (activeFilter === "Community") return item.community === "yes";
    if (activeFilter === "AC Rooms") return item.ac === "yes";
    if (activeFilter === "With Food") return item.food === "yes";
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
          <span className="hover:text-[#D77E1E] transition-colors cursor-pointer">Accommodation</span>
          <ChevronRight className="w-4 h-4 mx-2" />
          <span className="text-stone-800 font-bold">Dharamshala near Kashi Vishwanath Temple</span>
        </div>

        {/* Header Section */}
        <div className="mb-10">
          <h1 className="text-4xl md:text-5xl font-bold font-display text-stone-900 mb-4 tracking-tight">
            Dharamshala Near Kashi Vishwanath Temple, Varanasi
          </h1>
          <p className="text-stone-600 text-lg max-w-3xl leading-relaxed italic">
            Find verified, budget-friendly dharamshalas within walking distance of Kashi Vishwanath.<br/>
            Compare price, distance, AC and food options — call directly to book your stay.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-12">
          {["All", "Budget", "Community", "AC Rooms", "With Food"].map((filter) => (
            <FilterPill
              key={filter}
              label={filter}
              active={activeFilter === filter}
              onClick={() => setActiveFilter(filter)}
            />
          ))}
        </div>

        {/* Comparison Table Section */}
        <div className="bg-white rounded-3xl shadow-sm border border-stone-200 overflow-hidden">
          <div className="px-6 py-5 border-b border-stone-200 bg-stone-50">
            <h2 className="text-xs uppercase tracking-widest font-bold text-stone-500">
              QUICK COMPARE · {filteredData.length} DHARAMSHALAS
            </h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="border-b border-stone-200 bg-white">
                  <th className="py-5 px-6 font-bold text-sm text-stone-800 uppercase tracking-wider w-[35%]">Dharamshala Name</th>
                  <th className="py-5 px-6 font-bold text-sm text-stone-800 uppercase tracking-wider">Distance from Temple</th>
                  <th className="py-5 px-6 font-bold text-sm text-stone-800 uppercase tracking-wider">Price From</th>
                  <th className="py-5 px-6 font-bold text-sm text-stone-800 uppercase tracking-wider text-center">AC</th>
                  <th className="py-5 px-6 font-bold text-sm text-stone-800 uppercase tracking-wider text-center">Food</th>
                  <th className="py-5 px-6 font-bold text-sm text-stone-800 uppercase tracking-wider text-center">Community</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200/60">
                {filteredData.map((item, idx) => (
                  <tr key={item.id} className={`hover:bg-stone-50 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-stone-50/30'}`}>
                    <td className="py-5 px-6 font-semibold text-stone-900 text-[15px] italic">
                      {item.name}
                    </td>
                    <td className="py-5 px-6 font-medium text-stone-600">
                      {item.distanceStr}
                    </td>
                    <td className="py-5 px-6 font-bold text-stone-800">
                      ₹ {item.price}
                    </td>
                    <td className="py-5 px-6">
                      <FeatureCell status={item.ac} />
                    </td>
                    <td className="py-5 px-6">
                      <FeatureCell status={item.food} />
                    </td>
                    <td className="py-5 px-6">
                      <FeatureCell status={item.community} />
                    </td>
                  </tr>
                ))}
                
                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-stone-500">
                      No Dharamshalas found matching this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Accommodation;
