import { Helmet } from 'react-helmet-async';

interface SEOProps {
    title?: string;
    description?: string;
    keywords?: string | string[];
    image?: string;
    url?: string;
    schemas?: any[];
    structuredData?: any;
}

const SEO = ({
    title,
    description,
    keywords,
    image = '/og-image.png', // You might want to ensure this file exists or update it
    url = window.location.href,
    schemas,
    structuredData
}: SEOProps) => {
    const siteTitle = "Namandarshan - Your Gateway to Divine India";
    const defaultDescription = "Book verified online darshan, puja, and offerings at India's most sacred temples. Experience spiritual journeys with ease and trust.";
    const defaultKeywords = "temple darshan booking, online puja booking, india pilgrimage, namandarshan, chadhava, prasadam";

    const fullTitle = title ? `${title}` : siteTitle;
    const metaDescription = description || defaultDescription;
    const metaKeywords = Array.isArray(keywords) ? keywords.join(', ') : (keywords || defaultKeywords);

    const renderStructuredData = (data: any) => {
        if (!data) return null;

        // If it's already an object, wrap in script tag
        if (typeof data === 'object') {
            try {
                return (
                    <script type="application/ld+json">
                        {JSON.stringify(data)}
                    </script>
                );
            } catch (e) {
                console.error("Failed to stringify structured data object", e);
                return null;
            }
        }

        // If it's a string, check if it contains script tags
        if (typeof data === 'string' && data.trim()) {
            if (data.includes('<script')) {
                // Extract content from all script tags
                const regex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
                const matches = [];
                let match;
                while ((match = regex.exec(data)) !== null) {
                    if (match[1] && match[1].trim()) {
                        matches.push(match[1].trim());
                    }
                }

                if (matches.length > 0) {
                    return matches.map((content, idx) => (
                        <script key={idx} type="application/ld+json">
                            {content}
                        </script>
                    ));
                }
            }

            // Otherwise, it's a raw JSON string
            return (
                <script type="application/ld+json">
                    {data.trim()}
                </script>
            );
        }

        return null;
    };

    return (
        <Helmet>
            {/* Standard Metadata */}
            <title>{fullTitle}</title>
            <meta name="description" content={metaDescription} />
            <meta name="keywords" content={metaKeywords} />

            {/* Performance Optimizations */}
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

            {/* Preload critical fonts from Google Fonts */}
            <link
                rel="preload"
                as="style"
                href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Poppins:wght@300;400;500;600;700&family=Tangerine:wght@400;700&display=swap"
            />
            {/* Load fonts asynchronously - no render blocking */}
            <link
                rel="stylesheet"
                href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Poppins:wght@300;400;500;600;700&family=Tangerine:wght@400;700&display=swap"
                media="print"
                onLoad={(e: any) => { 
                    if(e.target.media !== 'all') e.target.media = 'all'; 
                }}
            />
            <noscript>
                {`
                    <link 
                        rel="stylesheet" 
                        href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Poppins:wght@300;400;500;600;700&family=Tangerine:wght@400;700&display=swap" 
                    />
                `}
            </noscript>

            {/* Open Graph / Facebook */}
            <meta property="og:type" content="website" />
            <meta property="og:url" content={url} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={metaDescription} />
            <meta property="og:image" content={image} />

            {/* Twitter */}
            <meta property="twitter:card" content="summary_large_image" />
            <meta property="twitter:url" content={url} />
            <meta property="twitter:title" content={fullTitle} />
            <meta property="twitter:description" content={metaDescription} />
            <meta property="twitter:image" content={image} />

            {/* Canonical */}
            <link rel="canonical" href={url} />

            {/* JSON-LD Schemas */}
            {schemas && schemas.map((schema, index) => (
                <script key={index} type="application/ld+json">
                    {JSON.stringify(schema)}
                </script>
            ))}

            {/* Robust Structured Data handling */}
            {renderStructuredData(structuredData)}
        </Helmet>
    );
};

export default SEO;
