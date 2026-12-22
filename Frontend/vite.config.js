import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

const PROXY_TARGET = process.env.VITE_PROXY_TARGET || "http://127.0.0.1:8000";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      // Forward /api requests to the Express backend during local development
      "/api": {
        target: PROXY_TARGET,
        changeOrigin: true,
        configure(proxy) {
          proxy.on("error", (err, _req, res) => {
            if (
              res &&
              typeof res.writeHead === "function" &&
              !res.headersSent &&
              !res.writableEnded
            ) {
              res.writeHead(503, { "Content-Type": "application/json" });
              res.end(
                JSON.stringify({
                  statusCode: 503,
                  data: null,
                  message: `Backend server is unreachable at ${PROXY_TARGET}. Run "npm run dev" inside Backend/.`,
                  success: false,
                  errors: [err?.code || "ECONNREFUSED"],
                })
              );
            }
          });
        },
      },
    },
  },
});
