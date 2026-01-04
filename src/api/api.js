import axios from "axios";

const api = axios.create({
    baseURL: "https://inventory-backend-production-c61b.up.railway.app",
    withCredentials: true,
});

export default api;
