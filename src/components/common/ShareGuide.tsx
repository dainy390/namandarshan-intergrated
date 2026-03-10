import React from 'react';
import { Share2, Facebook, Twitter, Link as LinkIcon, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface ShareGuideProps {
    title?: string;
    className?: string;
}

export const ShareGuide: React.FC<ShareGuideProps> = ({ title = "Share this guide", className = "" }) => {
    const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
    const encodedUrl = encodeURIComponent(currentUrl);

    const shareLinks = {
        whatsapp: `https://wa.me/?text=${encodedUrl}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
        twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}`
    };

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(currentUrl);
            toast.success('Link copied to clipboard!');
        } catch (err) {
            toast.error('Failed to copy link');
        }
    };

    return (
        <div className={`p-6 rounded-2xl bg-white shadow-sm border border-gray-100 ${className}`}>
            <div className="flex items-center gap-3 mb-6">
                <Share2 className="w-5 h-5 text-gray-700" />
                <h3 className="text-lg font-bold text-gray-900">{title}</h3>
            </div>

            <div className="grid grid-cols-4 gap-2">
                <Button
                    variant="outline"
                    className="w-full flex items-center justify-center h-10 rounded-xl border-gray-100 bg-gray-50/50 text-gray-700 hover:bg-orange-50 hover:border-orange-200 hover:text-orange-600 transition-all duration-300 shadow-sm px-1"
                    onClick={() => window.open(shareLinks.whatsapp, '_blank')}
                >
                    <span className="font-semibold text-xs tracking-wide">WA</span>
                </Button>
                <Button
                    variant="outline"
                    className="w-full flex items-center justify-center h-10 rounded-xl border-gray-100 bg-gray-50/50 text-gray-700 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all duration-300 shadow-sm px-1"
                    onClick={() => window.open(shareLinks.facebook, '_blank')}
                >
                    <Facebook className="w-4 h-4" />
                </Button>
                <Button
                    variant="outline"
                    className="w-full flex items-center justify-center h-10 rounded-xl border-gray-100 bg-gray-50/50 text-gray-700 hover:bg-sky-50 hover:border-sky-200 hover:text-sky-600 transition-all duration-300 shadow-sm px-1"
                    onClick={() => window.open(shareLinks.twitter, '_blank')}
                >
                    <Twitter className="w-4 h-4" />
                </Button>
                <Button
                    variant="outline"
                    className="w-full flex items-center justify-center h-10 rounded-xl border-gray-100 bg-gray-50/50 text-gray-700 hover:bg-orange-50 hover:border-orange-200 hover:text-orange-600 transition-all duration-300 shadow-sm px-1"
                    onClick={handleCopyLink}
                >
                    <span className="font-semibold text-xs tracking-wide">Copy</span>
                </Button>
            </div>
        </div>
    );
};
