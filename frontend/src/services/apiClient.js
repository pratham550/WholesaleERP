import axios from "axios";
import { clearTokens, getAccessToken, getRefreshToken, setAccessToken } from "../lib/tokenStorage";

const baseURL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const apiClient = axios.create({ baseURL });

apiClient.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

let refreshPromise = null;

function redirectToLogin() {
    clearTokens();
    if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
    }
}

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const { config, response } = error;
        const isAuthEndpoint = config?.url?.startsWith("/auth/");

        if (response?.status === 401 && !config._retried && !isAuthEndpoint) {
            const refreshToken = getRefreshToken();
            if (!refreshToken) {
                redirectToLogin();
                return Promise.reject(error);
            }

            config._retried = true;
            try {
                if (!refreshPromise) {
                    refreshPromise = axios
                        .post(`${baseURL}/auth/refresh`, { refresh_token: refreshToken })
                        .finally(() => {
                            refreshPromise = null;
                        });
                }
                const { data } = await refreshPromise;
                setAccessToken(data.access_token);
                config.headers.Authorization = `Bearer ${data.access_token}`;
                return apiClient(config);
            } catch (refreshError) {
                redirectToLogin();
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default apiClient;
