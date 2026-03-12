import React from 'react';
import { Share2, Facebook, Twitter, Link as LinkIcon, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface ShareGuideProps {
    title?: string;
    className?: string;
}

const WhatsAppIcon = () => (
    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" xmlns="http://www.w3.org/2000/svg">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
);

const XIcon = () => (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.932zm-1.292 19.487h2.039L6.486 3.24H4.298l13.311 17.399z" />
    </svg>
);

export const ShareGuide: React.FC<ShareGuideProps> = ({ title = "Share", className = "" }) => {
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
        <div className={`flex items-center gap-3 bg-white/80 backdrop-blur-sm p-2 px-4 rounded-full border border-gray-100 shadow-sm ${className}`}>
            <span className="text-sm font-bold text-gray-500 mr-1">{title}</span>
            
            <div className="flex items-center gap-2">
                <button
                    className="p-2 rounded-full text-green-600 hover:bg-green-50 transition-colors"
                    onClick={() => window.open(shareLinks.whatsapp, '_blank')}
                    title="Share on WhatsApp"
                >
                    <WhatsAppIcon />
                </button>
                
                <button
                    className="p-2 rounded-full text-blue-600 hover:bg-blue-50 transition-colors"
                    onClick={() => window.open(shareLinks.facebook, '_blank')}
                    title="Share on Facebook"
                >
                    <Facebook className="w-5 h-5" />
                </button>
                
                <button
                    className="p-2 rounded-full text-black hover:bg-gray-100 transition-colors"
                    onClick={() => window.open(shareLinks.twitter, '_blank')}
                    title="Share on X"
                >
                    <XIcon />
                </button>
                
                <button
                    className="p-2 rounded-full text-gray-600 hover:bg-gray-100 transition-colors"
                    onClick={handleCopyLink}
                    title="Copy Link"
                >
                    <LinkIcon className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
};
