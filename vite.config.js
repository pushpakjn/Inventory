import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/*.png"],
      manifest: {
        name: "Supash Inventory",
        short_name: "Inventory",
        start_url: "/",
        display: "standalone",
        theme_color: "#2563eb",
        background_color: "#ffffff",
        icons: [
          {
            src: "/assets/logo.png",
            sizes: "192x192",
            type: "image/png"
          },
          {
            src: "/assets/logo.png",
            sizes: "512x512",
            type: "image/png"
          }
        ]
      }
    })
  ]
});
