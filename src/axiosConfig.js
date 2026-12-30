import axios from "axios";
import { toast } from "sonner";

// set the base backend URL for all requests
axios.defaults.baseURL = import.meta.env.VITE_BACKEND_BASE_URL;

// set cookies in every request
axios.defaults.withCredentials = true;

// Request Interceptor
axios.interceptors.request.use(
  (config) => {
    // Axios will automatically include the cookies (like access_token, refresh_token) with every request.
    return config;
  },
  (error) => Promise.reject(error)
);

// dedicated axios instance for refreshing access token (see the reason where its being used)
const refreshAxios = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_BASE_URL,
  withCredentials: true
})

let isRefreshing = false; // tag to prevent concurrent requests for refresh-token endpoint when it has already been triggered
let failedQueue = [];

const processQueue = (error) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });
  failedQueue = [];
};

let isRedirecting = false; // tag to prevent multiple triggers(toast & setTimeout) due to concurrent requests

const PUBLIC_AUTH_PATHS = ['/login', '/register', '/forgot-password', '/reset-password'];

const handleAuthFailure = () => {
  if (!PUBLIC_AUTH_PATHS.includes(window.location.pathname) && !isRedirecting) {
    isRedirecting = true;

    toast.error(
      "Your session has expired. Please login again to continue. Redirecting to login page...",
      { id: 'auth-error', duration: 4000 }
    );
    setTimeout(() => {
      window.location.href = '/login';
    }, 4000);
  }
};

// Response Interceptor
axios.interceptors.response.use(
  (response) => response, // positive response handling -> return response as it is without doing anything
  async (error) => { // errored response handling
    const originalRequest = error.config

    // status 401 is invalid/expired token
    if (error.response?.status === 401) {

      // if the token specifically expired, try to refresh it
      if (error.response.data?.message === 'Token has expired' && !originalRequest._retry) {
        // if a refresh is already in progress, queue this request
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then(() => axios(originalRequest)) // Retry once refresh completes
            .catch((err) => Promise.reject(err));
        }

        // otherwise, start the refresh process
        originalRequest._retry = true; // Prevents infinite loops if retry also fails
        isRefreshing = true;

        try {
          await refreshAxios.post("/auth/refresh-token");
          processQueue(null); // Resolve all queued requests
          // for refresh-token api, use dedicated axios instance that has no interceptors
          // using the same axios instance would trigger this interceptor again creating recursion which are more prone to bugs if not handeled properly
          // for example: if the refresh-token api returns error this interceptor would run again creating nested interceptor(recursion), only after its full execution it would move to catch block due to the recursive nature
          return axios(originalRequest); //retry the original request
        } catch (refreshAccessTokenError) { // Handle errors (e.g., refresh token expired or invalid)        
          processQueue(refreshAccessTokenError); // Reject all queued requests
          handleAuthFailure();
          return Promise.reject(refreshAccessTokenError);
        } finally {
          isRefreshing = false; // Always unlock when done
        }
      }

      handleAuthFailure();
    }

    // propagate other type of errors without doing anything
    return Promise.reject(error);
  }
);

export default axios;
