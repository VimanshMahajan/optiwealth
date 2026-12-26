import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || "http://localhost:8080";

const api = axios.create({
    baseURL,
    headers: {
        "Content-Type": "application/json",
    },
});

// Interceptor to attach token if present
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token && config.headers) {
        config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
            const isAuthRequest = error.config?.url?.startsWith("/auth/");
            if (!isAuthRequest) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                if (window.location.pathname !== "/login") {
                    window.location.replace("/login");
                }
            }
        }
        return Promise.reject(error);
    },
);

export default api;

export const searchSymbols = async (query: string, limit = 20): Promise<string[]> => {
    const response = await api.get<string[]>("/api/symbols", {
        params: { query, limit },
    });
    return response.data;
};
