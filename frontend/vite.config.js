import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": "/src" },
  },
  // wagmi / viem need `global` to be defined in browser context
  define: {
    global: "globalThis",
  },
  // Optimise chunking for large wallet deps
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("wagmi") || id.includes("viem") || id.includes("@rainbow-me/rainbowkit") || id.includes("@tanstack") || id.includes("@walletconnect")) {
            return "wallet-core";
          }
          if (id.includes("react") || id.includes("react-dom") || id.includes("react-router-dom")) {
            return "react-vendor";
          }
        },
      },
    },
  },
});
