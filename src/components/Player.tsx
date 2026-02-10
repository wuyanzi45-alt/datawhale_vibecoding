import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3, Group } from 'three';
import { useGameStore, type ItemType } from '../store';
import { STATIONS, STATION_SIZE, PLAYER_SIZE } from '../level';
import { ItemRenderer } from './ItemRenderer';

const SPEED = 5;

const PixelCharacter = () => {
  return (
    <group>
      {/* Head */}
      <mesh position={[0, 0.7, 0]} castShadow>
         <boxGeometry args={[0.5, 0.5, 0.5]} />
         <meshStandardMaterial color="#ffccaa" />
         {/* Eyes */}
         <mesh position={[0.15, 0.05, 0.26]}>
            <boxGeometry args={[0.08, 0.08, 0.05]} />
            <meshStandardMaterial color="black" />
         </mesh>
         <mesh position={[-0.15, 0.05, 0.26]}>
            <boxGeometry args={[0.08, 0.08, 0.05]} />
            <meshStandardMaterial color="black" />
         </mesh>
         {/* Hat/Hair - Chef Hat Base */}
         <mesh position={[0, 0.3, 0]}>
            <boxGeometry args={[0.55, 0.1, 0.55]} />
            <meshStandardMaterial color="white" />
         </mesh>
          {/* Chef Hat Top */}
         <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[0.4, 0.4, 0.4]} />
            <meshStandardMaterial color="white" />
         </mesh>
      </mesh>

      {/* Body */}
      <mesh position={[0, 0.1, 0]} castShadow>
        <boxGeometry args={[0.5, 0.7, 0.25]} />
        <meshStandardMaterial color="white" /> {/* Chef Coat */}
        {/* Buttons */}
        <mesh position={[0, 0.1, 0.13]}>
             <boxGeometry args={[0.05, 0.05, 0.05]} />
             <meshStandardMaterial color="black" />
        </mesh>
        <mesh position={[0, -0.1, 0.13]}>
             <boxGeometry args={[0.05, 0.05, 0.05]} />
             <meshStandardMaterial color="black" />
        </mesh>
      </mesh>

      {/* Arms */}
      <mesh position={[0.35, 0.1, 0]} castShadow>
         <boxGeometry args={[0.2, 0.7, 0.2]} />
         <meshStandardMaterial color="white" />
      </mesh>
      <mesh position={[-0.35, 0.1, 0]} castShadow>
         <boxGeometry args={[0.2, 0.7, 0.2]} />
         <meshStandardMaterial color="white" />
      </mesh>

      {/* Legs */}
      <mesh position={[0.15, -0.6, 0]} castShadow>
         <boxGeometry args={[0.2, 0.7, 0.2]} />
         <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[-0.15, -0.6, 0]} castShadow>
         <boxGeometry args={[0.2, 0.7, 0.2]} />
         <meshStandardMaterial color="#222" />
      </mesh>
    </group>
  );
};

// Simple AABB Collision Check
const checkCollision = (newPos: Vector3) => {
  for (const station of STATIONS) {
    const dx = Math.abs(newPos.x - station.position[0]);
    const dz = Math.abs(newPos.z - station.position[2]);
    
    // Check overlap
    if (dx < (STATION_SIZE.width + PLAYER_SIZE.width) / 2 && 
        dz < (STATION_SIZE.depth + PLAYER_SIZE.depth) / 2) {
      return true;
    }
  }
  return false;
};

export const Player = () => {
  const groupRef = useRef<Group>(null);
  const { heldItem } = useGameStore();

  // Let's implement a simple key tracker inside the component for now
  const keys = useRef<{ [key: string]: boolean }>({});
  
  // Bind events once
  useEffect(() => {
    const down = (e: KeyboardEvent) => keys.current[e.code] = true;
    const up = (e: KeyboardEvent) => keys.current[e.code] = false;
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);
  
  // Interaction Trigger
  useEffect(() => {
    const interact = (e: KeyboardEvent) => {
      if (e.code === 'Space' && groupRef.current) {
        const playerPos = groupRef.current.position;
        
        // 1. Check Station Interaction First
        let stationFound = false;
        for (const station of STATIONS) {
           const stationPos = new Vector3(...station.position);
           if (playerPos.distanceTo(stationPos) < 2) {
             // Found a station in range, dispatch event for it
             const event = new CustomEvent('player-interact', { detail: { position: playerPos } });
             window.dispatchEvent(event);
             stationFound = true;
             break; // Only interact with one station
           }
        }

        if (stationFound) return;

        // 2. If no station, try Pickup/Drop logic
        const { droppedItems, addDroppedItem, removeDroppedItem, heldItem, setHeldItem } = useGameStore.getState();

        // Special Interaction: Put Chopped Ingredient into Dropped Pot
        if (heldItem === 'chopped_tomato' || heldItem === 'chopped_vegetable') {
           const nearbyPot = droppedItems.find(item => 
             (item.item === 'pot' || item.item === 'pot_chopped_tomato' || item.item === 'pot_chopped_vegetable') && 
             new Vector3(...item.position).distanceTo(playerPos) < 2
           );
           if (nearbyPot) {
             let newItem = null;
             if (nearbyPot.item === 'pot') {
                newItem = heldItem === 'chopped_tomato' ? 'pot_chopped_tomato' : 'pot_chopped_vegetable';
             } else if (nearbyPot.item === 'pot_chopped_tomato' && heldItem === 'chopped_vegetable') {
                newItem = 'pot_chopped_mix';
             } else if (nearbyPot.item === 'pot_chopped_vegetable' && heldItem === 'chopped_tomato') {
                newItem = 'pot_chopped_mix';
             }

             if (newItem) {
                removeDroppedItem(nearbyPot.id);
                addDroppedItem({
                  id: Math.random().toString(36).substr(2, 9),
                  item: newItem as ItemType,
                  position: nearbyPot.position
                });
                setHeldItem(null);
                return;
             }
           }
        }

        // Try Pickup
        if (!heldItem) {
           // Find closest dropped item
           let closestItem = null;
           let minDist = 2; // Pickup range

           for (const item of droppedItems) {
             const itemPos = new Vector3(...item.position);
             const dist = playerPos.distanceTo(itemPos);
             if (dist < minDist) {
               minDist = dist;
               closestItem = item;
             }
           }

           if (closestItem) {
             setHeldItem(closestItem.item);
             removeDroppedItem(closestItem.id);
             return;
           }
        }

        // Try Drop
        if (heldItem) {
          addDroppedItem({
            id: Math.random().toString(36).substr(2, 9),
            item: heldItem,
            position: [playerPos.x, 0, playerPos.z] // Drop on floor
          });
          setHeldItem(null);
        }

      }
    };
    window.addEventListener('keydown', interact);
    return () => window.removeEventListener('keydown', interact);
  }, []);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (useGameStore.getState().gameState !== 'playing') return;

    const move = new Vector3(0, 0, 0);
    if (keys.current['KeyW'] || keys.current['ArrowUp']) move.z -= 1;
    if (keys.current['KeyS'] || keys.current['ArrowDown']) move.z += 1;
    if (keys.current['KeyA'] || keys.current['ArrowLeft']) move.x -= 1;
    if (keys.current['KeyD'] || keys.current['ArrowRight']) move.x += 1;

    if (move.length() > 0) {
      move.normalize().multiplyScalar(SPEED * delta);
      
      const nextPos = groupRef.current.position.clone().add(move);
      
      // Rotate character to face movement direction
      const angle = Math.atan2(move.x, move.z);
      groupRef.current.rotation.y = angle;

      // Try moving in both axes
      if (!checkCollision(nextPos)) {
        groupRef.current.position.add(move);
      } else {
        // Simple slide logic: try moving X only, then Z only
        const moveX = new Vector3(move.x, 0, 0);
        const nextPosX = groupRef.current.position.clone().add(moveX);
        if (!checkCollision(nextPosX)) {
           groupRef.current.position.add(moveX);
        } else {
           const moveZ = new Vector3(0, 0, move.z);
           const nextPosZ = groupRef.current.position.clone().add(moveZ);
           if (!checkCollision(nextPosZ)) {
             groupRef.current.position.add(moveZ);
           }
        }
      }

      // Simple bounds
      groupRef.current.position.x = Math.max(-9, Math.min(9, groupRef.current.position.x));
      groupRef.current.position.z = Math.max(-9, Math.min(9, groupRef.current.position.z));
    }
  });

  return (
    <group ref={groupRef} position={[0, 1, 0]}>
      <PixelCharacter />
      {heldItem && (
        <group position={[0, 1.5, 0]}>
          <ItemRenderer item={heldItem} />
        </group>
      )}
    </group>
  );
};
