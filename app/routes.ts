import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("projects", "routes/projects.tsx"),
  route("resume", "routes/resume.tsx"),
  route("devlog", "routes/devlog.tsx"),
  route("photos", "routes/photos.tsx"),
  route("about", "routes/about.tsx"),
  route("lab", "routes/lab.tsx"),
  route("log", "routes/log.tsx"),
  route("room", "routes/room.tsx"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
