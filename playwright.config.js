export default {
  testMatch: "*.spec.js",
  timeout: 90000,
  workers: 1,
  use: { baseURL: "http://localhost:4173" },
  webServer: {
    command: "npm run preview",
    url: "http://localhost:4173",
    reuseExistingServer: true,
  },
  projects: ["chromium", "firefox", "webkit"].map((browserName) => ({
    name: browserName,
    use: {
      browserName,
      ...(browserName === "chromium"
        ? {
            channel: "chromium",
            launchOptions: {
              args: [
                "--use-gl=angle",
                "--use-angle=swiftshader",
                "--enable-unsafe-swiftshader",
                "--ignore-gpu-blocklist",
              ],
            },
          }
        : {}),
    },
  })),
};
