/**
 * Curated offline snapshot of published PC system requirements for popular
 * games, normalised to CPU threads, RAM and a 1–10 GPU tier. Approximate by
 * design — the UI displays a disclaimer alongside it. No network involved.
 */

export interface SpecTier {
  cpuThreads: number
  ramGB: number
  /** 1 = integrated / very old … 10 = current flagship. */
  gpuTier: number
  gpuLabel: string
  gpuVRAMGB?: number
}

export interface GameSpecs {
  title: string
  min: SpecTier
  rec: SpecTier
}

/** Human labels for the coarse GPU tiers. */
export const GPU_TIER_LABELS: Record<number, string> = {
  1: 'Integrated / very old',
  2: 'Entry-level',
  3: 'Older budget',
  4: 'Budget',
  5: 'Mid-range',
  6: 'Upper mid-range',
  7: 'High-end',
  8: 'High-end+',
  9: 'Enthusiast',
  10: 'Flagship',
}

export const GAME_SPECS: readonly GameSpecs[] = [
  {
    title: 'Counter-Strike 2',
    min: { cpuThreads: 4, ramGB: 4, gpuTier: 2, gpuLabel: 'DirectX 11 GPU with 1 GB VRAM (e.g. GeForce GT 730-class)', gpuVRAMGB: 1 },
    rec: { cpuThreads: 8, ramGB: 8, gpuTier: 6, gpuLabel: 'GeForce GTX 1650-class', gpuVRAMGB: 4 },
  },
  {
    title: 'Dota 2',
    min: { cpuThreads: 2, ramGB: 4, gpuTier: 1, gpuLabel: 'GeForce 8600 / Intel HD 3000-class' },
    rec: { cpuThreads: 4, ramGB: 8, gpuTier: 5, gpuLabel: 'GeForce GTX 1050 / Radeon RX 560-class', gpuVRAMGB: 2 },
  },
  {
    title: 'Fortnite',
    min: { cpuThreads: 4, ramGB: 8, gpuTier: 2, gpuLabel: 'Intel HD 4000 / Vega 8-class (Performance mode)' },
    rec: { cpuThreads: 8, ramGB: 16, gpuTier: 6, gpuLabel: 'GeForce GTX 1660-class', gpuVRAMGB: 6 },
  },
  {
    title: 'Minecraft (Java Edition)',
    min: { cpuThreads: 2, ramGB: 4, gpuTier: 1, gpuLabel: 'Intel HD 4000 / Radeon R5-class integrated' },
    rec: { cpuThreads: 4, ramGB: 8, gpuTier: 5, gpuLabel: 'GeForce GTX 1050-class', gpuVRAMGB: 2 },
  },
  {
    title: 'Cyberpunk 2077',
    min: { cpuThreads: 8, ramGB: 12, gpuTier: 6, gpuLabel: 'GeForce GTX 1060 6 GB / Radeon RX 580 8 GB', gpuVRAMGB: 6 },
    rec: { cpuThreads: 12, ramGB: 16, gpuTier: 7, gpuLabel: 'GeForce RTX 2060 Super / Radeon RX 5700 XT', gpuVRAMGB: 8 },
  },
  {
    title: 'Elden Ring',
    min: { cpuThreads: 6, ramGB: 12, gpuTier: 5, gpuLabel: 'GeForce GTX 1060 3 GB / Radeon RX 580 4 GB', gpuVRAMGB: 3 },
    rec: { cpuThreads: 12, ramGB: 16, gpuTier: 7, gpuLabel: 'GeForce GTX 1070 / Radeon Vega 56 8 GB', gpuVRAMGB: 8 },
  },
  {
    title: 'Grand Theft Auto V',
    min: { cpuThreads: 4, ramGB: 4, gpuTier: 2, gpuLabel: 'GeForce 9800 GT / Radeon HD 4870 (1 GB)', gpuVRAMGB: 1 },
    rec: { cpuThreads: 4, ramGB: 8, gpuTier: 5, gpuLabel: 'GeForce GTX 660 / Radeon HD 7870 (2 GB)', gpuVRAMGB: 2 },
  },
  {
    title: 'Valorant',
    min: { cpuThreads: 4, ramGB: 4, gpuTier: 1, gpuLabel: 'Intel HD 4000-class integrated' },
    rec: { cpuThreads: 4, ramGB: 8, gpuTier: 5, gpuLabel: 'GeForce GTX 1050 Ti-class', gpuVRAMGB: 4 },
  },
  {
    title: "Baldur's Gate 3",
    min: { cpuThreads: 4, ramGB: 8, gpuTier: 5, gpuLabel: 'GeForce GTX 970 / Radeon RX 480 (4 GB)', gpuVRAMGB: 4 },
    rec: { cpuThreads: 12, ramGB: 16, gpuTier: 7, gpuLabel: 'GeForce GTX 1070 / Radeon RX 5600 XT (8 GB)', gpuVRAMGB: 8 },
  },
  {
    title: 'Stardew Valley',
    min: { cpuThreads: 2, ramGB: 2, gpuTier: 1, gpuLabel: 'Any DirectX 9-capable GPU (256 MB VRAM)' },
    rec: { cpuThreads: 2, ramGB: 4, gpuTier: 2, gpuLabel: 'Entry-level dedicated GPU' },
  },
  {
    title: 'Hollow Knight',
    min: { cpuThreads: 2, ramGB: 4, gpuTier: 1, gpuLabel: 'GeForce 9800 GTX+ / integrated (1 GB-class)', gpuVRAMGB: 1 },
    rec: { cpuThreads: 4, ramGB: 4, gpuTier: 3, gpuLabel: 'GeForce GTX 560-class', gpuVRAMGB: 1 },
  },
  {
    title: 'Red Dead Redemption 2',
    min: { cpuThreads: 4, ramGB: 8, gpuTier: 4, gpuLabel: 'GeForce GTX 770 2 GB / Radeon R9 280 3 GB', gpuVRAMGB: 2 },
    rec: { cpuThreads: 8, ramGB: 12, gpuTier: 6, gpuLabel: 'GeForce GTX 1060 6 GB / Radeon RX 480 4 GB', gpuVRAMGB: 6 },
  },
  {
    title: 'Call of Duty: Warzone',
    min: { cpuThreads: 4, ramGB: 8, gpuTier: 4, gpuLabel: 'GeForce GTX 960 / Radeon RX 470-class', gpuVRAMGB: 2 },
    rec: { cpuThreads: 12, ramGB: 12, gpuTier: 7, gpuLabel: 'GeForce RTX 3060 / Radeon RX 6600 XT-class', gpuVRAMGB: 8 },
  },
  {
    title: 'Rocket League',
    min: { cpuThreads: 2, ramGB: 4, gpuTier: 2, gpuLabel: 'GeForce GTX 260 / Radeon HD 4850-class', gpuVRAMGB: 1 },
    rec: { cpuThreads: 4, ramGB: 8, gpuTier: 5, gpuLabel: 'GeForce GTX 660-class', gpuVRAMGB: 2 },
  },
]
