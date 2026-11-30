import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:4321" },
  webServer: {
    // --ignore-lock keeps it in the foreground: Astro 7 otherwise hands off to a background server and exits.
    command: "npx astro preview --port 4321 --ignore-lock",
    url: "http://localhost:4321/",
    reuseExistingServer: true,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] }, grep: /@mobile/ },
  ],
});
