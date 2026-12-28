import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The backend's CORS policy only allows http://localhost:5173, so fail loudly
// instead of silently moving to another port.
const server = { host: "localhost", port: 5173, strictPort: true };

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server,
  preview: server,
});
