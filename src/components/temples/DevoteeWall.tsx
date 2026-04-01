import { MapPin, ArrowRight, Layers, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import DevoteeContributionCard from "@/pages/DevoteeWall/components/DevoteeContributionCard";
import RealDevoteeSidebar from "@/pages/DevoteeWall/components/RealDevoteeSidebar";
import { devoteeContributions, devoteeJourneys, devoteeReviews } from "@/data/devoteeWallData";

const DevoteeWall = () => {
    return (
        <section className="my-12 animate-fade-in relative z-10">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 border-b border-gray-100 pb-8 px-2 max-w-7xl mx-auto">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <div className="bg-orange-100 p-1.5 rounded-lg">
                            <Layers className="w-5 h-5 text-orange-600" />
                        </div>
                        <span className="text-orange-600 font-bold tracking-widest text-[10px] uppercase">Community Impact</span>
                    </div>
                    <h2 className="font-display text-4xl font-extrabold text-[#5d1414] mb-2 leading-tight">
                        The Devotee Wall
                    </h2>
                    <p className="text-gray-500 max-w-md text-[14px] leading-relaxed">
                        Journey through the eyes of the community. See real moments, shared devotion, and sacred stories.
                    </p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3">
                    <Link to="/devotee-wall" className="w-full sm:w-auto">
                        <Button className="w-full sm:w-auto bg-orange-600 hover:bg-orange-700 text-white rounded-full px-8 py-5 h-auto text-sm font-bold transition-all duration-300 hover:scale-105 hover:shadow-xl shadow-orange-100 flex items-center justify-center gap-2 group border-none">
                            Explore Full Wall
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Button>
                    </Link>
                    <Button 
                        variant="outline"
                        className="w-full sm:w-auto border-gray-200 text-gray-600 hover:bg-gray-50 rounded-full px-8 py-5 h-auto text-sm font-bold transition-all"
                        onClick={() => document.getElementById('templeName')?.focus()}
                    >
                        Post Your Story
                    </Button>
                </div>
            </div>

            {/* Social Grid Layout */}
            <div className="container mx-auto max-w-7xl">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Left Feed (70%) */}
                    <div className="lg:w-[70%] space-y-2">
                        <div className="mb-6 flex items-center justify-between px-2">
                            <h3 className="text-xl font-bold text-gray-800">Community Feed</h3>
                            <span className="text-xs text-gray-400 font-medium tracking-wide uppercase">Most Recent</span>
                        </div>
                        
                        <div className="space-y-0">
                            {devoteeContributions.slice(0, 3).map((contribution) => (
                                <DevoteeContributionCard key={contribution.id} {...contribution} />
                            ))}
                        </div>
                        
                        <div className="pt-8 text-center bg-gray-50/50 rounded-[40px] py-16 border border-dashed border-orange-100">
                            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-orange-50">
                                <ChevronRight className="w-6 h-6 text-orange-400" />
                            </div>
                            <h4 className="text-lg font-bold text-gray-800 mb-2">That's just the beginning!</h4>
                            <p className="text-gray-500 text-sm mb-8 max-w-xs mx-auto">Discover thousands of more spiritual journeys on our dedicated wall page.</p>
                            <Link to="/devotee-wall">
                                <Button 
                                    className="bg-white border-2 border-orange-200 text-orange-600 hover:bg-orange-600 hover:text-white hover:border-orange-600 rounded-full px-10 py-4 h-auto font-black transition-all duration-500 shadow-sm"
                                >
                                    View All Devotee Stories
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {/* Right Sidebar (30%) */}
                    <div className="lg:w-[30%]">
                        <RealDevoteeSidebar 
                            journeys={devoteeJourneys} 
                            reviews={devoteeReviews} 
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default DevoteeWall;
