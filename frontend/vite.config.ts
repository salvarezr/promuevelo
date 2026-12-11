import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    // Permite acceder al dev server a través de túneles ngrok para pruebas
    // internas (ver README). No usar así en producción.
    allowedHosts: [".ngrok-free.app"],
    // El frontend llama a /api/* en vez de a la URL del backend directamente.
    // Así, al exponer solo el frontend vía ngrok, las llamadas a la API viajan
    // por el mismo origen/dominio público — sin esto, la pantalla de aviso de
    // ngrok intercepta el preflight CORS de cualquier POST/PUT y rompe el login.
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
      // Fotos/logo/banner subidos por los negocios, servidos por el backend.
      "/uploads": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
});
