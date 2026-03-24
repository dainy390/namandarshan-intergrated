import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

export default function ScrollToTop() {
    const { pathname, search, hash } = useLocation();
    const navigationType = useNavigationType();
    const scrollKey = `scroll-pos-${pathname}${search}${hash}`;

    // Set scroll restoration to manual to prevent browser interference
    useEffect(() => {
        if ('scrollRestoration' in window.history) {
            window.history.scrollRestoration = 'manual';
        }
    }, []);

    useEffect(() => {
        if (navigationType === "POP") {
            const savedPosition = sessionStorage.getItem(scrollKey);
            if (savedPosition) {
                const targetY = parseInt(savedPosition, 10);
                let attempts = 0;
                const maxAttempts = 30; // Wait up to 3 seconds for content

                const tryScroll = () => {
                    const scrollHeight = document.documentElement.scrollHeight;
                    const viewportHeight = window.innerHeight;

                    // If we can scroll to the target, or we've tried for long enough
                    if (scrollHeight >= targetY + viewportHeight || attempts >= maxAttempts) {
                        window.scrollTo(0, targetY);
                    } else {
                        attempts++;
                        setTimeout(tryScroll, 100);
                    }
                };

                tryScroll();
            }
        } else {
            // Standard new navigation (PUSH/REPLACE)
            window.scrollTo(0, 0);
        }
    }, [pathname, search, hash, navigationType, scrollKey]);

    useEffect(() => {
        const handleScroll = () => {
            // Only save if we're not currently in a POP navigation restoral phase
            // (Standard behavior: save the current scroll as we go)
            sessionStorage.setItem(scrollKey, window.scrollY.toString());
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [scrollKey]);

    return null;
}
