import { preview } from "vite";
export default async function setup() {
  const server = await preview({
    configFile: "aryanos/vite.config.js",
    preview: { host: "127.0.0.1", port: 4201, strictPort: true },
  });
  return () => server.close();
}
