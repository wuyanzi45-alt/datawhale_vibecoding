import { create } from 'zustand';

export type ItemType = 
  | 'tomato' 
  | 'chopped_tomato' 
  | 'vegetable'
  | 'chopped_vegetable'
  | 'pot' 
  | 'pot_chopped_tomato' 
  | 'pot_chopped_vegetable'
  | 'pot_chopped_mix'
  | 'pot_cooked_tomato' 
  | 'pot_cooked_vegetable'
  | 'pot_cooked_mix'
  | 'plate' 
  | 'plated_tomato'
  | 'plated_vegetable'
  | 'plated_mix';

export interface Order {
  id: string;
  item: ItemType;
  timeLeft: number;
}

export interface DroppedItem {
  id: string;
  item: ItemType;
  position: [number, number, number];
}

interface GameState {
  gameState: 'menu' | 'playing' | 'gameover';
  score: number;
  timeLeft: number;
  heldItem: ItemType | null;
  orders: Order[];
  droppedItems: DroppedItem[];
  
  startGame: () => void;
  endGame: () => void;
  setHeldItem: (item: ItemType | null) => void;
  addScore: (points: number) => void;
  fulfillOrder: (item: ItemType) => number;
  tick: (delta: number) => void;
  addDroppedItem: (item: DroppedItem) => void;
  removeDroppedItem: (id: string) => void;
}

export const useGameStore = create<GameState>((set) => ({
  gameState: 'menu',
  score: 0,
  timeLeft: 120, // 2 minutes
  heldItem: null,
  orders: [],
  droppedItems: [],

  startGame: () => set({ gameState: 'playing', score: 0, timeLeft: 120, heldItem: null, orders: [], droppedItems: [] }),
  endGame: () => set({ gameState: 'gameover' }),
  setHeldItem: (item) => set({ heldItem: item }),
  addScore: (points) => set((state) => ({ score: state.score + points })),
  addDroppedItem: (item) => set((state) => ({ droppedItems: [...state.droppedItems, item] })),
  removeDroppedItem: (id) => set((state) => ({ droppedItems: state.droppedItems.filter(i => i.id !== id) })),
  fulfillOrder: (item) => {
    let scoreGained = 0;
    set((state) => {
      const orderIndex = state.orders.findIndex((o) => o.item === item);
      if (orderIndex !== -1) {
        const newOrders = [...state.orders];
        newOrders.splice(orderIndex, 1);
        scoreGained = 100 + Math.floor(state.orders[orderIndex].timeLeft);
        return { orders: newOrders, score: state.score + scoreGained };
      }
      return state;
    });
    return scoreGained;
  },
  tick: (delta) => set((state) => {
    if (state.gameState !== 'playing') return state;
    
    const newTime = state.timeLeft - delta;
    
    // Manage Orders
    let newOrders = [...state.orders];
    
    // Spawn new order randomly
    if (newOrders.length < 3 && Math.random() < 0.005) { // Roughly every few seconds
       const recipes: ItemType[] = ['plated_tomato', 'plated_vegetable', 'plated_mix'];
       newOrders.push({
         id: Math.random().toString(36).substr(2, 9),
         item: recipes[Math.floor(Math.random() * recipes.length)],
         timeLeft: 45 + Math.random() * 30
       });
    }

    // Update Order Timers
    newOrders = newOrders.map(o => ({ ...o, timeLeft: o.timeLeft - delta })).filter(o => o.timeLeft > 0);
    
    if (newTime <= 0) {
      return { timeLeft: 0, gameState: 'gameover', orders: newOrders };
    }
    return { timeLeft: newTime, orders: newOrders };
  }),
}));
