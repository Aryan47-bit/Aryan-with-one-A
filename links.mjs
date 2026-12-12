import { links, projects } from "./profile.ts";
await Promise.all(
  [
    ...Object.values(links),
    ...projects.map((p) => "https://github.com/" + p.source),
    "https://pypi.org/project/pystl-cpp/",
    "https://raunakmsit.vercel.app/",
    "https://www.wfg.woodwind.org/flute/",
  ].map(async (url) => {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      console.log(res.status, url);
      if (!res.ok) process.exitCode = 1;
      await res.body?.cancel();
    } catch (e) {
      console.log(url, e.cause?.code || e.name);
      process.exitCode = 1;
    }
  }),
);
