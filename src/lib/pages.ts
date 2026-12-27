import type { UiKey } from "./i18n";

/** Site pages in navigation order (left rail, mobile menu and footer). */
export const PAGES = [
  { path: "/team", key: "nav.team" },
  { path: "/robot", key: "nav.robot" },
  { path: "/research", key: "nav.research" },
  { path: "/publications", key: "nav.publications" },
  { path: "/achievements", key: "nav.achievements" },
  { path: "/media", key: "nav.media" },
  { path: "/join", key: "nav.join" },
  { path: "/contact", key: "nav.contact" },
] as const satisfies readonly { path: string; key: UiKey }[];
