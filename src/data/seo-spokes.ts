/**
 * Programmatic SEO spoke landing pages — narrow, pre-filtered views of an
 * existing hub tool (zero backend or component duplication).
 *
 * IMPORTANT: this module is imported by `vite.config.ts` (node build context),
 * so it must stay pure data — no react, no registry imports, no side effects.
 */

export interface SpokeFaq {
  question: string
  answer: string
}

export interface SeoSpoke {
  /** URL path below the hub, e.g. "wallpapers/anime" — no leading/trailing slash. */
  path: string
  /** Hub tool slug this spoke narrows down (drives breadcrumbs + related links). */
  hubSlug: string
  /** Which lazy client component the spoke renders. */
  kind: 'wallpaper' | 'movie' | 'anime'
  /** Unique `<title>` (never collides with a tool or sibling spoke). */
  title: string
  /** Unique `<meta name="description">`. */
  description: string
  /** Unique visible `<h1>`. */
  h1: string
  /** 120–160 words of helpful intro copy shown under the h1. */
  intro: string
  faqs: SpokeFaq[]
  /** Pre-applied gallery category chip (wallpaper spokes). */
  chipId?: string
  /** Pre-applied device orientation (wallpaper spokes). */
  device?: 'pc' | 'phone'
  /** Pre-applied genre filter (picker spokes) — exact dataset genre strings. */
  genres?: string[]
}

export const SEO_SPOKES: SeoSpoke[] = [
  {
    path: 'wallpapers/anime',
    hubSlug: 'wallpapers',
    kind: 'wallpaper',
    title: 'Anime Wallpapers — Free SFW Anime Backgrounds for PC, 1920x1080+',
    description:
      'Free SFW anime wallpapers for PC, pre-filtered to widescreen 1920x1080+. Browse, preview and download anime backgrounds in one click — no sign-up, no uploads.',
    h1: 'Anime Wallpapers for PC',
    intro:
      'Anime wallpapers that actually fit your desktop. This page drops you straight into a pre-filtered anime feed from Wallhaven’s SFW pool — every image is work-safe, widescreen (16:9, 16:10 and 21:9) and at least 1920x1080, so nothing stretches or crops badly on a modern monitor. Browse the curated grid, open a full preview, check the resolution badge and download in one click, or open the original on Wallhaven. Looking for a specific series or character? The search bar still works — try “dragon ball”, “spirited away” or “evangelion”. Need other themes? The full Wallpapers hub carries 16 categories and a phone mode. Nothing is uploaded, nothing is tracked and no account is required — the gallery streams straight to your browser.',
    faqs: [
      {
        question: 'Are these anime wallpapers safe to browse at work?',
        answer:
          'Yes. The feed is locked to Wallhaven’s SFW purity setting (100), which excludes suggestive and explicit art. Only the anime category is pre-selected on this page.',
      },
      {
        question: 'What resolution are the downloads?',
        answer:
          'The gallery is pre-filtered to widescreen ratios (16x9, 16x10, 21x9) with a minimum resolution of 1920x1080, so every tile is desktop-worthy. The exact resolution is stamped on each thumbnail.',
      },
      {
        question: 'Can I use these wallpapers commercially?',
        answer:
          'The gallery only displays previews. Rights live with the original artists on Wallhaven — check the source page linked on each wallpaper before any commercial use.',
      },
    ],
    chipId: 'anime',
  },
  {
    path: 'wallpapers/cars',
    hubSlug: 'wallpapers',
    kind: 'wallpaper',
    title: 'Car Wallpapers — Free SFW Automotive Backgrounds for PC',
    description:
      'Free SFW car wallpapers for PC — supercars, classics and motorsport in widescreen 1920x1080+. Browse, preview and download instantly. No sign-up, nothing uploaded.',
    h1: 'Car Wallpapers for PC',
    intro:
      'Car wallpapers for people who actually stare at their desktop. This page drops you straight into a pre-filtered automotive feed from Wallhaven’s SFW pool — supercars, JDM legends, classics and motorsport, all widescreen (16:9, 16:10 and 21:9) and at least 1920x1080. Every tile carries a resolution badge, the lightbox shows tags and the full preview, and the download button grabs the original file. Looking for something specific? Search “lamborghini”, “porsche”, “rally” or “classic muscle” without leaving the page. Want interiors, motorcycles or motorsport posters too? The full Wallpapers hub has 16 more categories. Everything runs in your browser — no account, no uploads, no watermarks.',
    faqs: [
      {
        question: 'What kinds of car wallpapers are included?',
        answer:
          'The automotive feed mixes supercars, JDM and tuner culture, classics, racing and motoring photography — whatever Wallhaven’s SFW car category surfaces, sorted by popularity.',
      },
      {
        question: 'Will these fit an ultrawide monitor?',
        answer:
          'Yes. The pre-filter includes 21:9 ultrawide alongside standard 16:9 and 16:10, all with a 1920x1080 resolution floor.',
      },
      {
        question: 'How do I download a wallpaper?',
        answer:
          'Click any tile to open the lightbox, then hit Download for the full-size file or Open original to view it on Wallhaven, where the photographer’s page is linked.',
      },
    ],
    chipId: 'cars',
  },
  {
    path: 'wallpapers/football',
    hubSlug: 'wallpapers',
    kind: 'wallpaper',
    title: 'Football Wallpapers — Free SFW Soccer Backgrounds for PC',
    description:
      'Free SFW football wallpapers for PC — stadiums, players and soccer art in widescreen 1920x1080+. Preview, download and go. No sign-up, nothing uploaded.',
    h1: 'Football Wallpapers for PC',
    intro:
      'Football wallpapers, pre-filtered and ready to download. Instead of scrolling a mixed feed you get a dedicated football feed from Wallhaven’s SFW pool — players, stadiums, club art and matchday photography, every image widescreen (16:9, 16:10, 21:9) and at least 1920x1080 so it looks sharp on a monitor. Open the lightbox for a full preview and tags, download the original file in one click, or open the source page on Wallhaven. Looking for a specific club or national team? Type it into the search bar — “premier league”, “barcelona”, “world cup” — and the feed updates instantly. Like every page on this site, it runs entirely in your browser: no account, no uploads, no trackers.',
    faqs: [
      {
        question: 'Is “soccer” included, or only American football?',
        answer:
          'The feed is built around the global game — soccer players, stadiums and fan art. Try searching a specific club or player name for sharper results.',
      },
      {
        question: 'Can I sort the wallpapers differently?',
        answer:
          'Yes — the gallery’s sort control switches between Popular, Top, Newest and Random without losing the football filter.',
      },
      {
        question: 'Do you watermark or re-compress the images?',
        answer:
          'Never. Downloads pull the original file from Wallhaven’s CDN — the site only adds a browsable preview layer on top.',
      },
    ],
    chipId: 'football',
  },
  {
    path: 'wallpapers/dark-minimal',
    hubSlug: 'wallpapers',
    kind: 'wallpaper',
    title: 'Dark & Minimal Wallpapers — Free SFW Minimalist Backgrounds for PC',
    description:
      'Free SFW dark and minimalist wallpapers for PC — moody, low-distraction backgrounds in widescreen 1920x1080+. Preview and download in one click, no sign-up.',
    h1: 'Dark & Minimal Wallpapers for PC',
    intro:
      'Dark and minimal wallpapers for distraction-free desktops. This page opens straight into a pre-filtered minimalist feed from Wallhaven’s SFW pool — moody gradients, low-key photography, clean geometry and dark UI-friendly backdrops that make desktop icons disappear. Everything is widescreen (16:9, 16:10, 21:9) with a 1920x1080 floor, so the look stays crisp on any monitor. Open a tile for the full preview, check the resolution badge, and download the original in one click — or open the source page on Wallhaven to credit the artist. Searching for a vibe? Try “monochrome”, “neon minimal” or “dark abstract” in the search bar. The gallery runs entirely in your browser: no account, no uploads, no watermarks.',
    faqs: [
      {
        question: 'Why choose a dark or minimal wallpaper?',
        answer:
          'Low-contrast, low-clutter backgrounds reduce visual noise around desktop icons and are easier on the eyes at night — a favourite for OLED screens too.',
      },
      {
        question: 'Are dark wallpapers bad for OLED burn-in?',
        answer:
          'The opposite — darker pixels draw less power on OLED and can reduce visible wear over time compared with bright, static imagery.',
      },
      {
        question: 'Can I filter by other categories on this page?',
        answer:
          'Yes — every category chip stays available, so you can jump from dark and minimal to space, nature or anime without reloading.',
      },
    ],
    chipId: 'dark-minimal',
  },
  {
    path: 'wallpapers/phone',
    hubSlug: 'wallpapers',
    kind: 'wallpaper',
    title: 'Phone Wallpapers — Free SFW Portrait Backgrounds (1080x1920+)',
    description:
      'Free SFW phone wallpapers in portrait 9:16 — anime, cars, nature, gaming and more, filtered to 1080x1920 and higher. Download instantly, no sign-up, nothing uploaded.',
    h1: 'Phone Wallpapers — Portrait, SFW',
    intro:
      'Phone wallpapers that actually fit your screen. The gallery is pre-tuned for portrait mode: 9:16, 9:19.5 and 10:16 ratios with a 1080x1920 resolution floor, so backgrounds fill modern iPhone and Android displays edge to edge without awkward cropping. Every category is still one tap away — anime, cars, football, space, gaming, nature and more — plus instant search if you want “cyberpunk city” or “golden retriever” specifically. Tap a tile for the full preview with a resolution badge, download the original file, or open the source page on Wallhaven. Like everything here, it runs 100% in your browser: the feed streams straight from the edge, nothing is uploaded and no account is needed.',
    faqs: [
      {
        question: 'Which phones do these wallpapers fit?',
        answer:
          'The pre-filter covers 9:16, 9:19.5 and 10:16 portrait ratios at 1080x1920 and above — a match for virtually every modern iPhone and Android display.',
      },
      {
        question: 'How do I set a downloaded wallpaper on my phone?',
        answer:
          'Download the file, open your phone’s wallpaper or display settings, and pick the image from your gallery. The resolution badge helps you choose the sharpest option.',
      },
      {
        question: 'Is there a PC mode too?',
        answer:
          'Yes — the device toggle at the top of the gallery switches back to widescreen PC backgrounds with a 1920x1080 floor.',
      },
    ],
    device: 'phone',
  },
  {
    path: 'random-movie-picker/horror',
    hubSlug: 'random-movie-picker',
    kind: 'movie',
    title: 'Random Horror Movie Picker — Spin a Scary Film, No Repeats',
    description:
      'Pick a random horror movie from a curated pool — slashers, folk horror, creature features — with no repeats and shareable picks. 100% in your browser.',
    h1: 'Random Horror Movie Picker',
    intro:
      'Can’t pick a horror movie tonight? This page is the horror shelf of the random movie picker: the genre filter is pre-set, so every spin pulls from a curated pool of slashers, folk horror, creature features and psychological dread — from black-and-white classics to modern festival darlings. Hit Pick one and a cryptographic shuffle bag draws a title you haven’t seen here before; nothing repeats until you’ve been through the whole filter, so a weekly movie night never goes stale. Each pick shows year, director and a short blurb, plus a cover with a guaranteed offline fallback. Spinning for a group? Copy the share link and let everyone see what’s on the table. It runs entirely in your browser — nothing uploaded, nothing tracked.',
    faqs: [
      {
        question: 'Which horror sub-genres are in the pool?',
        answer:
          'The curated horror pool spans slashers, supernatural hauntings, folk horror, creature features and psychological chillers — deliberately mixed so a spin can land anywhere in the genre.',
      },
      {
        question: 'Will the same movie come up twice?',
        answer:
          'Not until the filter is exhausted. The shuffle bag remembers what you’ve already seen and reshuffles cleanly once everything has been drawn.',
      },
      {
        question: 'Can I add other genres back?',
        answer:
          'Yes — the genre chips above the picker stay fully interactive, so you can widen the filter or stack extra genres any time.',
      },
    ],
    genres: ['Horror'],
  },
  {
    path: 'random-movie-picker/sci-fi',
    hubSlug: 'random-movie-picker',
    kind: 'movie',
    title: 'Random Sci-Fi Movie Picker — Pick a Science Fiction Film Instantly',
    description:
      'Pick a random sci-fi movie from a curated pool — space operas, cyberpunk, time travel and dystopias — with no repeats and share links. Runs 100% in your browser.',
    h1: 'Random Sci-Fi Movie Picker',
    intro:
      'Decision paralysis, meet the pre-filtered sci-fi picker. This page locks the genre filter to science fiction and lets the shuffle bag do the rest: one click draws from a curated pool spanning space operas, cyberpunk noir, time-loop puzzles, dystopias and quiet contemplative SF. The pool is deliberately curated rather than a dump of everything tagged sci-fi — era-spanning picks with year, director and a two-line summary for each, so a random draw is still a good pick. Covers load from Wikipedia’s page-image API with a themed offline fallback, and nothing repeats until the filter is exhausted. Share a pick with your watch group via the copy-link button. Everything runs client-side: no account, no uploads, no tracking.',
    faqs: [
      {
        question: 'What counts as sci-fi in this pool?',
        answer:
          'Space opera, cyberpunk, time travel, alien contact, dystopia and near-future speculation — the curation favours films where the science-fiction idea drives the story.',
      },
      {
        question: 'Are new picks guaranteed not to repeat?',
        answer:
          'Yes. The picker uses a Fisher-Yates shuffle bag backed by crypto-grade randomness and remembers drawn titles per filter, reshuffling only once everything has been seen.',
      },
      {
        question: 'Can I share a picked movie with friends?',
        answer:
          'Every result has a Copy share link button — the link reopens the exact pick on anyone’s device, and native sharing is used on phones where available.',
      },
    ],
    genres: ['Sci-Fi'],
  },
  {
    path: 'random-movie-picker/comedy',
    hubSlug: 'random-movie-picker',
    kind: 'movie',
    title: 'Random Comedy Movie Picker — Pick a Funny Film in One Click',
    description:
      'Pick a random comedy from a curated pool — slapstick, rom-coms, satire and mockumentaries — with no repeats and shareable links. 100% browser-based.',
    h1: 'Random Comedy Movie Picker',
    intro:
      'Need a funny movie and tired of arguing about it? The comedy picker spins a curated pool of laugh-first cinema — silent-era slapstick, screwball, rom-coms, mockumentaries, deadpan satire and modern cult comedies. The genre filter is pre-applied, so every draw is a comedy; the shuffle bag does the rest with crypto-grade randomness and no repeats until you have worked through the entire filter. Each result carries the year, director and a quick blurb, plus a poster that falls back to a clean themed cover when the live artwork is unavailable. Watching as a group? Copy the share link so everyone sees the pick before you press play. It all runs in your browser — nothing uploaded, nothing tracked, no sign-up.',
    faqs: [
      {
        question: 'How old are the movies in the pool?',
        answer:
          'The pool spans a century of comedy — from 1920s silent slapstick to recent releases — so a spin can land anywhere between a Keystone chase and a modern mockumentary.',
      },
      {
        question: 'Can I exclude certain eras?',
        answer:
          'The drawer itself is genre-based, but every pick shows its year up front — and resetting the seen history gives you a fresh shuffle order instantly.',
      },
      {
        question: 'Does the picker remember what I have seen?',
        answer:
          'Yes — drawn titles are stored locally in your browser per filter. Reset the history at any time to reshuffle from a clean slate.',
      },
    ],
    genres: ['Comedy'],
  },
  {
    path: 'random-anime-picker/shonen',
    hubSlug: 'random-anime-picker',
    kind: 'anime',
    title: 'Random Shonen Anime Picker — Pick a Battle Anime, No Repeats',
    description:
      'Pick a random shonen anime from a curated pool — tournaments, rivalries and power systems — with no repeats and share links. Runs 100% in your browser.',
    h1: 'Random Shonen Anime Picker',
    intro:
      'Battle shonen, on demand. This page pre-selects the shonen filter on the random anime picker, so every spin draws from a curated pool of tournaments, rivalries, training arcs and power systems — the classics that defined the genre alongside modern heavy hitters. The shuffle bag uses crypto-grade randomness and refuses to repeat a title until the whole filter has been drawn, which makes it perfect for watch-club rotations. Each pick shows the year, studio and a two-line pitch, plus live cover art from AniList with a guaranteed offline fallback. Spinning with friends? The share link reopens the exact pick on any device. Everything runs client-side — no account, no uploads, nothing tracked.',
    faqs: [
      {
        question: 'What makes a title “shonen” here?',
        answer:
          'The pool leans into the shonen staples — escalating rivalries, tournament arcs, training montages and clear power systems — across both long-running classics and newer hits.',
      },
      {
        question: 'Are series and films both included?',
        answer:
          'Yes. The picker mixes TV series and films; the description on each pick tells you what you are getting into before you commit.',
      },
      {
        question: 'How does the no-repeat rule work?',
        answer:
          'Drawn titles go into a local seen-history keyed to the active filter. The bag reshuffles only when every option has been seen — and you can reset it with one button.',
      },
    ],
    genres: ['Shonen'],
  },
  {
    path: 'random-anime-picker/slice-of-life',
    hubSlug: 'random-anime-picker',
    kind: 'anime',
    title: 'Random Slice of Life Anime Picker — Cozy Picks, No Repeats',
    description:
      'Pick a random slice-of-life anime from a curated pool — cozy iyashikei, school life and small-town warmth — with no repeats. 100% browser-based.',
    h1: 'Random Slice of Life Anime Picker',
    intro:
      'For nights that call for something gentle. The slice-of-life page pre-filters the random anime picker to the cozy end of the pool — iyashikei comfort watches, school-club capers, cooking anime and small-town warmth where the stakes are friendships and season changes. Every spin draws from a curated list with year, studio and a two-sentence pitch, so even a random draw is an easy recommendation. The crypto shuffle bag never repeats a title until the filter is exhausted, and the unseen counter shows exactly how much comfort is left in the tank. Cover art loads live from AniList and falls back to a themed cover offline. Share a pick with the copy-link button — it reopens the exact title anywhere. Runs entirely in your browser.',
    faqs: [
      {
        question: 'Is this only slow “healing” anime?',
        answer:
          'The filter favours comfort and everyday-life storytelling, but it includes comedies and light dramas too — anything where the joy is in the ordinariness.',
      },
      {
        question: 'Can I switch back to other genres?',
        answer:
          'Yes — the genre chips above the picker remain fully interactive, so you can add or swap filters whenever the mood changes.',
      },
      {
        question: 'Does the picker work offline?',
        answer:
          'The picker itself is fully client-side and works offline; only the live cover art needs the network, and it falls back to a themed cover automatically.',
      },
    ],
    genres: ['Slice of Life'],
  },
]

/** Resolve a normalized path (no leading/trailing slash) to a spoke config. */
export function findSpoke(path: string): SeoSpoke | undefined {
  return SEO_SPOKES.find((spoke) => spoke.path === path)
}

/** Self-canonical URL for a spoke — clean, zero query strings. */
export function spokeUrl(spoke: SeoSpoke): string {
  return `https://allin1place.app/${spoke.path}`
}
