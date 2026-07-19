import axios from "axios";

const API = axios.create({
 baseURL: 'http://localhost:5000/api/', // Phone দিয়ে Test করলে এইটা Use কর
  withCredentials: false // ← এটা MUST False রাখ
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export const createGuestPost = (data) => API.post('/guest-posts', data);
export const getGuestPosts = (type) => API.get(`/guest-posts?type=${type}`);
export default API;