import React from "react";
import { Users, Shield, Award, MapPin, CheckCircle, Trophy, Rocket, Star } from "lucide-react";
import { DevoteeJourney, DevoteeReview } from "@/data/devoteeWallData";
import SidebarReviewCarousel from "./SidebarReviewCarousel";

interface RealDevoteeSidebarProps {
  journeys: DevoteeJourney[];
  reviews: DevoteeReview[];
}

const RealDevoteeSidebar: React.FC<RealDevoteeSidebarProps> = ({ journeys, reviews }) => {
  return (
    <div className="space-y-8 sticky top-32">
      {/* Top Devotees (New Section) */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-5">
          <Trophy className="w-16 h-16 text-orange-600" />
        </div>
        
        <h3 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-2">
          <Award className="w-5 h-5 text-orange-600" />
          Top Devotees
        </h3>
        
        <div className="space-y-4">
          {journeys.slice(0, 3).map((devotee, index) => (
            <div key={devotee.id} className="flex items-center justify-between group cursor-pointer">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-orange-100">
                    <img src={devotee.avatar} alt={devotee.name} className="w-full h-full object-cover" />
                  </div>
                  {index === 0 && (
                    <div className="absolute -top-1 -right-1 bg-yellow-400 text-[8px] font-bold rounded-full w-4 h-4 flex items-center justify-center border-2 border-white">
                      1
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-[13px] group-hover:text-orange-600 transition-colors">
                    {devotee.name}
                  </h4>
                  <p className="text-[10px] text-gray-400">{devotee.templesVisited} Temples Visited</p>
                </div>
              </div>
              <button className="text-[11px] font-bold text-orange-600 hover:text-orange-700 bg-orange-50 px-3 py-1 rounded-full transition-colors">
                Follow
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Journeys (New Section) - Visual Grid */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-2">
          <Rocket className="w-5 h-5 text-orange-600" />
          Recent Journeys
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {journeys.map((j, i) => (
            <div key={i} className="relative aspect-square rounded-2xl overflow-hidden group cursor-pointer bg-gray-100">
              <img 
                src={j.avatar} 
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-110" 
                alt="Journey" 
              />
              <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/60 to-transparent">
                <p className="text-[10px] text-white font-bold truncate">{j.city}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reviews Carousel */}
      <div className="pt-2">
        <div className="flex items-center gap-2 mb-4 px-2">
          <div className="flex -space-x-1">
             {[1,2,3,4].map(i => (
               <div key={i} className="w-5 h-5 rounded-full border border-white bg-gray-200 overflow-hidden">
                 <img src={`https://i.pravatar.cc/20?u=${i}`} alt="" />
               </div>
             ))}
          </div>
          <span className="text-[11px] text-gray-500 font-medium">Loved by 40M+ devotees</span>
        </div>
        <SidebarReviewCarousel reviews={reviews} />
      </div>

      {/* Trust Stats - Modernized */}
      <div className="bg-gradient-to-br from-[#5d1414] to-[#8b1e1e] rounded-[32px] p-8 text-white shadow-xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform duration-700">
          <Shield className="w-24 h-24" />
        </div>
        
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase mb-6 border border-white/10">
            <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
            Verified Platform
          </div>
          
          <div className="space-y-6">
            <div>
              <div className="text-3xl font-extrabold mb-1">40M+</div>
              <p className="text-white/60 text-xs font-medium uppercase tracking-wider">Devotees Strong</p>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
                   <CheckCircle className="w-3.5 h-3.5 text-orange-400" />
                </div>
                <span className="text-xs font-semibold">100% Spiritual Authenticity</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
                   <CheckCircle className="w-3.5 h-3.5 text-orange-400" />
                </div>
                <span className="text-xs font-semibold">Live Darshan 24/7 Access</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RealDevoteeSidebar;
