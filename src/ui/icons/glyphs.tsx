import type { ReactNode } from "react";

/*
 * The game's icons: clean line glyphs on a 24-unit grid, drawn with the
 * current text colour (stroke 1.8, round ends). Every icon in the panels,
 * the top bar and the Screen stage's desktop is one of these.
 */

const PATHS = {
  // A soft eight-ray spark.
  claude: (
    <>
      <path d="M12 3.2v17.6M3.2 12h17.6M5.8 5.8l12.4 12.4M18.2 5.8 5.8 18.2" strokeWidth="2.6" />
      <circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none" />
    </>
  ),
  cards: (
    <>
      <rect x="3.5" y="5" width="10.5" height="14.5" rx="2.2" transform="rotate(-10 8.75 12.25)" />
      <rect x="9.5" y="4.5" width="10.5" height="14.5" rx="2.2" transform="rotate(8 14.75 11.75)" fill="currentColor" fillOpacity="0.18" />
      <path d="M15 9.4c-1.4 1.3-2.6 2.2-2.6 3.4a1.3 1.3 0 0 0 2.4.7l.2 1.6m0-5.7c1.4 1.3 2.6 2.2 2.6 3.4a1.3 1.3 0 0 1-2.4.7" strokeWidth="1.5" />
    </>
  ),
  code: (
    <>
      <path d="m8.5 7.5-5 4.5 5 4.5M15.5 7.5l5 4.5-5 4.5M13.5 5l-3 14" />
    </>
  ),
  cert: (
    <>
      <path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21H11" />
      <path d="M14 3l5 5v2.5M14 3v5h5M8 9h3M8 12.5h5" />
      <circle cx="16" cy="15" r="3" />
      <path d="m14.4 17.6-.9 3.9 2.5-1.3 2.5 1.3-.9-3.9" />
    </>
  ),
  doc: (
    <>
      <path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z" />
      <path d="M14 3v5h5M8.5 12.5h7M8.5 16h7M8.5 9h3" />
    </>
  ),
  folder: (
    <>
      <path d="M3 7.5V6a1.5 1.5 0 0 1 1.5-1.5h4.4l2 2.2h8.6A1.5 1.5 0 0 1 21 8.2v9.3a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" />
      <path d="M3 9.5h18" />
    </>
  ),
  trash: (
    <>
      <path d="M4 6.5h16M9.5 6.5V4.8a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1.7M6 6.5l1 12.6a1.6 1.6 0 0 0 1.6 1.4h6.8a1.6 1.6 0 0 0 1.6-1.4l1-12.6M10 10.5v6M14 10.5v6" />
    </>
  ),
  pdf: (
    <>
      <path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z" />
      <path d="M14 3v5h5M8.5 12h7M8.5 15h7M8.5 18h4" />
    </>
  ),
  email: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="m3.8 7 8.2 6 8.2-6" />
    </>
  ),
  formula: (
    <>
      <rect x="3.5" y="4" width="17" height="16" rx="2" />
      <path d="M3.5 9h17M9.5 9v11M3.5 14.5h17" />
    </>
  ),
  products: (
    <>
      <path d="M12.6 3.5H19a1.5 1.5 0 0 1 1.5 1.5v6.4a1.5 1.5 0 0 1-.44 1.06l-7.6 7.6a1.5 1.5 0 0 1-2.12 0l-6.4-6.4a1.5 1.5 0 0 1 0-2.12l7.6-7.6a1.5 1.5 0 0 1 1.06-.44z" />
      <circle cx="16.5" cy="7.5" r="1.4" fill="currentColor" />
    </>
  ),
  landing: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 8.5h18M6 6.3h.01M8.5 6.3h.01M7 12.5h10M9 15.5h6" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.2 5 6v5.6c0 4.3 3 7.7 7 9.2 4-1.5 7-4.9 7-9.2V6z" />
      <path d="m9 12 2.2 2.2L15.5 10" />
    </>
  ),
  mug: (
    <>
      <path d="M5 8h11v7.5A4.5 4.5 0 0 1 11.5 20h-2A4.5 4.5 0 0 1 5 15.5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16" />
      <path d="M8.5 3.5c-.6.8.6 1.4 0 2.3M12 3.5c-.6.8.6 1.4 0 2.3" />
    </>
  ),
  headphones: (
    <>
      <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
      <rect x="3.5" y="14" width="4.5" height="6.5" rx="1.6" />
      <rect x="16" y="14" width="4.5" height="6.5" rx="1.6" />
    </>
  ),
  ring: (
    <>
      <circle cx="12" cy="10" r="6.5" />
      <circle cx="12" cy="10" r="3.2" />
      <path d="M12 16.5V21M9 21h6" />
    </>
  ),
  battery: (
    <>
      <rect x="2.5" y="7.5" width="17" height="9" rx="2.2" />
      <path d="M21.5 10.5v3" />
      <rect x="4.5" y="9.5" width="3" height="5" rx="0.8" fill="currentColor" stroke="none" />
    </>
  ),
  bolt: <path d="M13.2 2.8 5.5 13.2h6l-1 8 7.8-10.6h-6z" fill="currentColor" strokeWidth="1.2" />,
  gift: (
    <>
      <rect x="3.5" y="8" width="17" height="4" rx="1" />
      <path d="M5 12v7a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-7M12 8v12.5" />
      <path d="M12 8c-1.2-3-5.6-4.4-5.6-1.6 0 1.4 2.2 1.6 5.6 1.6zm0 0c1.2-3 5.6-4.4 5.6-1.6 0 1.4-2.2 1.6-5.6 1.6z" />
    </>
  ),
  music: (
    <>
      <path d="M9 17.5V5.5l11-2v12" />
      <circle cx="6.5" cy="17.5" r="2.5" />
      <circle cx="17.5" cy="15.5" r="2.5" />
    </>
  ),
  camera: (
    <>
      <rect x="3" y="6.5" width="13" height="11" rx="2.2" />
      <path d="m16 10.5 5-3v9l-5-3" />
    </>
  ),
  send: <path d="M12 19V5M6 11l6-6 6 6" strokeWidth="2.4" />,
  bell: (
    <>
      <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z" />
      <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
    </>
  ),
  spade: <path d="M12 3.5c-3 3.4-7 5.8-7 9.4a3.6 3.6 0 0 0 6.2 2.5L10 20.5h4l-1.2-5.1A3.6 3.6 0 0 0 19 12.9c0-3.6-4-6-7-9.4z" fill="currentColor" stroke="none" />,

  // --- Shell ---------------------------------------------------------------
  coin: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M14.6 9.2c-.5-.9-1.5-1.4-2.6-1.4-1.5 0-2.6.8-2.6 2 0 2.8 5.4 1.4 5.4 4.3 0 1.2-1.2 2.1-2.8 2.1-1.2 0-2.2-.5-2.7-1.4M12 6.2v1.6M12 16.2v1.6" />
    </>
  ),
  trend: <path d="m3.5 17 5.5-5.5 3.5 3.5 7.5-7.5M15 7.5h5v5" />,
  flag: (
    <>
      <path d="M5.5 21V3.8" />
      <path d="M5.5 4.5h11.8l-2.6 4 2.6 4H5.5" fill="currentColor" fillOpacity="0.22" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7.5" width="18" height="12.5" rx="2" />
      <path d="M8.5 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h4a1.5 1.5 0 0 1 1.5 1.5v2M3 13h18M11 13v1.5h2V13" />
    </>
  ),
  robot: (
    <>
      <rect x="4.5" y="8" width="15" height="11" rx="3" />
      <path d="M12 8V5M2.5 12.5v3M21.5 12.5v3M9.5 16h5" />
      <circle cx="12" cy="4" r="1" fill="currentColor" />
      <circle cx="9" cy="12.3" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="15" cy="12.3" r="1.3" fill="currentColor" stroke="none" />
    </>
  ),
  book: (
    <>
      <path d="M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z" />
      <path d="M12 6.5V20" />
    </>
  ),
  wrench: <path d="M14.5 4.2a4.6 4.6 0 0 0-4.8 6.1L3.9 16.1a1.9 1.9 0 0 0 2.7 2.7l5.8-5.8a4.6 4.6 0 0 0 6.1-4.8l-2.8 2.8-2.6-.6-.6-2.6z" />,
  sofa: (
    <>
      <path d="M5 11V8.5A2.5 2.5 0 0 1 7.5 6h9A2.5 2.5 0 0 1 19 8.5V11" />
      <path d="M3 13a2 2 0 0 1 4 0v1.5h10V13a2 2 0 0 1 4 0v4.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5zM6 19v1.5M18 19v1.5" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2.2" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2" />
    </>
  ),

  // --- Places and emblems --------------------------------------------------
  laptop: (
    <>
      <rect x="4.5" y="5" width="15" height="10.5" rx="1.6" />
      <path d="M2.5 18.5h19l-1.5-3H4z" />
    </>
  ),
  bed: (
    <>
      <path d="M3 19.5V5.5M3 15.5h18v4M21 15.5v-2.5a3 3 0 0 0-3-3h-7v5.5" />
      <rect x="5" y="10.5" width="4.5" height="3" rx="1.2" />
    </>
  ),
  flask: (
    <>
      <path d="M9.5 3.5h5M10.3 3.5v5.6L5 18.3a1.5 1.5 0 0 0 1.3 2.2h11.4a1.5 1.5 0 0 0 1.3-2.2l-5.3-9.2V3.5" />
      <path d="M7.4 14.5h9.2" />
    </>
  ),
  building: (
    <>
      <path d="M4.5 21V5a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 15.5 5v16M15.5 9.5H18a1.5 1.5 0 0 1 1.5 1.5v10M3 21h18" />
      <path d="M8 7.5h1M11 7.5h1M8 11h1M11 11h1M8 14.5h1M11 14.5h1M9 21v-3h2v3" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.2 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.2-3.5-8.5S9.6 5.9 12 3.5z" />
    </>
  ),
  planet: (
    <>
      <circle cx="12" cy="12" r="5.8" />
      <path d="M7.2 9.4C3.6 8.6 1.6 9 2.1 10.2c.8 2 6.6 4.6 12.4 6 4.6 1.1 7.8 1.1 7.4-.1-.3-.8-1.8-1.9-4.4-3" />
    </>
  ),

  // --- Things --------------------------------------------------------------
  cap: (
    <>
      <path d="M12 4.5 2 9.5l10 5 10-5z" />
      <path d="M6 11.5v4.5c3.5 2.6 8.5 2.6 12 0v-4.5M22 9.5v5" />
    </>
  ),
  flame: <path d="M12 21c-3.9 0-6.5-2.6-6.5-6.1 0-3.4 2.5-5.2 3.4-8.4 1.8 1.1 2.4 3 2.3 4.5 1.4-.9 2.4-3.6 1.9-7.5 3.8 2.3 5.4 6.6 5.4 11.2 0 3.6-2.6 6.3-6.5 6.3z" />,
  wifi: (
    <>
      <path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.4a9.5 9.5 0 0 1 13 0M8.6 15.7a5 5 0 0 1 6.8 0" />
      <circle cx="12" cy="19" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2" />
      <circle cx="8.5" cy="9.5" r="1.8" />
      <path d="m3.5 17.5 5-4.5 3.5 3 3.5-3.5 5 5" />
    </>
  ),
  desk: (
    <>
      <path d="M2.5 10.5h19M4.5 10.5V20M19.5 10.5V20M13.5 10.5V20M13.5 14.5h6" />
      <rect x="7" y="3.5" width="7" height="5" rx="1" />
      <path d="M10.5 8.5v2" />
    </>
  ),
  pen: (
    <>
      <path d="M15.5 4.5 19.5 8.5 8.5 19.5 3.5 20.5l1-5z" />
      <path d="m13 7 4 4" />
    </>
  ),
  palette: (
    <>
      <path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.3 0 1.8-.9 1.4-2-.5-1.4.2-2.8 1.8-2.8h2.1a3.2 3.2 0 0 0 3.2-3.2C20.5 7.3 16.7 3.5 12 3.5z" />
      <circle cx="7.8" cy="11" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="10.5" cy="7.3" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15" cy="7.8" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  chat: (
    <>
      <path d="M4 5.5h16a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-9l-5 3.5v-3.5H4A1.5 1.5 0 0 1 2.5 16V7A1.5 1.5 0 0 1 4 5.5z" />
      <path d="M7.5 11.5h.01M12 11.5h.01M16.5 11.5h.01" strokeWidth="2.4" />
    </>
  ),
  box: (
    <>
      <path d="M12 3 3.5 7.5v9L12 21l8.5-4.5v-9z" />
      <path d="M3.5 7.5 12 12l8.5-4.5M12 12v9M7.8 5.3l8.5 4.5" />
    </>
  ),
  wand: (
    <>
      <path d="M4 20 15 9M13 7l4 4" />
      <path d="M18.5 2.8v3.4M16.8 4.5h3.4M8.5 3.8v2.4M7.3 5h2.4M19.5 13.8v2.4M18.3 15h2.4" />
    </>
  ),
  megaphone: (
    <>
      <path d="M3.5 10v4a1.5 1.5 0 0 0 1.5 1.5h2.5l9 4.5V4L7.5 8.5H5A1.5 1.5 0 0 0 3.5 10z" />
      <path d="m7.5 15.5 1.5 5h2.5l-1-4.2M20 9.5a3.5 3.5 0 0 1 0 5" />
    </>
  ),
  keyboard: (
    <>
      <rect x="2" y="6.5" width="20" height="11" rx="2" />
      <path d="M6 10h.01M9 10h.01M12 10h.01M15 10h.01M18 10h.01M6 13.5h.01M18 13.5h.01M9 13.5h6" strokeWidth="2.2" />
    </>
  ),
  monitor: (
    <>
      <rect x="2.5" y="4" width="19" height="12.5" rx="1.8" />
      <path d="M9 20.5h6M12 16.5v4M6 12.5l3-3 2.5 2 4-4 2.5 2" />
    </>
  ),
  chip: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="1.8" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="0.8" />
      <path d="M9.5 6V3M14.5 6V3M9.5 21v-3M14.5 21v-3M6 9.5H3M6 14.5H3M21 9.5h-3M21 14.5h-3" />
    </>
  ),
  fan: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <circle cx="12" cy="12" r="1.4" />
      <path d="M12 10.6c-.4-2.3.4-4.3 2.6-4.6 1.4 2 .2 3.8-1.6 4.9M13.4 12c2.3-.4 4.3.4 4.6 2.6-2 1.4-3.8.2-4.9-1.6M12 13.4c.4 2.3-.4 4.3-2.6 4.6-1.4-2-.2-3.8 1.6-4.9M10.6 12c-2.3.4-4.3-.4-4.6-2.6 2-1.4 3.8-.2 4.9 1.6" />
    </>
  ),
  chair: (
    <>
      <path d="M7.5 12V5.5A2.5 2.5 0 0 1 10 3h4a2.5 2.5 0 0 1 2.5 2.5V12" />
      <rect x="5.5" y="12" width="13" height="3.5" rx="1.5" />
      <path d="M12 15.5v3.5M7.5 21l4.5-2 4.5 2M4.5 9.5V12M19.5 9.5V12" />
    </>
  ),
  plant: (
    <>
      <path d="M7 14.5h10l-1.3 6h-7.4zM12 14.5V9" />
      <path d="M12 10C12 6.5 9.5 4.5 5.5 4.5c0 3.5 2.4 5.5 6.5 5.5zM12 9c0-3 2.2-5 6.5-5 0 3.2-2.2 5-6.5 5z" />
    </>
  ),
  key: (
    <>
      <circle cx="7.5" cy="14.5" r="4" />
      <path d="m10.4 11.6 9.1-9.1M16.5 5.5l2.5 2.5M14 8l2 2" />
    </>
  ),
  checklist: (
    <>
      <path d="m4 6.5 1.5 1.5 3-3M4 12.5l1.5 1.5 3-3M4 18.5l1.5 1.5 3-3M11.5 6.5h9M11.5 12.5h9M11.5 18.5h9" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 6.5h9M17 6.5h3M4 12h3M11 12h9M4 17.5h11M19 17.5h1" />
      <circle cx="15" cy="6.5" r="2" />
      <circle cx="9" cy="12" r="2" />
      <circle cx="17" cy="17.5" r="2" />
    </>
  ),
  presentation: (
    <>
      <path d="M2.5 4h19M4 4v10.5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V4M12 15.5V18M8.5 21l3.5-3 3.5 3" />
      <path d="m7.5 12 3-3 2 2 4-4" />
    </>
  ),
  trophy: (
    <>
      <path d="M7 4h10v5a5 5 0 0 1-10 0z" />
      <path d="M7 6H4.5a3 3 0 0 0 3 4M17 6h2.5a3 3 0 0 1-3 4M12 14v3.5M8 20.5h8M9.5 20.5l.8-3h3.4l.8 3" />
    </>
  ),
  chart: (
    <>
      <path d="M4 3.5v16.5h16.5" />
      <path d="M7.5 16v-3M11.5 16V9.5M15.5 16v-5M19.5 16V5.5" strokeWidth="2.4" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6" />
      <path d="M15.5 4.9a3.2 3.2 0 0 1 0 6.2M17.5 14.3c2 .8 3.5 2.8 3.5 5.7" />
    </>
  ),
  star: <path d="m12 3.2 2.6 5.5 6 .8-4.4 4.1 1.1 6-5.3-2.9-5.3 2.9 1.1-6-4.4-4.1 6-.8z" />,
  door: (
    <>
      <path d="M5.5 21V4.5A1.5 1.5 0 0 1 7 3h10a1.5 1.5 0 0 1 1.5 1.5V21M3.5 21h17" />
      <circle cx="15" cy="12.5" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  exit: (
    <>
      <path d="M13.5 3.5H6A1.5 1.5 0 0 0 4.5 5v14A1.5 1.5 0 0 0 6 20.5h7.5" />
      <path d="M10 12h10.5M17 8.5l3.5 3.5-3.5 3.5" />
    </>
  ),
  window: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="1.5" />
      <path d="M12 3v18M4 12h16" />
    </>
  ),
  plane: <path d="M10.2 20.5 12 14l-5.5-.2-1.8 2.4H3l1.2-4.2L3 7.8h1.7l1.8 2.4 5.5-.2-1.8-6.5h2.2l3.8 6.4 4.3-.1a1.9 1.9 0 0 1 0 3.8l-4.3-.1-3.8 6.5z" />,
  plug: (
    <>
      <path d="M8.5 3v4.5M15.5 3v4.5M6 7.5h12v3.5a6 6 0 0 1-12 0zM12 17v4" />
    </>
  ),
  landmark: (
    <>
      <path d="M3 9.5 12 4l9 5.5zM5 9.5v8M9.7 9.5v8M14.3 9.5v8M19 9.5v8M3 20.5h18M4 17.5h16" />
    </>
  ),
  server: (
    <>
      <rect x="3.5" y="3.5" width="17" height="7" rx="1.6" />
      <rect x="3.5" y="13.5" width="17" height="7" rx="1.6" />
      <path d="M7 7h.01M7 17h.01M10 7h.01M10 17h.01" strokeWidth="2.4" />
      <path d="M14 7h3.5M14 17h3.5" />
    </>
  ),
  heart: <path d="M12 20s-8-4.8-8-10.4A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.6C20 15.2 12 20 12 20z" />,
  paddle: (
    <>
      <circle cx="10" cy="10" r="6.5" />
      <path d="m14.6 14.6 5.4 5.4" strokeWidth="2.8" />
      <circle cx="18.5" cy="5" r="1.6" fill="currentColor" stroke="none" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
  link: (
    <>
      <path d="M10 14a4 4 0 0 0 5.7 0l3.5-3.5a4 4 0 0 0-5.7-5.7l-1.1 1.1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3.5 3.5a4 4 0 0 0 5.7 5.7l1.1-1.1" />
    </>
  ),
  satellite: (
    <>
      <rect x="9.5" y="9.5" width="5" height="5" rx="1" transform="rotate(45 12 12)" />
      <path d="m4.3 8.1 3.8-3.8 3 3-3.8 3.8zM12.9 16.7l3.8-3.8 3 3-3.8 3.8z" />
      <path d="M15.5 4.5a4 4 0 0 1 4 4" />
    </>
  ),
  atom: (
    <>
      <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
      <ellipse cx="12" cy="12" rx="9" ry="3.6" />
      <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(-60 12 12)" />
    </>
  ),
  cable: (
    <>
      <path d="M2.5 9c2.4 0 2.4-2.5 4.8-2.5S9.6 9 12 9s2.4-2.5 4.8-2.5S19.1 9 21.5 9" />
      <path d="M2.5 15c2.4 0 2.4-2.5 4.8-2.5S9.6 15 12 15s2.4-2.5 4.8-2.5 2.3 2.5 4.7 2.5" />
      <path d="M2.5 19.5h19" />
    </>
  ),
  boat: (
    <>
      <path d="M2.5 15.5h19l-2.6 4.2a1.5 1.5 0 0 1-1.3.8H6.4a1.5 1.5 0 0 1-1.3-.8z" />
      <path d="M5.5 15.5 7 11h10l2 4.5M9 11V8h5l1.5 3M11.5 8V5" />
    </>
  ),
  palm: (
    <>
      <path d="M12.5 10.5c.5 3.5.3 7-1 10M3 20.5c4-1.5 10-1.5 18 0" />
      <path d="M12.5 10.5C11 7 7.5 6 4 7.5c3 .4 5.5 1.2 8.5 3zM12.5 10.5c1-3.5 4.5-5 8-4-3 .8-5.5 2-8 4zM12.5 10.5c-2.6-1.8-6.2-.8-7.5 2.6 2.6-1.4 5-2.2 7.5-2.6zM12.5 10.5c2.8-1 6 .8 6.5 4-2.2-2-4.4-3.2-6.5-4zM12.5 10.5c-.8-3 .3-5.8 3-7.5" />
    </>
  ),
  crown: (
    <>
      <path d="M3.5 7.5 7.5 12 12 5l4.5 7 4-4.5-1.5 10.5H5z" />
      <path d="M5 20.5h14" />
    </>
  ),
  moon: <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" />,
  gem: (
    <>
      <path d="M7 4h10l4 5.5-9 11-9-11z" />
      <path d="M3 9.5h18M9.5 4 8 9.5l4 11 4-11L14.5 4" />
    </>
  ),
  snowflake: (
    <>
      <path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6" />
      <path d="m9.5 4 2.5 2 2.5-2M9.5 20l2.5-2 2.5 2M4 10.5l3-.5-1-3M20 13.5l-3 .5 1 3M4 13.5l3 .5-1 3M20 10.5l-3-.5 1-3" />
    </>
  ),
  orbit: (
    <>
      <circle cx="12" cy="12" r="2.6" fill="currentColor" fillOpacity="0.25" />
      <circle cx="12" cy="12" r="6" strokeDasharray="2.4 2.6" />
      <circle cx="12" cy="12" r="9.2" />
      <circle cx="18" cy="12" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="5.5" cy="5.6" r="1.4" fill="currentColor" stroke="none" />
    </>
  ),
  rocket: (
    <>
      <path d="M12 2.8c3 2.4 4.5 5.6 4.5 9.2v4.5h-9V12c0-3.6 1.5-6.8 4.5-9.2z" />
      <circle cx="12" cy="9.5" r="1.7" />
      <path d="M7.5 12.5 4.5 15v3.5l3-2M16.5 12.5l3 2.5v3.5l-3-2M10 19.5l2 2 2-2" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
    </>
  ),
  spiral: <path d="M12 12.2c.6-.6 0-1.8-1-1.8-1.6 0-2.4 1.8-1.8 3.2.9 2 3.6 2.4 5.4 1.2 2.4-1.6 2.6-5 .8-7.2-2.2-2.7-6.4-2.9-9-.6-3 2.7-3 7.6-.2 10.5 3.2 3.3 8.6 3.4 12 .4" />,
  elevator: (
    <>
      <rect x="4.5" y="2.5" width="15" height="19" rx="2" />
      <path d="m9 8.5 3-3 3 3M9 15.5l3 3 3-3M12 5.5v13" />
    </>
  ),
  pizza: (
    <>
      <path d="M12 21 3.5 5.5C8.8 2.8 15.2 2.8 20.5 5.5z" />
      <path d="M5.2 8.6c4.4-2 9.2-2 13.6 0" />
      <circle cx="10" cy="11" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="14" cy="13" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="16.5" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  binder: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="1.6" />
      <path d="M9 3v18M3 7.5h4M3 12h4M3 16.5h4M12 8h4" />
    </>
  ),
  thermo: (
    <>
      <path d="M10 13.6V5a2 2 0 0 1 4 0v8.6a4 4 0 1 1-4 0z" />
      <path d="M12 9v7.5" strokeWidth="2.4" />
    </>
  ),
} satisfies Record<string, ReactNode>;

/** A glyph's name: one icon of the shared set. */
export type GlyphName = keyof typeof PATHS;

/** Every glyph name, for tests and for checking a stage's icon table. */
export const GLYPH_NAMES = Object.keys(PATHS) as GlyphName[];

/** A line icon in the current text colour. */
export function Glyph({ name, size = 20, label, className }: { name: GlyphName; size?: number; label?: string; className?: string }) {
  return (
    <svg
      className={className ? `glyph ${className}` : "glyph"}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {PATHS[name]}
    </svg>
  );
}
