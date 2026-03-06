import { useEffect, useRef, useCallback } from "react";
import { getApiUrl } from "@/utils/api";

interface UseFormAbandonmentTrackerOptions {
    isOpen: boolean;
    formType: string;
    serviceName?: string;
    formData: Record<string, any>;
}

/**
 * Tracks form abandonment by auto-saving partial form data to the server.
 *
 * - Generates a sessionId per modal open.
 * - Debounces saves (2s) as user types.
 * - Marks as "abandoned" on close (if user typed anything).
 * - Exposes markConverted() to call on successful submit.
 */
export function useFormAbandonmentTracker({
    isOpen,
    formType,
    serviceName = "",
    formData,
}: UseFormAbandonmentTrackerOptions) {
    const sessionIdRef = useRef<string | null>(null);
    const isConvertedRef = useRef(false);
    const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const hasDirtyDataRef = useRef(false);

    // Check if the user has typed anything meaningful
    const hasData = useCallback((data: Record<string, any>): boolean => {
        return Object.values(data).some((val) => {
            if (typeof val === "string") return val.trim().length > 0;
            if (typeof val === "number") return val > 0;
            return !!val;
        });
    }, []);

    // Save to server (fire-and-forget, no blocking the UI)
    const saveDump = useCallback(
        (status: "in_progress" | "abandoned" | "converted") => {
            const sid = sessionIdRef.current;
            if (!sid) return;

            // Don't save if there's no data at all
            if (status !== "converted" && !hasData(formData)) return;

            const payload = {
                sessionId: sid,
                formType,
                formData,
                serviceName,
                pageUrl: window.location.href,
                status,
                userAgent: navigator.userAgent,
            };

            // Use sendBeacon for abandoned (page might be closing) and fetch for others.
            // sendBeacon is more reliable during page unload.
            if (status === "abandoned" && navigator.sendBeacon) {
                const blob = new Blob([JSON.stringify(payload)], {
                    type: "application/json",
                });
                navigator.sendBeacon(getApiUrl("/api/form-dumps"), blob);
            } else {
                fetch(getApiUrl("/api/form-dumps"), {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                    keepalive: true,
                }).catch(() => {
                    // Silently fail — this is background tracking, not critical
                });
            }
        },
        [formData, formType, serviceName, hasData]
    );

    // Generate sessionId when modal opens
    useEffect(() => {
        if (isOpen) {
            sessionIdRef.current = `fd_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
            isConvertedRef.current = false;
            hasDirtyDataRef.current = false;
        }
    }, [isOpen]);

    // Debounced auto-save on form data change
    useEffect(() => {
        if (!isOpen || !sessionIdRef.current) return;

        if (hasData(formData)) {
            hasDirtyDataRef.current = true;
        } else {
            return; // Don't save empty forms
        }

        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        debounceTimerRef.current = setTimeout(() => {
            saveDump("in_progress");
        }, 2000);

        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, [isOpen, formData, saveDump, hasData]);

    // Handle modal close → mark as abandoned
    useEffect(() => {
        if (!isOpen && sessionIdRef.current && !isConvertedRef.current && hasDirtyDataRef.current) {
            saveDump("abandoned");
            sessionIdRef.current = null;
        }
    }, [isOpen, saveDump]);

    // Expose markConverted for successful submit
    const markConverted = useCallback(() => {
        isConvertedRef.current = true;
        saveDump("converted");
    }, [saveDump]);

    return { markConverted };
}
