export type PlanetTextureType =
  | 'sun'
  | 'rocky'
  | 'banded'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'ice'
  | 'neptune';

export type CameraMode = 'free' | 'ecliptic' | 'edge';

export type SpeedMultiplier = 1 | 10 | 100 | 500;

export interface CelestialBodyData {
  id: string;
  code: string;
  type: string;
  name: string;
  au: string;
  period: string;
  velocity: string;
  diameter: string;
  temp: string;
  tilt: string;
  moons: string;
  desc: string;
}

export interface PlanetData extends CelestialBodyData {
  orbitRadius: number;
  radius: number;
  orbitSpeed: number;
  rotSpeed: number;
  axialTiltDeg: number;
  color: string;
  texType: PlanetTextureType;
  accentDot: string;
  hasRings?: boolean;
  moonCountVisual?: number;
}

export const PLANETS: PlanetData[] = [
  {
    id: 'mercury',
    code: '01',
    type: 'TERRESTRIAL',
    name: 'Mercury',
    au: '0.39 AU',
    period: '87.97 DAYS',
    velocity: '47.36 KM/S',
    diameter: '4,879 KM',
    temp: '167 °C',
    tilt: '0.03°',
    moons: '0',
    desc: 'Innermost rocky planet with an extreme diurnal temperature swing and a heavily cratered silicate crust.',
    orbitRadius: 14,
    radius: 0.9,
    orbitSpeed: 1.6,
    rotSpeed: 0.004,
    axialTiltDeg: 0.03,
    color: '#9E9B95',
    texType: 'rocky',
    accentDot: '#A8A59E',
  },
  {
    id: 'venus',
    code: '02',
    type: 'TERRESTRIAL',
    name: 'Venus',
    au: '0.72 AU',
    period: '224.70 DAYS',
    velocity: '35.02 KM/S',
    diameter: '12,104 KM',
    temp: '464 °C',
    tilt: '177.4°',
    moons: '0',
    desc: 'Dense carbon-dioxide atmosphere creates a runaway greenhouse effect beneath reflective sulfuric acid clouds.',
    orbitRadius: 20,
    radius: 1.35,
    orbitSpeed: 1.18,
    rotSpeed: -0.002,
    axialTiltDeg: 177.4,
    color: '#D8B37C',
    texType: 'banded',
    accentDot: '#D8B37C',
  },
  {
    id: 'earth',
    code: '03',
    type: 'TERRESTRIAL',
    name: 'Earth',
    au: '1.00 AU',
    period: '365.25 DAYS',
    velocity: '29.78 KM/S',
    diameter: '12,742 KM',
    temp: '15 °C',
    tilt: '23.44°',
    moons: '1',
    desc: 'Third planet from the Sun and the largest terrestrial world, featuring liquid surface oceans and a protective magnetosphere.',
    orbitRadius: 27,
    radius: 1.45,
    orbitSpeed: 1.0,
    rotSpeed: 0.02,
    axialTiltDeg: 23.44,
    color: '#3B82F6',
    texType: 'earth',
    accentDot: '#4A90E2',
    moonCountVisual: 1,
  },
  {
    id: 'mars',
    code: '04',
    type: 'TERRESTRIAL',
    name: 'Mars',
    au: '1.52 AU',
    period: '686.98 DAYS',
    velocity: '24.07 KM/S',
    diameter: '6,779 KM',
    temp: '-65 °C',
    tilt: '25.19°',
    moons: '2',
    desc: 'Iron-oxide desert world home to Olympus Mons, the tallest planetary volcano in the solar system.',
    orbitRadius: 34,
    radius: 1.05,
    orbitSpeed: 0.81,
    rotSpeed: 0.019,
    axialTiltDeg: 25.19,
    color: '#C15B3E',
    texType: 'mars',
    accentDot: '#C15B3E',
    moonCountVisual: 2,
  },
  {
    id: 'jupiter',
    code: '05',
    type: 'GAS GIANT',
    name: 'Jupiter',
    au: '5.20 AU',
    period: '11.86 YRS',
    velocity: '13.07 KM/S',
    diameter: '139,820 KM',
    temp: '-110 °C',
    tilt: '3.13°',
    moons: '95',
    desc: 'Largest planet in the solar system, dominated by ammonia cloud belts and the centuries-old Great Red Spot.',
    orbitRadius: 47,
    radius: 3.4,
    orbitSpeed: 0.44,
    rotSpeed: 0.04,
    axialTiltDeg: 3.13,
    color: '#C89B6E',
    texType: 'jupiter',
    accentDot: '#C89B6E',
    moonCountVisual: 4,
  },
  {
    id: 'saturn',
    code: '06',
    type: 'GAS GIANT',
    name: 'Saturn',
    au: '9.54 AU',
    period: '29.45 YRS',
    velocity: '9.68 KM/S',
    diameter: '116,460 KM',
    temp: '-140 °C',
    tilt: '26.73°',
    moons: '146',
    desc: 'Ringed gas giant whose expansive icy ring system spans over 280,000 kilometers across the equatorial plane.',
    orbitRadius: 62,
    radius: 2.85,
    orbitSpeed: 0.32,
    rotSpeed: 0.036,
    axialTiltDeg: 26.73,
    color: '#DEC48E',
    texType: 'saturn',
    hasRings: true,
    accentDot: '#DEC48E',
    moonCountVisual: 2,
  },
  {
    id: 'uranus',
    code: '07',
    type: 'ICE GIANT',
    name: 'Uranus',
    au: '19.19 AU',
    period: '84.02 YRS',
    velocity: '6.80 KM/S',
    diameter: '50,724 KM',
    temp: '-195 °C',
    tilt: '97.77°',
    moons: '28',
    desc: 'Methane-tinted ice giant rotating nearly on its side, producing 42-year-long polar seasons.',
    orbitRadius: 76,
    radius: 2.0,
    orbitSpeed: 0.23,
    rotSpeed: -0.025,
    axialTiltDeg: 97.77,
    color: '#7FC5D1',
    texType: 'ice',
    accentDot: '#7FC5D1',
  },
  {
    id: 'neptune',
    code: '08',
    type: 'ICE GIANT',
    name: 'Neptune',
    au: '30.05 AU',
    period: '164.8 YRS',
    velocity: '5.43 KM/S',
    diameter: '49,244 KM',
    temp: '-200 °C',
    tilt: '28.32°',
    moons: '16',
    desc: 'Outermost major planet, swept by supersonic methane winds exceeding 2,000 kilometers per hour.',
    orbitRadius: 89,
    radius: 1.95,
    orbitSpeed: 0.18,
    rotSpeed: 0.026,
    axialTiltDeg: 28.32,
    color: '#3E66C9',
    texType: 'neptune',
    accentDot: '#3E66C9',
    moonCountVisual: 1,
  },
];

export const SUN_DATA: CelestialBodyData = {
  id: 'sun',
  code: '00',
  type: 'G2V MAIN SEQUENCE',
  name: 'Sun',
  au: '0.00 AU',
  period: '230M YRS (GAL)',
  velocity: '220 KM/S',
  diameter: '1,392,700 KM',
  temp: '5,500 °C',
  tilt: '7.25°',
  moons: '8 PLANETS',
  desc: 'Central G-type main-sequence star containing 99.86% of the solar system mass, driving all planetary orbits.',
};

export const SPEED_OPTIONS: SpeedMultiplier[] = [1, 10, 100, 500];

export const CAMERA_MODE_LABELS: Record<CameraMode, string> = {
  free: 'FREE ORBIT',
  ecliptic: 'ECLIPTIC',
  edge: 'EDGE-ON',
};
