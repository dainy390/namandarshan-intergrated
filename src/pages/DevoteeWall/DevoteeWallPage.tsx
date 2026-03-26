import React, { useEffect, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { devoteeContributions, devoteeJourneys, devoteeReviews } from "@/data/devoteeWallData";
import DevoteeContributionCard from "./components/DevoteeContributionCard";
import RealDevoteeSidebar from "./components/RealDevoteeSidebar";
import { ChevronDown, Sparkles } from "lucide-react";

const DevoteeWallPage: React.FC = () => {
  const [visibleItems, setVisibleItems] = useState(3);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleLoadMore = () => {
    setIsLoading(true);
    // Simulate API delay
    setTimeout(() => {
      setVisibleItems(prev => Math.min(prev + 3, devoteeContributions.length));
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50/50 font-roboto">
      <SEO
        title="Devotee Wall - Real Spiritual Journeys"
        description="Share and explore real devotee experiences, spiritual journeys, and temple visits from millions across India."
        keywords={["Devotee Wall", "Temple Reviews", "Spiritual Stories", "Spiritual Community", "India Temples"]}
      />
      
      <Header />
      
      <main className="flex-grow pt-32 pb-16">
        {/* Social Hero Header */}
        <div className="bg-white border-b border-gray-100 mb-12 py-16 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,rgba(255,165,0,0.05),transparent)] pointer-events-none"></div>
          <div className="w-full px-6 text-center relative z-10">
            <div className="inline-flex items-center gap-2 bg-orange-100/50 border border-orange-200 px-4 py-1.5 rounded-full text-orange-700 text-xs font-bold uppercase tracking-widest mb-6 animate-fade-in">
              <Sparkles className="w-3.5 h-3.5" />
              Community Space
            </div>
            <h1 className="font-display text-5xl md:text-6xl font-black text-[#5d1414] mb-4 tracking-tight">
              The Devotee Wall
            </h1>
            <p className="text-xl text-gray-500 leading-relaxed">
              Witness the power of faith through thousands of real stories shared by our global community.
            </p>
          </div>
        </div>

        {/* Social Feed Grid */}
        <div className="w-full px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left Post Feed (col-span-8) */}
            <div className="lg:col-span-8">
              <div className="mb-8 flex items-center justify-between px-2">
                <h2 className="text-2xl font-bold text-gray-900">Spiritual Feed</h2>
                <div className="flex items-center gap-2 text-sm text-gray-400 font-medium">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  Recently Updated
                </div>
              </div>
              
              <div className="space-y-0">
                {devoteeContributions.slice(0, visibleItems).map((contribution) => (
                  <DevoteeContributionCard key={contribution.id} {...contribution} />
                ))}
              </div>
              
              {visibleItems < devoteeContributions.length && (
                <div className="mt-12 text-center pb-12">
                  <button 
                    onClick={handleLoadMore}
                    disabled={isLoading}
                    className="group relative px-10 py-4 bg-white border-2 border-orange-100 text-orange-600 font-black rounded-full shadow-sm hover:border-orange-500 hover:shadow-orange-100 hover:shadow-xl transition-all duration-300 flex items-center gap-3 mx-auto disabled:opacity-50"
                  >
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <>
                        Load More Stories
                        <ChevronDown className="w-5 h-5 group-hover:translate-y-1 transition-transform" />
                      </>
                    )}
                  </button>
                </div>
              )}

              {visibleItems >= devoteeContributions.length && (
                <div className="mt-12 text-center py-12 border-t border-gray-100">
                   <p className="text-gray-400 font-medium italic">You've reached the end of the wall. 🙏</p>
                </div>
              )}
            </div>

            {/* Right Community Sidebar (col-span-4) */}
            <div className="lg:col-span-4">
              <RealDevoteeSidebar 
                journeys={devoteeJourneys} 
                reviews={devoteeReviews} 
              />
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default DevoteeWallPage;
