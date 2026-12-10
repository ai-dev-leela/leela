import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api" });
export const imageUrl = (path) => path ? `http://localhost:8000${path}` : "";
export default api;
