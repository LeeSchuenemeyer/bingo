import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      "/copilotkit": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      // CopilotKit transitively imports langium which needs vscode-jsonrpc;
      // safe to stub for browser builds.
      external: ["vscode-jsonrpc/lib/common/events.js"],
    },
  },
  optimizeDeps: {
    exclude: ["vscode-jsonrpc"],
  },
});
