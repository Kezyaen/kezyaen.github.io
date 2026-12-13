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
    video: "android/android-loop.mp4?v=fe4b864", preview: "assets/work/android-loop.mp4?v=fe4b864", poster: "android/android-poster.jpg", href: "android/",
    alt: "K-07 Ironback, a heavy graphite combat cyborg, raising an open hand",
    summary: "K-07 Ironback, a heavy combat cyborg modelled, rigged and animated in Blender",
    facts: [["Rig", "24 bones"], ["Loop", "10 s"], ["Render", "30 fps"], ["Tool", "Blender"]],
    meta: "00:10 loop"
  },
  {
    id: "eclipse-finisher", title: "Eclipse Finisher", category: "Game", kind: "Roblox animation", year: "2026",
    video: "projects/videos/eclipse.mp4", preview: "projects/videos/eclipse-preview.mp4",
    poster: "projects/videos/eclipse-poster.jpg", href: "case/?p=eclipse-finisher", hasAudio: true, aspectRatio: "2 / 1",
    alt: "A SwordBall character silhouetted against a bright ring of light",
    summary: "A finisher for SwordBall on Roblox. The arena darkens, a ring of light forms and the scene snaps back to daylight.",
    facts: [["Game", "SwordBall"], ["Platform", "Roblox"], ["Film", "9.18 s"], ["Video", "60 fps"]],
    meta: "00:09", cta: "Discuss an animation",
    detailsTitle: "The eclipse in two frames",
    detailsNote: "The flash between the two players returns as a ring behind the last character standing.",
    details: [
      { src: "projects/videos/eclipse-clash.jpg", alt: "A white flash between the two players" },
      { src: "projects/videos/eclipse-eclipse.jpg", alt: "The player in profile as the eclipse passes behind them" }
    ],
    buildNote: "The camera moves from a close view of the clash to a wide shot of the arena.",
    stages: [
      ["Animation", "A single finishing move for SwordBall", "Roblox"],
      ["Effects", "A bright arc and a shifting shadow", "Eclipse"],
      ["Sound", "Footsteps, rushing air and falling debris", "Stereo"],
      ["Capture", "1920 × 960 pixels", "60 fps"]
    ],
    wide: { src: "projects/videos/eclipse-wide.jpg", alt: "A curved trail of light crosses the dark arena" }
  },
  // CLIENT FILE project-2: projects/videos/project-2.mp4 (1920x1080, H.264, muted loop) + projects/videos/project-2.jpg poster
  { title: "Website project", category: "Web", year: "2026", video: "", poster: "", href: "" },
  // CLIENT FILE project-3: projects/videos/project-3.mp4 (1920x1080, H.264, muted loop) + projects/videos/project-3.jpg poster
  { title: "Game system", category: "Game", year: "2026", video: "", poster: "", href: "" },
  // CLIENT FILE project-5: projects/videos/project-5.mp4 (1920x1080, H.264, muted loop) + projects/videos/project-5.jpg poster
  { title: "Telegram bot", category: "Bots", year: "2026", video: "", poster: "", href: "" },
  // CLIENT FILE project-6: projects/videos/project-6.mp4 (1920x1080, H.264, muted loop) + projects/videos/project-6.jpg poster
  { title: "3D environment", category: "3D", year: "2026", video: "", poster: "", href: "" }
];
