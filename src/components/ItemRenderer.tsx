import type { ItemType } from '../store';

interface ItemRendererProps {
  item: ItemType;
}

export const ItemRenderer = ({ item }: ItemRendererProps) => {
  const getItemColor = (i: ItemType) => {
    switch(i) {
      case 'tomato': return 'red';
      case 'chopped_tomato': return 'orange'; // Fallback
      case 'vegetable': return 'green';
      case 'chopped_vegetable': return 'lightgreen';
      case 'pot_cooked_tomato': return '#8b0000'; // Dark Red
      case 'pot_cooked_vegetable': return 'darkgreen';
      case 'pot_cooked_mix': return 'brown';
      case 'plate': return 'white';
      case 'plated_tomato': return 'pink'; // Fallback
      case 'plated_vegetable': return 'lightgreen';
      case 'plated_mix': return 'orange';
      default: return 'white';
    }
  };

  if (item === 'tomato') {
    return (
      <group>
        <mesh position={[0, 0.15, 0]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial color="red" />
        </mesh>
        {/* Leaf/Stem */}
        <mesh position={[0, 0.3, 0]}>
           <cylinderGeometry args={[0.02, 0.02, 0.1]} />
           <meshStandardMaterial color="green" />
        </mesh>
        <mesh position={[0, 0.3, 0]} rotation={[0, 0, 0.5]}>
           <boxGeometry args={[0.1, 0.02, 0.02]} />
           <meshStandardMaterial color="green" />
        </mesh>
      </group>
    );
  }

  if (item === 'vegetable') {
    return (
      <group>
        <mesh position={[0, 0.15, 0]}>
           <sphereGeometry args={[0.18, 16, 16]} />
           <meshStandardMaterial color="green" />
        </mesh>
        {/* Leaves wrapping around */}
        <mesh position={[0.1, 0.1, 0]} rotation={[0, 0, 0.5]}>
           <sphereGeometry args={[0.1, 16, 16]} />
           <meshStandardMaterial color="#228B22" />
        </mesh>
         <mesh position={[-0.1, 0.1, 0]} rotation={[0, 0, -0.5]}>
           <sphereGeometry args={[0.1, 16, 16]} />
           <meshStandardMaterial color="#228B22" />
        </mesh>
      </group>
    );
  }

  if (item === 'chopped_tomato') {
    return (
      <group position={[0, 0.025, 0]}>
        <mesh position={[0, 0, 0]} rotation={[0.2, 0, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.05, 16]} />
          <meshStandardMaterial color="red" />
        </mesh>
        <mesh position={[0.1, 0.05, 0.1]} rotation={[-0.1, 0, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.05, 16]} />
          <meshStandardMaterial color="red" />
        </mesh>
        <mesh position={[-0.1, 0.05, -0.05]} rotation={[0, 0, 0.1]}>
          <cylinderGeometry args={[0.15, 0.15, 0.05, 16]} />
          <meshStandardMaterial color="red" />
        </mesh>
      </group>
    );
  }

  if (item === 'chopped_vegetable') {
    return (
      <group position={[0, 0.025, 0]}>
        {/* Green leaves/slices */}
        <mesh position={[0, 0, 0]} rotation={[0.5, 0.2, 0]}>
          <boxGeometry args={[0.2, 0.02, 0.2]} />
          <meshStandardMaterial color="lightgreen" />
        </mesh>
        <mesh position={[0.1, 0.05, 0.1]} rotation={[-0.3, 0, 0.2]}>
          <boxGeometry args={[0.2, 0.02, 0.2]} />
          <meshStandardMaterial color="lightgreen" />
        </mesh>
        <mesh position={[-0.1, 0.05, -0.05]} rotation={[0.1, 0.1, -0.3]}>
           <boxGeometry args={[0.2, 0.02, 0.2]} />
           <meshStandardMaterial color="lightgreen" />
        </mesh>
      </group>
    );
  }

  if (item.startsWith('pot')) {
      const isCooked = item.includes('cooked');
      const hasTomato = item.includes('tomato') || item.includes('mix');
      const hasVeg = item.includes('vegetable') || item.includes('mix');
      const isMix = item.includes('mix');

      let liquidColor = '#555'; // Empty/Default
      if (isCooked) {
          if (isMix) liquidColor = '#A0522D'; // Sienna
          else if (hasVeg) liquidColor = '#228B22'; // ForestGreen
          else liquidColor = '#8b0000'; // DarkRed
      }

      return (
        <group>
           {/* Pot Body */}
           <mesh position={[0, 0.15, 0]}>
              <cylinderGeometry args={[0.35, 0.3, 0.3, 32]} />
              <meshStandardMaterial color="#555" roughness={0.3} metalness={0.6} />
           </mesh>
           {/* Pot Handle 1 */}
           <mesh position={[0.4, 0.25, 0]}>
              <boxGeometry args={[0.2, 0.05, 0.1]} />
              <meshStandardMaterial color="#333" />
           </mesh>
           {/* Pot Handle 2 */}
           <mesh position={[-0.4, 0.25, 0]}>
              <boxGeometry args={[0.2, 0.05, 0.1]} />
              <meshStandardMaterial color="#333" />
           </mesh>
           
           {/* Chopped Contents (Raw) */}
           {!isCooked && hasTomato && (
              <group position={[-0.1, 0.2, 0]} scale={[0.6, 0.6, 0.6]}>
                 <mesh position={[0, 0, 0]} rotation={[0.2, 0, 0]}>
                    <cylinderGeometry args={[0.15, 0.15, 0.05, 16]} />
                    <meshStandardMaterial color="red" />
                  </mesh>
              </group>
           )}
           {!isCooked && hasVeg && (
               <group position={[0.1, 0.2, 0]} scale={[0.6, 0.6, 0.6]}>
                 <mesh position={[0, 0, 0]} rotation={[0.5, 0.2, 0]}>
                    <boxGeometry args={[0.2, 0.02, 0.2]} />
                    <meshStandardMaterial color="lightgreen" />
                 </mesh>
              </group>
           )}

           {/* Cooked Soup */}
           {isCooked && (
              <mesh position={[0, 0.2, 0]}>
                 <cylinderGeometry args={[0.3, 0.25, 0.1, 32]} />
                 <meshStandardMaterial color={liquidColor} />
              </mesh>
           )}
        </group>
      );
  }

  if (item.startsWith('plated')) {
    const isMix = item.includes('mix');
    const isVeg = item.includes('vegetable');
    
    let soupColor = '#d12e2e';
    if (isMix) soupColor = '#cd853f'; // Peru
    else if (isVeg) soupColor = '#32cd32'; // LimeGreen

    return (
      <group>
        {/* Plate */}
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.4, 0.3, 0.1, 32]} />
          <meshStandardMaterial color="white" />
        </mesh>
        {/* Soup */}
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.3, 0.25, 0.1, 32]} />
          <meshStandardMaterial color={soupColor} />
        </mesh>
      </group>
    );
  }

  if (item === 'plate') {
      return (
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.4, 0.3, 0.1, 32]} />
          <meshStandardMaterial color="white" />
        </mesh>
      );
  }

  // Default sphere for others (tomato, cooked_tomato)
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.3]} />
        <meshStandardMaterial color={getItemColor(item)} />
      </mesh>
      {/* Stem for tomato - Removed as tomato is handled above */}
    </group>
  );
};
