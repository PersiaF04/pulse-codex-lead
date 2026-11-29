import { defineConfig } from "@playwright/test";

const url = "http://localhost:4173";
export default defineConfig({
  testDir: "e2e",
  use: { baseURL: url },
  webServer: { command: "npm run build && npx vite preview --port 4173", url, reuseExistingServer: true },
});
