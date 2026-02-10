import { Canvas, useFrame } from '@react-three/fiber';
import { Player } from './components/Player';
import { Station } from './components/Station';
import { useGameStore } from './store';
import { OrbitControls, Stars, Environment } from '@react-three/drei';
import { STATIONS } from './level';
import { DroppedItems } from './components/DroppedItems';
import { DoubleSide } from 'three';

const GameLogic = () => {
  const { tick } = useGameStore();
  useFrame((_, delta) => {
    tick(delta);
  });
  return null;
};

const UI = () => {
  const { score, timeLeft, gameState, startGame, heldItem, orders } = useGameStore();
  
  if (gameState === 'menu') {
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', background: 'rgba(0,0,0,0.8)', color: 'white', flexDirection: 'column' }}>
        <h1 style={{ marginBottom: '20px' }}>Cooker Game</h1>
        <div style={{ background: 'rgba(255,255,255,0.1)', padding: '20px', borderRadius: '10px', marginBottom: '30px', maxWidth: '600px' }}>
          <h3>How to Play</h3>
          <ol style={{ textAlign: 'left', lineHeight: '1.6' }}>
            <li>Grab <b>Ingredients</b> (Tomato or Vegetable) from Crates.</li>
            <li>Chop them at the <b>Chopping Board</b>.</li>
            <li>Grab a <b>Pot</b> from the Pot Crate.</li>
            <li>Put Chopped Ingredients into the Pot (can Mix both!).</li>
            <li>Cook the Pot on the <b>Stove</b>.</li>
            <li>Grab a <b>Plate</b> from the White Crate.</li>
            <li>Pour <b>Cooked Pot</b> into the Plate at a Counter.</li>
            <li>Deliver the soup to the <b>Delivery Station</b>.</li>
          </ol>
          <p>Controls: <b>WASD</b> to Move, <b>SPACE</b> to Interact</p>
        </div>
        <button onClick={startGame} style={{ padding: '15px 30px', fontSize: '24px', cursor: 'pointer' }}>Start Game</button>
      </div>
    );
  }

  if (gameState === 'gameover') {
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', background: 'rgba(0,0,0,0.8)', color: 'white', flexDirection: 'column' }}>
        <h1>Game Over</h1>
        <h2>Score: {score}</h2>
        <button onClick={startGame} style={{ padding: '10px 20px', fontSize: '20px' }}>Restart</button>
      </div>
    );
  }

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', top: 20, left: 20, color: 'white', fontSize: '24px', fontWeight: 'bold', textShadow: '1px 1px 2px black' }}>
        <div>Time: {Math.ceil(timeLeft)}</div>
        <div>Score: {score}</div>
        <div>Holding: {heldItem || 'Nothing'}</div>
        <div style={{ marginTop: '20px', fontSize: '16px', opacity: 0.8 }}>
          Controls: WASD to Move, SPACE to Interact
        </div>
      </div>
      
      {/* Orders Bar */}
      <div style={{ position: 'absolute', top: 20, right: 20, display: 'flex', gap: '10px' }}>
        {orders.map(order => (
          <div key={order.id} style={{ background: 'white', color: 'black', padding: '10px', borderRadius: '5px', width: '80px', borderBottom: `5px solid ${order.timeLeft < 10 ? 'red' : 'green'}` }}>
            <div style={{ fontSize: '12px' }}>Order</div>
            <div style={{ fontWeight: 'bold', fontSize: '12px' }}>
               {order.item === 'plated_tomato' ? 'Tomato Soup' : 
                order.item === 'plated_vegetable' ? 'Veggie Soup' : 'Mixed Soup'}
            </div>
            <div>{Math.ceil(order.timeLeft)}s</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const Game = () => {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#222' }}>
      <Canvas shadows camera={{ position: [0, 10, 10], fov: 50 }}>
        <color attach="background" args={['#111']} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
        
        {/* Environment */}
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        <Environment preset="city" />

        <Player />
        
        {/* Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#333" />
        </mesh>
        <gridHelper args={[20, 20, 0x444444, 0x222222]} position={[0, 0.01, 0]} />

        {/* Walls */}
        <group>
            {/* Back Wall */}
            <mesh position={[0, 5, -10]} receiveShadow>
               <planeGeometry args={[20, 10]} />
               <meshStandardMaterial color="#556B2F" side={DoubleSide} /> {/* DarkOliveGreen */}
            </mesh>
            {/* Left Wall */}
            <mesh position={[-10, 5, 0]} rotation={[0, Math.PI/2, 0]} receiveShadow>
               <planeGeometry args={[20, 10]} />
               <meshStandardMaterial color="#556B2F" side={DoubleSide} />
            </mesh>
            {/* Right Wall */}
            <mesh position={[10, 5, 0]} rotation={[0, -Math.PI/2, 0]} receiveShadow>
               <planeGeometry args={[20, 10]} />
               <meshStandardMaterial color="#556B2F" side={DoubleSide} />
            </mesh>
        </group>

        {/* Stations */}
        {STATIONS.map(station => (
          <Station key={station.id} type={station.type} position={station.position} />
        ))}
        
        {/* Dropped Items */}
        <DroppedItems />

        <GameLogic />
        <OrbitControls />
      </Canvas>
      <UI />
    </div>
  );
};
