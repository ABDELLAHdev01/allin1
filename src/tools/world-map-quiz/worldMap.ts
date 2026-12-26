/**
 * Hand-drawn simplified world map geometry for the World Map Quiz.
 * Inline SVG polygons on a 1000x500 viewBox — no external images, no fetches,
 * so strict CSP stays intact. Silhouettes are stylised but recognisable.
 */

export interface MapContinent {
  /** Matches the continent name in `lib/worldData`, plus the extra "Antarctica" click target. */
  id: string
  subpaths: string[]
  label: { x: number; y: number }
}

export const MAP_VIEWBOX = '0 0 1000 500'

export const MAP_CONTINENTS: MapContinent[] = [
  {
    id: 'North America',
    label: { x: 185, y: 140 },
    subpaths: [
      'M 35 95 L 55 65 L 110 60 L 150 52 L 195 58 L 235 50 L 280 55 L 310 65 L 300 82 L 325 95 L 345 120 L 330 145 L 310 160 L 305 185 L 288 205 L 295 218 L 280 222 L 268 210 L 250 215 L 240 235 L 255 242 L 258 260 L 275 268 L 270 276 L 255 268 L 245 255 L 228 245 L 210 235 L 205 215 L 185 220 L 178 205 L 160 185 L 150 165 L 120 140 L 90 130 L 60 120 L 45 108 Z',
      'M 360 70 L 375 45 L 400 32 L 425 35 L 440 55 L 430 80 L 405 95 L 380 90 L 365 82 Z',
      'M 250 228 L 272 232 L 268 238 L 248 233 Z',
    ],
  },
  {
    id: 'South America',
    label: { x: 330, y: 350 },
    subpaths: [
      'M 278 272 L 300 258 L 335 262 L 370 278 L 395 300 L 403 323 L 390 345 L 370 360 L 360 385 L 350 410 L 335 440 L 325 465 L 310 483 L 300 470 L 295 445 L 305 420 L 300 395 L 290 370 L 280 345 L 278 320 L 272 295 L 275 280 Z',
    ],
  },
  {
    id: 'Europe',
    label: { x: 565, y: 100 },
    subpaths: [
      'M 472 177 L 468 150 L 478 132 L 488 120 L 485 105 L 500 92 L 514 100 L 528 88 L 520 68 L 540 55 L 565 48 L 590 42 L 620 45 L 650 60 L 670 75 L 667 100 L 650 115 L 630 112 L 618 128 L 600 145 L 585 160 L 570 150 L 556 168 L 545 172 L 535 158 L 518 152 L 505 160 L 488 165 Z',
      'M 483 112 L 490 104 L 498 110 L 500 124 L 492 132 L 484 126 Z',
      'M 438 82 L 452 78 L 462 84 L 450 90 L 438 88 Z',
    ],
  },
  {
    id: 'Africa',
    label: { x: 540, y: 290 },
    subpaths: [
      'M 460 195 L 470 182 L 500 172 L 528 177 L 560 170 L 590 185 L 610 195 L 598 212 L 612 232 L 628 250 L 642 262 L 620 280 L 610 305 L 590 330 L 570 360 L 560 390 L 553 415 L 535 405 L 525 385 L 510 360 L 495 335 L 480 310 L 468 285 L 455 260 L 470 245 L 478 225 L 465 210 Z',
      'M 620 350 L 628 335 L 634 350 L 626 372 L 616 368 Z',
    ],
  },
  {
    id: 'Asia',
    label: { x: 800, y: 115 },
    subpaths: [
      'M 600 148 L 615 128 L 640 112 L 660 95 L 680 70 L 720 55 L 760 48 L 800 52 L 840 45 L 880 50 L 920 55 L 960 60 L 990 70 L 975 95 L 950 108 L 935 130 L 945 150 L 925 168 L 905 178 L 885 190 L 862 200 L 845 215 L 828 235 L 815 255 L 800 275 L 790 298 L 778 288 L 770 268 L 752 258 L 738 268 L 728 278 L 715 262 L 702 240 L 688 225 L 672 212 L 658 200 L 645 192 L 628 180 L 612 165 Z',
      'M 600 205 L 622 196 L 650 190 L 668 198 L 658 222 L 638 244 L 615 256 L 600 240 L 594 222 Z',
      'M 878 152 L 890 158 L 897 172 L 885 190 L 873 186 L 880 168 Z',
      'M 842 262 L 850 255 L 856 272 L 846 280 Z',
      'M 768 292 L 798 288 L 812 300 L 786 306 Z',
      'M 820 296 L 848 294 L 856 312 L 828 316 Z',
      'M 862 300 L 884 298 L 890 318 L 866 322 Z',
    ],
  },
  {
    id: 'Oceania',
    label: { x: 875, y: 380 },
    subpaths: [
      'M 818 348 L 838 338 L 862 342 L 886 336 L 908 348 L 926 362 L 930 386 L 916 404 L 896 410 L 876 424 L 858 418 L 842 404 L 826 392 L 814 372 L 812 360 Z',
      'M 886 290 L 906 286 L 918 296 L 892 298 Z',
      'M 962 422 L 972 432 L 966 446 L 956 436 Z',
      'M 952 444 L 962 442 L 970 458 L 958 462 Z',
    ],
  },
  {
    id: 'Antarctica',
    label: { x: 500, y: 484 },
    subpaths: [
      'M 0 462 L 70 472 L 140 460 L 215 470 L 285 458 L 355 470 L 360 500 L 640 500 L 650 478 L 720 468 L 790 484 L 855 468 L 925 478 L 1000 466 L 1000 500 L 0 500 Z',
    ],
  },
]
