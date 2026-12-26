import axios from "axios";

// Public configuration only; VITE_* values are included in the client bundle.
export const API_URL = import.meta.env.VITE_API_URL;

const api = axios.create({ baseURL: API_URL });

export default api;
