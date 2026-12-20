
import axios from "axios";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://real-estate-management-system-3r4y-dbtkxg7t1.vercel.app/",
  withCredentials: true,
});

export default axiosInstance;
