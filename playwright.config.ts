import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  use: { baseURL: "http://127.0.0.1:3218", channel: "chrome" },
  webServer: {
    command: "npm run start -- -p 3218",
    url: "http://127.0.0.1:3218",
    reuseExistingServer: false,
    env: { TELEGRAM_BOT_TOKEN: "", TELEGRAM_CHAT_ID: "" },
  },
});
