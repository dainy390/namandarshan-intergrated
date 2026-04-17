import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

export default function ScrollToTop() {
    const { pathname, search, hash } = useLocation();
    const navigationType = useNavigationType();
    const scrollKey = `scroll-pos-${pathname}${search}${hash}`;
    const scrollLock = useRef<boolean>(true);

    // Set scroll restoration to manual to prevent browser interference
    useEffect(() => {
        if ('scrollRestoration' in window.history) {
            window.history.scrollRestoration = 'manual';
        }
    }, []);

    useEffect(() => {
        let active = true;
        scrollLock.current = true; // Lock saving during navigation restoration

        if (navigationType === "POP") {
            const savedPosition = sessionStorage.getItem(scrollKey);
            if (savedPosition) {
                const targetY = parseInt(savedPosition, 10);
                let attempts = 0;
                const maxAttempts = 50; // Try for up to 5 seconds

                const tryScroll = () => {
                    if (!active) return;

                    const scrollHeight = document.documentElement.scrollHeight;
                    const viewportHeight = window.innerHeight;

                    if (scrollHeight >= targetY + viewportHeight || attempts >= maxAttempts) {
                        window.scrollTo({ top: targetY, left: 0, behavior: 'instant' });
                        // Unlock slightly after successful restoration to prevent bounce
                        setTimeout(() => { if (active) scrollLock.current = false; }, 100);
                    } else {
                        attempts++;
                        setTimeout(tryScroll, 100);
                    }
                };

                tryScroll();
            } else {
                scrollLock.current = false;
            }
        } else {
            // Standard new navigation (PUSH/REPLACE)
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
            // Unlock slightly after instant scroll
            setTimeout(() => { if (active) scrollLock.current = false; }, 100);
        }

        return () => { active = false; };
    }, [pathname, search, hash, navigationType, scrollKey]);

    useEffect(() => {
        const handleScroll = () => {
            // ONLY save if we are not actively in a routing/restoration phase
            if (!scrollLock.current) {
                sessionStorage.setItem(scrollKey, window.scrollY.toString());
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [scrollKey]);

    return null;
}
