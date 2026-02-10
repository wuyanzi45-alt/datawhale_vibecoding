import { useGameStore } from '../store';
import { ItemRenderer } from './ItemRenderer';

export const DroppedItems = () => {
  const { droppedItems } = useGameStore();

  return (
    <group>
      {droppedItems.map((item) => (
        <group key={item.id} position={item.position}>
           <ItemRenderer item={item.item} />
        </group>
      ))}
    </group>
  );
};
