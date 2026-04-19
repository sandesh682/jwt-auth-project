import axios from "axios";
import { getAccessToken, setAccessToken } from "./token";

const api = axios.create({
  baseURL: "http://localhost:3000",
  withCredentials: true, // 🔥 required for refresh cookie
});

// 🔹 REQUEST INTERCEPTOR (attach access token)
api.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// 🔹 RESPONSE INTERCEPTOR (auto refresh)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If token expired → try refresh
    if (error.response?.status === 401 || error.response?.status === 403) {
      originalRequest._retry = true;

      try {
        const res = await axios.post(
          "http://localhost:3000/auth/refresh",
          {},
          { withCredentials: true },
        );

        const newToken = res.data.accessToken;

        // 🔥 update memory
        setAccessToken(newToken);

        // 🔥 retry original request
        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        return api(originalRequest);
      } catch (err) {
        console.log(err);
        console.log("Refresh failed → user needs login");
      }
    }

    return Promise.reject(error);
  },
);

export default api;
