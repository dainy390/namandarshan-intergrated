const DEFAULT_DEV_API_BASE_URL = "http://localhost:5001";
const DEFAULT_PROD_API_BASE_URL = "https://api.namandarshan.com";
const LEGACY_PROD_API_BASE_URL = "http://52.66.103.126:5001";

const trimTrailingSlash = (value: string) => value.replace(/\/$/, "");

const isAbsoluteUrl = (value: string) => /^https?:\/\//i.test(value);

export const getApiBaseUrl = () => {
    // Priority: VITE_API_URL (as requested by user) > VITE_API_BASE_URL > Defaults
    const envBaseUrl = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL)?.trim();

    if (import.meta.env.DEV) {
        return trimTrailingSlash(envBaseUrl || DEFAULT_DEV_API_BASE_URL);
    }

    if (!envBaseUrl) {
        return ""; // Relative URL
    }

    if (!isAbsoluteUrl(envBaseUrl)) {
        return DEFAULT_PROD_API_BASE_URL;
    }

    try {
        const resolvedUrl = new URL(envBaseUrl);
        const normalizedBaseUrl = trimTrailingSlash(resolvedUrl.toString());

        if (normalizedBaseUrl === LEGACY_PROD_API_BASE_URL) {
            return DEFAULT_PROD_API_BASE_URL;
        }

        if (typeof window !== "undefined" && resolvedUrl.origin === window.location.origin) {
            return DEFAULT_PROD_API_BASE_URL;
        }

        return normalizedBaseUrl;
    } catch (error) {
        console.warn("Invalid VITE_API_BASE_URL detected. Falling back to default production API.", error);
        return DEFAULT_PROD_API_BASE_URL;
    }
};

/**
 * Constructs a full API URL.
 * If the path is already an absolute URL (e.g., S3 URL), returns it unchanged.
 * @param path - The API endpoint path or full URL
 * @returns Full URL
 */
export const getApiUrl = (path: string) => {
    if (isAbsoluteUrl(path)) {
        return path;
    }
    const base = getApiBaseUrl();
    const endpoint = path.startsWith("/") ? path : `/${path}`;

    return `${base}${endpoint}`;
};

export const readJsonResponse = async <T = any>(response: Response): Promise<T> => {
    const payload = await response.text();
    const contentType = response.headers.get("content-type") || "";

    if (!payload && response.ok) {
        return {} as T;
    }

    if (!contentType.toLowerCase().includes("application/json")) {
        console.error(`[API] Unexpected content-type: "${contentType}". Body preview:`, payload.slice(0, 500));
        throw new Error("Server returned an unexpected (non-JSON) response. This usually happens if the API URL is wrong or the server is down.");
    }

    try {
        return JSON.parse(payload) as T;
    } catch (error) {
        console.error("[API] Failed to parse JSON response:", error, "Body preview:", payload.slice(0, 500));
        throw new Error("Server returned an unreadable response. Please refresh and try again.");
    }
};

// Simple helper for those who just want the base string
export const API_URL = getApiBaseUrl();
