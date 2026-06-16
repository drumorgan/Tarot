import { defineConfig } from "vite";

// Deployed to a subdirectory on InMotion cPanel via FTP.
// Relative base keeps asset paths working regardless of mount point.
export default defineConfig({
  base: "./",
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
