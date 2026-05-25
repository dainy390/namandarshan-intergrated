import { Users, Check } from "lucide-react";

export default function PujaWhoShouldDo({ puja }: { puja: any }) {
    // Dynamic data from backend, fallback if empty
    const targetAudience = puja.whoShouldDo && puja.whoShouldDo.length > 0
        ? puja.whoShouldDo
        : [
            "Individuals facing continuous obstacles in career or business.",
            "Families seeking harmony, peace, and protection from negative energies.",
            "Anyone wishing to express gratitude and seek divine blessings for health."
        ];

    return (
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
                <Users className="w-6 h-6 text-stone-700" />
                <h3 className="font-display text-2xl font-bold text-stone-900">Who Should Do This Puja?</h3>
            </div>
            
            <div 
                className="text-stone-700 text-lg leading-relaxed prose prose-stone max-w-none"
                dangerouslySetInnerHTML={{ __html: puja.whoShouldDo || "Information not available." }}
            />
        </div>
    );
}
