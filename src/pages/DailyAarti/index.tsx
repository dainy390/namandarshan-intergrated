import React from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { ShareGuide } from "@/components/common/ShareGuide";

const DailyAarti = () => {
    return (
        <div className="min-h-screen flex flex-col pt-32 md:pt-48 bg-background">
            <SEO
                title="Daily Live Aarti & Darshan"
                description="Experience the divine with live daily aarti and spiritual ceremonies directly from the temple."
                keywords={["daily aarti", "live aarti", "online darshan", "temple aarti"]}
            />
            <Header />

            <main className="flex-1 w-full min-h-[600px] md:min-h-[750px] bg-[#111111] overflow-hidden relative">
                {/* Embedded Vercel App */}
                <iframe
                    src="https://cosmic-compass-drab.vercel.app/"
                    title="Daily Aarti"
                    className="absolute inset-0 w-full h-full border-0"
                    allowFullScreen
                    loading="lazy"
                ></iframe>
            </main>

            <div className="bg-background py-8 border-t border-white/10">
                <div className="container mx-auto px-4 text-center">
                    <ShareGuide />
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default DailyAarti;
