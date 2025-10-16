import axios from 'axios';

//3000 is the port where backend server is running
const API = axios.create({
  baseURL: 'http://localhost:3000',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = token;
  return config;
});

export default API;
