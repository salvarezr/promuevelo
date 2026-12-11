import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  // Evita la pantalla de advertencia de ngrok en túneles gratuitos, que
  // devolvería HTML en vez de JSON para las llamadas a la API.
  headers: { "ngrok-skip-browser-warning": "true" },
});
