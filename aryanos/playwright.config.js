import base from "../playwright.config.js";
export default {
  ...base,
  webServer: undefined,
  globalSetup: "./serve.js",
  testDir: ".",
  testMatch: "shell.spec.js",
  use: { baseURL: "http://127.0.0.1:4201" },
};
