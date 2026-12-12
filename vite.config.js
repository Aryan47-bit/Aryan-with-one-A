import { projects } from "./profile.ts";
export default {
  build: {
    rollupOptions: {
      input: [
        "index.html",
        "resume/index.html",
        "credits/index.html",
        ...projects.map((p) => "projects/" + p.slug + "/index.html"),
      ],
    },
  },
};
