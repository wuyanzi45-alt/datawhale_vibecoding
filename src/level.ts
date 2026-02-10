import type { StationType } from './components/Station';

export interface StationData {
  id: string;
  type: StationType;
  position: [number, number, number];
}

export const STATIONS: StationData[] = [
  // Top Row (Ingredients & Pots)
  { id: '1', type: 'crate_tomato', position: [-6, 0, -6] },
  { id: '2', type: 'crate_vegetable', position: [-3, 0, -6] },
  { id: '3', type: 'crate_pot', position: [0, 0, -6] },
  { id: '4', type: 'crate_plate', position: [3, 0, -6] },
  { id: '5', type: 'counter', position: [6, 0, -6] },

  // Bottom Row (Stoves)
  { id: '6', type: 'stove', position: [-6, 0, 6] },
  { id: '7', type: 'stove', position: [-3, 0, 6] },
  { id: '8', type: 'stove', position: [0, 0, 6] },
  { id: '9', type: 'counter', position: [3, 0, 6] },
  { id: '10', type: 'delivery', position: [6, 0, 6] },

  // Left Side (Chopping)
  { id: '11', type: 'chopping_board', position: [-8, 0, -2] },
  { id: '12', type: 'chopping_board', position: [-8, 0, 2] },

  // Right Side (Counters)
  { id: '13', type: 'counter', position: [8, 0, -2] },
  { id: '14', type: 'counter', position: [8, 0, 2] },

  // Center Islands
  { id: '15', type: 'counter', position: [-2, 0, 0] },
  { id: '16', type: 'counter', position: [2, 0, 0] },
];

// Station size is 1.5 x 1.5 (x, z)
export const STATION_SIZE = { width: 1.5, depth: 1.5 };
// Player size is 1 x 1 (x, z)
export const PLAYER_SIZE = { width: 1, depth: 1 };
