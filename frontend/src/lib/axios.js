import axios from "axios";

// in production, there's no localhost so we have to make this dynamic
const BASE_URL = import.meta.env.MODE === "development" ? "http://localhost:5001/api" : "/api";

const api = axios.create({
    baseURL: BASE_URL,
    withCredentials: true, // the login session is an HttpOnly cookie
});

// A 401 from anywhere but the login/register calls means the session ended: tell the app to show the login page.
api.interceptors.response.use(
    (r) => r,
    (error) => {
        if (error.response?.status === 401 && !error.config?.url?.startsWith("/auth/")) {
            window.dispatchEvent(new Event("auth-expired"));
        }
        return Promise.reject(error);
    }
);

export default api;
