/* Auremont Studio: the project list. One source for the home page and projects/.
   Paths start at the site root (no leading slash). A project with a video or a poster counts as ready:
   the home page shows one ready project at random on every visit, the projects page shows them all.
   To add a project: add an entry, put its files in projects/videos/, fill video and poster.
   A case page with no HTML of its own: give the entry an id and href "case/?p=<id>", then fill what you have:
     lead (the paragraph under the title), cta (the button), details: [{ src, alt }, { src, alt }] (two upright
     close-ups, 1080x1350), detailsTitle, detailsNote, stages: [["Model", "what was done", "Blender"], ...],
     buildNote, wide: { src, alt } (one 1600x900 still). A part left out is not shown. */
window.AU_PROJECTS = [
  {
    id: "k07-ironback", title: "K-07 Ironback combat cyborg", short: "K-07 Ironback", category: "3D", kind: "3D character", year: "2026",
    video: "android/android-loop.mp4", poster: "android/android-poster.jpg", href: "android/",
    alt: "K-07 Ironback, a heavy graphite combat cyborg, raising an open hand",
    summary: "K-07 Ironback, a heavy combat cyborg modelled, rigged and animated in Blender",
    facts: [["Rig", "24 bones"], ["Loop", "10 s"], ["Render", "30 fps"], ["Tool", "Blender"]],
    meta: "00:10 loop"
  },
  // CLIENT FILE project-2: projects/videos/project-2.mp4 (1920x1080, H.264, muted loop) + projects/videos/project-2.jpg poster
  { title: "Website project", category: "Web", year: "2026", video: "", poster: "", href: "" },
  // CLIENT FILE project-3: projects/videos/project-3.mp4 (1920x1080, H.264, muted loop) + projects/videos/project-3.jpg poster
  { title: "Game system", category: "Game", year: "2026", video: "", poster: "", href: "" },
  // CLIENT FILE project-4: projects/videos/project-4.mp4 (1920x1080, H.264, muted loop) + projects/videos/project-4.jpg poster
  { title: "In-game effects", category: "Game", year: "2026", video: "", poster: "", href: "" },
  // CLIENT FILE project-5: projects/videos/project-5.mp4 (1920x1080, H.264, muted loop) + projects/videos/project-5.jpg poster
  { title: "Telegram bot", category: "Bots", year: "2026", video: "", poster: "", href: "" },
  // CLIENT FILE project-6: projects/videos/project-6.mp4 (1920x1080, H.264, muted loop) + projects/videos/project-6.jpg poster
  { title: "3D environment", category: "3D", year: "2026", video: "", poster: "", href: "" }
];
