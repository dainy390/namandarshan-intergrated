import React from 'react';
import { Video, MapPin, Home } from 'lucide-react';

interface SacredRitualProcessProps {
    puja: any;
}

const SacredRitualProcess: React.FC<SacredRitualProcessProps> = ({ puja }) => {
    if (!puja.process) return null;

    return (
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm">
            <h2 className="font-display text-2xl font-bold text-stone-900 mb-6">
                How the Process Works
            </h2>
            
            {/* Delivery Badges */}
            <div className="flex flex-wrap gap-3 mb-8">
                {puja.isOnline && (
                    <div className="flex items-center gap-1.5 bg-blue-50 border border-blue-200 text-blue-700 px-3 py-1.5 rounded-full font-semibold text-xs md:text-sm shadow-sm">
                        <Video className="w-4 h-4" /> Live Online Puja
                    </div>
                )}
                {puja.isTemple && (
                    <div className="flex items-center gap-1.5 bg-orange-50 border border-orange-200 text-orange-700 px-3 py-1.5 rounded-full font-semibold text-xs md:text-sm shadow-sm">
                        <MapPin className="w-4 h-4" /> Temple Visit Puja
                    </div>
                )}
                {puja.isHome && (
                    <div className="flex items-center gap-1.5 bg-green-50 border border-green-200 text-green-700 px-3 py-1.5 rounded-full font-semibold text-xs md:text-sm shadow-sm">
                        <Home className="w-4 h-4" /> At-Home Puja Service
                    </div>
                )}
            </div>

            <div 
                className="text-stone-700 text-lg leading-relaxed prose prose-stone max-w-none"
                dangerouslySetInnerHTML={{ __html: puja.process }}
            />
        </div>
    );
};

export default SacredRitualProcess;
