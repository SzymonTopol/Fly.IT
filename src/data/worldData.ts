export type CountryId = 'POL' | 'FRA' | 'DEU' | 'USA' | 'GBR' | 'GRC' | 'ARG';

export interface CapitalCoord {
  x: number;
  y: number;
}

export const CAPITAL_COORDS: Record<CountryId, CapitalCoord> = {
  POL: { x: 5345.1, y: 3264.4 },
  FRA: { x: 4862.5, y: 3409 },
  DEU: { x: 5137.5, y: 3264.4 },
  USA: { x: 2751.4, y: 3758.2 },
  GBR: { x: 4812.5, y: 3292.7 },
  GRC: { x: 5406, y: 3784 },
  ARG: { x: 3238.4, y: 5741.6 },
};

export const FLIGHT_ROUTES: Record<CountryId, Partial<Record<CountryId, number>>> = {
  POL: { FRA: 145, DEU: 90, USA: 570, GBR: 160, GRC: 165, ARG: 1050 },
  FRA: { POL: 140, DEU: 105, USA: 510, GBR: 80, GRC: 200, ARG: 825 },
  DEU: { POL: 85, FRA: 105, USA: 540, GBR: 115, GRC: 175, ARG: 990 },
  USA: { POL: 530, FRA: 455, DEU: 500, GBR: 440, GRC: 615, ARG: 645 },
  GBR: { POL: 150, FRA: 80, DEU: 115, USA: 485, GRC: 220, ARG: 830 },
  GRC: { POL: 165, FRA: 205, DEU: 180, USA: 675, GBR: 230, ARG: 1020 },
  ARG: { POL: 1010, FRA: 795, DEU: 950, USA: 640, GBR: 800, GRC: 980 },
};