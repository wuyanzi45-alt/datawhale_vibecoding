import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { useGameStore } from '../store';
import type { ItemType } from '../store';
import { Vector3, Group } from 'three';
import { ItemRenderer } from './ItemRenderer';

export type StationType = 'crate_tomato' | 'crate_vegetable' | 'crate_plate' | 'crate_pot' | 'chopping_board' | 'stove' | 'delivery' | 'counter';

interface StationProps {
  position: [number, number, number];
  type: StationType;
}

export const Station = ({ position, type }: StationProps) => {
  const [item, setItem] = useState<ItemType | null>(null);
  const [progress, setProgress] = useState(0);
  const { heldItem, setHeldItem, fulfillOrder } = useGameStore();
  
  // Interaction logic needs to be triggered by player. 
  // We can use a custom event or check distance in useFrame of the player.
  // But for better decoupling, let's use a global event listener for 'Space' that checks distance to this station.
  
  const myPos = new Vector3(...position);

  // Delivery Effect State
  const [successTrigger, setSuccessTrigger] = useState<{ time: number, score: number } | null>(null);

  const handleInteract = () => {
    // This function will be called if player is close enough
    
    // Logic based on station type
    if (type === 'crate_tomato') {
      if (!heldItem) setHeldItem('tomato');
    } else if (type === 'crate_plate') {
      if (!heldItem) setHeldItem('plate');
    } else if (type === 'crate_pot') {
      if (!heldItem) setHeldItem('pot');
    } else if (type === 'crate_vegetable') {
      if (!heldItem) setHeldItem('vegetable');
    } else if (type === 'chopping_board') {
      if (heldItem && !item) {
        // Place ANY item
        setHeldItem(null);
        setItem(heldItem);
      } else if (!heldItem && item) {
        // Take ANY item
        setHeldItem(item);
        setItem(null);
      } else if (heldItem === 'pot' && (item === 'chopped_tomato' || item === 'chopped_vegetable')) {
         // Put chopped item INTO held pot
         if (item === 'chopped_tomato') setHeldItem('pot_chopped_tomato');
         else setHeldItem('pot_chopped_vegetable');
         setItem(null);
      } else if (item === 'pot') {
          // Pot on board, put held item in
          if (heldItem === 'chopped_tomato') {
            setItem('pot_chopped_tomato');
            setHeldItem(null);
          } else if (heldItem === 'chopped_vegetable') {
            setItem('pot_chopped_vegetable');
            setHeldItem(null);
          }
      } else if (item === 'pot_chopped_tomato') {
          // Pot has tomato, add veg?
          if (heldItem === 'chopped_vegetable') {
             setItem('pot_chopped_mix');
             setHeldItem(null);
          }
      } else if (item === 'pot_chopped_vegetable') {
          // Pot has veg, add tomato?
          if (heldItem === 'chopped_tomato') {
             setItem('pot_chopped_mix');
             setHeldItem(null);
          }
      }
    } else if (type === 'stove') {
       if (item === 'pot') {
           if (heldItem === 'chopped_tomato') { setItem('pot_chopped_tomato'); setHeldItem(null); }
           else if (heldItem === 'chopped_vegetable') { setItem('pot_chopped_vegetable'); setHeldItem(null); }
       } else if (item === 'pot_chopped_tomato' && heldItem === 'chopped_vegetable') {
           setItem('pot_chopped_mix'); setHeldItem(null);
       } else if (item === 'pot_chopped_vegetable' && heldItem === 'chopped_tomato') {
           setItem('pot_chopped_mix'); setHeldItem(null);
       } else if (heldItem && !item) {
         // Place ANY item
        setHeldItem(null);
        setItem(heldItem);
       } else if (!heldItem && item) {
         // Take ANY item
         setHeldItem(item);
         setItem(null);
       }
    } else if (type === 'counter') {
       // Place/Take item
       if (heldItem && !item) {
         setItem(heldItem);
         setHeldItem(null);
       } else if (!heldItem && item) {
         setHeldItem(item);
         setItem(null);
       } else if (heldItem === 'plate' && item && item.startsWith('pot_cooked')) {
          // Plate the food
          if (item === 'pot_cooked_tomato') setHeldItem('plated_tomato');
          else if (item === 'pot_cooked_vegetable') setHeldItem('plated_vegetable');
          else if (item === 'pot_cooked_mix') setHeldItem('plated_mix');
          
          setItem('pot'); // Empty pot remains
       } else if (item === 'plate' && heldItem && heldItem.startsWith('pot_cooked')) {
          // Pour held pot into plate
          if (heldItem === 'pot_cooked_tomato') setItem('plated_tomato');
          else if (heldItem === 'pot_cooked_vegetable') setItem('plated_vegetable');
          else if (heldItem === 'pot_cooked_mix') setItem('plated_mix');

          setHeldItem('pot');
       } else if (item === 'pot') {
           if (heldItem === 'chopped_tomato') { setItem('pot_chopped_tomato'); setHeldItem(null); }
           else if (heldItem === 'chopped_vegetable') { setItem('pot_chopped_vegetable'); setHeldItem(null); }
       } else if (item === 'pot_chopped_tomato' && heldItem === 'chopped_vegetable') {
            setItem('pot_chopped_mix'); setHeldItem(null);
       } else if (item === 'pot_chopped_vegetable' && heldItem === 'chopped_tomato') {
            setItem('pot_chopped_mix'); setHeldItem(null);
       }
    } else if (type === 'delivery') {
      if (heldItem && heldItem.startsWith('plated')) {
        const scoreGained = fulfillOrder(heldItem);
        if (scoreGained > 0) {
             setHeldItem(null);
             setSuccessTrigger({ time: Date.now(), score: scoreGained });
        }
      }
    }
  };

  // Processing Logic
  useFrame((_, delta) => {
    if (type === 'chopping_board' && (item === 'tomato' || item === 'vegetable')) {
      setProgress((p) => Math.min(p + delta / 3, 1)); // 3 seconds
      if (progress >= 1) {
        if (item === 'tomato') setItem('chopped_tomato');
        else if (item === 'vegetable') setItem('chopped_vegetable');
        setProgress(0);
      }
    } else if (type === 'stove' && item && item.startsWith('pot_chopped')) {
      setProgress((p) => Math.min(p + delta / 5, 1)); // 5 seconds
      if (progress >= 1) {
        if (item === 'pot_chopped_tomato') setItem('pot_cooked_tomato');
        else if (item === 'pot_chopped_vegetable') setItem('pot_cooked_vegetable');
        else if (item === 'pot_chopped_mix') setItem('pot_cooked_mix');
        setProgress(0);
      }
    }
  });

  // Listen for interaction event
  // Ideally this should be managed by a central input controller to avoid N listeners
  // But for prototype, we'll attach one listener that checks distance
  const handlerRef = useRef(handleInteract);
  handlerRef.current = handleInteract;

  useEffect(() => {
    const check = (e: CustomEvent) => {
      const playerPos = e.detail.position as Vector3;
      if (playerPos.distanceTo(myPos) < 2) {
        handlerRef.current();
      }
    };
    window.addEventListener('player-interact', check as any);
    return () => window.removeEventListener('player-interact', check as any);
  }, []); // Run once

  const getColor = () => {
    switch(type) {
      case 'crate_tomato': return '#8B4513'; // SaddleBrown for crate
      case 'crate_vegetable': return '#8B4513';
      case 'crate_plate': return '#DEB887'; // BurlyWood for crate
      case 'crate_pot': return '#778899'; // LightSlateGray
      case 'chopping_board': return '#F5DEB3'; // Wheat for counter base
      case 'stove': return '#708090'; // SlateGray
      case 'delivery': return '#FFD700'; // Gold
      default: return '#D3D3D3'; // LightGray
    }
  };

  const getLabel = () => {
    switch(type) {
      case 'crate_tomato': return 'Tomatoes';
      case 'crate_vegetable': return 'Veggies';
      case 'crate_plate': return 'Plates';
      case 'crate_pot': return 'Pots';
      case 'chopping_board': return 'Chop';
      case 'stove': return 'Cook';
      case 'delivery': return 'Deliver';
      case 'counter': return 'Counter';
      default: return type;
    }
  };

  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.5, 1, 1.5]} />
        <meshStandardMaterial color={getColor()} />
      </mesh>
      
      {/* Station Specific Visuals */}
      {type === 'chopping_board' && (
        <mesh position={[0, 1.01, 0]}>
           <boxGeometry args={[1, 0.05, 1]} />
           <meshStandardMaterial color="#8B4513" />
        </mesh>
      )}

      {type === 'stove' && (
        <group position={[0, 1.01, 0]}>
           {/* Burners */}
           <mesh position={[-0.4, 0, -0.4]} rotation={[-Math.PI/2, 0, 0]}>
             <circleGeometry args={[0.3]} />
             <meshStandardMaterial color="black" />
           </mesh>
           <mesh position={[0.4, 0, 0.4]} rotation={[-Math.PI/2, 0, 0]}>
             <circleGeometry args={[0.3]} />
             <meshStandardMaterial color="black" />
           </mesh>
        </group>
      )}

      {(type === 'crate_tomato' || type === 'crate_vegetable' || type === 'crate_plate' || type === 'crate_pot') && (
         <group position={[0, 1.01, 0]}>
             {/* Open Box Look */}
             <mesh position={[0, 0.2, 0]}>
                <boxGeometry args={[1.3, 0.4, 1.3]} />
                <meshStandardMaterial color="#654321" />
             </mesh>
             {/* Contents */}
             <group position={[0, 0.2, 0]}>
                {type === 'crate_tomato' ? (
                   <mesh position={[0, 0.1, 0]}>
                     <sphereGeometry args={[0.4]} />
                     <meshStandardMaterial color="red" />
                   </mesh>
                ) : type === 'crate_vegetable' ? (
                   <mesh position={[0, 0.1, 0]}>
                     <sphereGeometry args={[0.4]} />
                     <meshStandardMaterial color="green" />
                   </mesh>
                ) : type === 'crate_plate' ? (
                   <mesh position={[0, 0.1, 0]} rotation={[0,0,Math.PI/2]}>
                      <cylinderGeometry args={[0.3, 0.3, 0.5]} />
                      <meshStandardMaterial color="white" />
                   </mesh>
                ) : (
                  // Crate Pot
                  <mesh position={[0, 0.1, 0]}>
                     <cylinderGeometry args={[0.3, 0.25, 0.3]} />
                     <meshStandardMaterial color="#555" />
                  </mesh>
                )}
             </group>
         </group>
      )}

      {type === 'delivery' && (
         <mesh position={[0, 1.01, 0]} rotation={[-Math.PI/2, 0, 0]}>
            <planeGeometry args={[1.2, 1.2]} />
            <meshStandardMaterial color="black" />
         </mesh>
      )}

      {/* Label */}
      <Text position={[0, 2.2, 0]} fontSize={0.4} color="white" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="black">
        {getLabel()}
      </Text>

      {/* Item on station */}
      {item && (
        <group position={[0, 1.0, 0]}>
           <ItemRenderer item={item} />
        </group>
      )}
      
      {/* Progress Bar */}
      {progress > 0 && (
        <group position={[0, 1.8, 0]}>
            {/* Background */}
            <mesh>
              <planeGeometry args={[1.2, 0.2]} />
              <meshBasicMaterial color="black" />
            </mesh>
            {/* Fill */}
            <mesh position={[(-1.2 + (1.2 * progress)) / 2, 0, 0.01]}>
              <planeGeometry args={[1.2 * progress, 0.15]} />
              <meshBasicMaterial color="lime" />
            </mesh>
        </group>
      )}

      {/* Delivery Effect */}
      {type === 'delivery' && successTrigger && (
         <DeliveryEffect trigger={successTrigger} />
      )}
    </group>
  );
};

const DeliveryEffect = ({ trigger }: { trigger: { time: number, score: number } }) => {
  const groupRef = useRef<Group>(null);
  const [particles, setParticles] = useState<{ id: number, dir: Vector3, speed: number }[]>([]);

  useEffect(() => {
     // Init particles
     const newParticles = [];
     for(let i=0; i<15; i++) {
        newParticles.push({
           id: i,
           dir: new Vector3(Math.random()-0.5, Math.random(), Math.random()-0.5).normalize(),
           speed: 2 + Math.random() * 2
        });
     }
     setParticles(newParticles);
  }, [trigger]);

  useFrame(() => {
     if (!groupRef.current) return;
     const elapsed = (Date.now() - trigger.time) / 1000;
     
     if (elapsed > 1.0) {
        groupRef.current.visible = false;
        return;
     }
     groupRef.current.visible = true;

     // Animate Particles
     groupRef.current.children.forEach((child, i) => {
        if (i < particles.length) {
           const p = particles[i];
           child.position.copy(p.dir).multiplyScalar(elapsed * p.speed);
           child.scale.setScalar(1 - elapsed);
        } else {
           // Text animation
           child.position.y = 1 + elapsed * 2;
           child.scale.setScalar(1 + elapsed * 0.5);
        }
     });
  });

  return (
    <group ref={groupRef as any} position={[0, 1.5, 0]}>
       {particles.map(p => (
          <mesh key={p.id}>
             <boxGeometry args={[0.1, 0.1, 0.1]} />
             <meshStandardMaterial color="gold" emissive="yellow" emissiveIntensity={2} />
          </mesh>
       ))}
       <Text position={[0, 1, 0]} fontSize={0.8} color="#ffff00" outlineWidth={0.05} outlineColor="black">
          {`+${trigger.score}`}
       </Text>
    </group>
  );
};
