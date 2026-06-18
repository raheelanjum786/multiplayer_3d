//simple 3d box with socket.io
import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import io from "socket.io-client";

// Connect to the server
const socket = io("http://localhost:3001");

const Player = ({ position, isSelf }) => {
  const ref = useRef();
  useFrame(() => {
    if (ref.current && isSelf) {
      // Move with arrow keys (basic controls)
      if (window.keyStates["ArrowUp"]) position.z -= 0.1;
      if (window.keyStates["ArrowDown"]) position.z += 0.1;
      if (window.keyStates["ArrowLeft"]) position.x -= 0.1;
      if (window.keyStates["ArrowRight"]) position.x += 0.1;

      ref.current.position.set(position.x, position.y, position.z);

      // Emit new position to the server
      socket.emit("move", position);
    } else if (ref.current) {
      ref.current.position.set(position.x, position.y, position.z);
    }
  });

  return (
    <mesh ref={ref} position={[position.x, position.y, position.z]}>
      <boxGeometry args={[1, 1, 1]} />
      {/* <sphereGeometry args={[0.5, 32, 32]}   /> */}
      <meshStandardMaterial color={isSelf ? "blue" : "red"} />
    </mesh>
  );
};

export default function App() {
  const [players, setPlayers] = useState({});
  const [selfId, setSelfId] = useState(null);

  useEffect(() => {
    // Listen for player updates from the server
    socket.on("players", (data) => setPlayers(data));
    socket.on("connect", () => setSelfId(socket.id));

    // Handle keyboard input
    window.keyStates = {};
    window.addEventListener("keydown", (e) => (window.keyStates[e.key] = true));
    window.addEventListener("keyup", (e) => (window.keyStates[e.key] = false));

    return () => {
      socket.off("players");
      socket.off("connect");
    };
  }, []);

  return (
    <Canvas style={{ height: "100vh", background: "black" }}>
      <ambientLight intensity={0.5} />
      <pointLight position={[1, 1, 1]} />

      {/* Render all players */}
      {Object.entries(players).map(([id, pos]) => (
        <Player key={id} position={pos} isSelf={id === selfId} />
      ))}

      <OrbitControls />
    </Canvas>
  );
}
