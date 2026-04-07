import { useMemo } from "react";
import * as THREE from "three";

// Road configs: main + cross + diagonal connector blocks
const ROAD_HALF_W = 8;
const ROAD_LEN = 400;

// Procedural building data
interface BuildingDef {
  id: string;
  pos: [number, number, number];
  size: [number, number, number];
  colorIdx: number;
  glowIdx: number;
}

function generateBuildings(): BuildingDef[] {
  const buildings: BuildingDef[] = [];
  const ZONES = [
    // North-east block
    { cx: 60, cz: 60, count: 22 },
    // North-west block
    { cx: -60, cz: 60, count: 18 },
    // South-east block
    { cx: 60, cz: -60, count: 20 },
    // South-west block
    { cx: -60, cz: -60, count: 16 },
    // Far east
    { cx: 130, cz: 0, count: 12 },
    // Far west
    { cx: -130, cz: 0, count: 12 },
    // Far north
    { cx: 0, cz: 130, count: 10 },
    // Far south
    { cx: 0, cz: -130, count: 10 },
  ];

  let idx = 0;
  const seeded = { v: 42 };
  const rng = (min: number, max: number) => {
    seeded.v = (seeded.v * 1664525 + 1013904223) & 0xffffffff;
    const t = (seeded.v >>> 0) / 0xffffffff;
    return min + t * (max - min);
  };

  for (const zone of ZONES) {
    const cols = Math.ceil(Math.sqrt(zone.count));
    const spacing = 18;
    for (let i = 0; i < zone.count; i++) {
      const row = Math.floor(i / cols);
      const col = i % cols;
      const ox = rng(-3, 3);
      const oz = rng(-3, 3);
      const x = zone.cx + (col - cols / 2) * spacing + ox;
      const z = zone.cz + (row - cols / 2) * spacing + oz;
      if (Math.abs(x) < 14 || Math.abs(z) < 14) continue;
      const w = rng(5, 18);
      const d = rng(5, 18);
      const h = rng(8, 65);
      buildings.push({
        id: `b${idx++}`,
        pos: [x, h / 2, z],
        size: [w, h, d],
        colorIdx: Math.floor(rng(0, 4)),
        glowIdx: Math.floor(rng(0, 6)),
      });
    }
  }
  return buildings;
}

const BUILDING_COLORS = ["#050c1a", "#080e1e", "#040b16", "#060d1c"];
const BUILDING_EMISSIVES = [
  "#001133",
  "#001133",
  "#001133",
  "#001133",
  "#00e5ff",
  "#ff6600",
];
const BUILDING_EMISSIVE_INTENSITIES = [0.015, 0.015, 0.02, 0.015, 0.06, 0.05];

// Lane marking positions along Z axis (main road)
const LANE_Z_MARKS = Array.from({ length: 50 }, (_, i) => ({
  z: (i - 25) * 10,
  key: `lmz-${i * 10}`,
}));

// Lane marking positions along X axis (cross road)
const LANE_X_MARKS = Array.from({ length: 50 }, (_, i) => ({
  x: (i - 25) * 10,
  key: `lmx-${i * 10}`,
}));

// Street lamp positions
const LAMP_POSITIONS: [number, number, number][] = [];
for (let z = -180; z <= 180; z += 20) {
  LAMP_POSITIONS.push([9.5, 0, z]);
  LAMP_POSITIONS.push([-9.5, 0, z]);
}
for (let x = -180; x <= 180; x += 20) {
  LAMP_POSITIONS.push([x, 0, 9.5]);
  LAMP_POSITIONS.push([x, 0, -9.5]);
}

// Sidewalk offset — thin strip along road edges
function Sidewalks() {
  return (
    <group>
      {/* N-S roads */}
      {([-10.5, 10.5] as number[]).map((xOff) => (
        <mesh
          key={`sw-ns-${xOff}`}
          receiveShadow
          rotation={[-Math.PI / 2, 0, 0]}
          position={[xOff, 0.05, 0]}
        >
          <planeGeometry args={[3.5, 400]} />
          <meshStandardMaterial
            color="#0d1020"
            roughness={0.95}
            metalness={0}
          />
        </mesh>
      ))}
      {/* E-W roads */}
      {([-10.5, 10.5] as number[]).map((zOff) => (
        <mesh
          key={`sw-ew-${zOff}`}
          receiveShadow
          rotation={[-Math.PI / 2, 0, Math.PI / 2]}
          position={[0, 0.04, zOff]}
        >
          <planeGeometry args={[3.5, 400]} />
          <meshStandardMaterial
            color="#0d1020"
            roughness={0.95}
            metalness={0}
          />
        </mesh>
      ))}
    </group>
  );
}

function StreetLamps() {
  return (
    <group>
      {LAMP_POSITIONS.map((pos) => {
        const lampKey = `lamp-${pos[0].toFixed(1)}-${pos[2].toFixed(1)}`;
        return (
          <group key={lampKey} position={pos}>
            {/* Pole */}
            <mesh position={[0, 3, 0]}>
              <cylinderGeometry args={[0.08, 0.1, 6, 6]} />
              <meshStandardMaterial
                color="#1a1a2a"
                metalness={0.8}
                roughness={0.3}
              />
            </mesh>
            {/* Arm */}
            <mesh position={[0, 5.8, 0.6]} rotation={[0.25, 0, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 1.4, 5]} />
              <meshStandardMaterial
                color="#1a1a2a"
                metalness={0.8}
                roughness={0.3}
              />
            </mesh>
            {/* Light head */}
            <mesh position={[0, 6, 1.1]}>
              <boxGeometry args={[0.4, 0.18, 0.6]} />
              <meshStandardMaterial
                color="#ffeeaa"
                emissive="#ffeeaa"
                emissiveIntensity={2.5}
              />
            </mesh>
            <pointLight
              position={[0, 5.8, 1.1]}
              color="#ffcc66"
              intensity={0.8}
              distance={22}
              decay={2}
            />
          </group>
        );
      })}
    </group>
  );
}

export function CityEnvironment() {
  const buildings = useMemo(() => generateBuildings(), []);

  return (
    <group>
      {/* Ground base */}
      <mesh
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, 0]}
      >
        <planeGeometry args={[1000, 1000]} />
        <meshStandardMaterial color="#030608" roughness={1} metalness={0} />
      </mesh>

      {/* Main N-S road */}
      <mesh
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, 0]}
      >
        <planeGeometry args={[ROAD_HALF_W * 2, ROAD_LEN]} />
        <meshStandardMaterial
          color="#111318"
          roughness={0.92}
          metalness={0.08}
        />
      </mesh>

      {/* E-W cross road */}
      <mesh
        receiveShadow
        rotation={[-Math.PI / 2, 0, Math.PI / 2]}
        position={[0, 0.02, 0]}
      >
        <planeGeometry args={[ROAD_HALF_W * 2, ROAD_LEN]} />
        <meshStandardMaterial
          color="#111318"
          roughness={0.92}
          metalness={0.08}
        />
      </mesh>

      {/* Intersection fill */}
      <mesh
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.025, 0]}
      >
        <planeGeometry args={[ROAD_HALF_W * 2, ROAD_HALF_W * 2]} />
        <meshStandardMaterial
          color="#131418"
          roughness={0.9}
          metalness={0.08}
        />
      </mesh>

      <Sidewalks />

      {/* Center lane markings — N-S */}
      {LANE_Z_MARKS.map(({ z, key }) => (
        <mesh
          key={key}
          receiveShadow
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.03, z]}
        >
          <planeGeometry args={[0.2, 4.5]} />
          <meshStandardMaterial
            color="#ffdd00"
            emissive="#ffdd00"
            emissiveIntensity={0.25}
          />
        </mesh>
      ))}

      {/* Center lane markings — E-W */}
      {LANE_X_MARKS.map(({ x, key }) => (
        <mesh
          key={key}
          receiveShadow
          rotation={[-Math.PI / 2, 0, Math.PI / 2]}
          position={[x, 0.03, 0]}
        >
          <planeGeometry args={[0.2, 4.5]} />
          <meshStandardMaterial
            color="#ffdd00"
            emissive="#ffdd00"
            emissiveIntensity={0.25}
          />
        </mesh>
      ))}

      {/* Intersection stop lines */}
      {[
        {
          id: "stop-n",
          pos: [0, 0.04, 9.5] as [number, number, number],
          rot: [-Math.PI / 2, 0, 0] as [number, number, number],
        },
        {
          id: "stop-s",
          pos: [0, 0.04, -9.5] as [number, number, number],
          rot: [-Math.PI / 2, 0, 0] as [number, number, number],
        },
        {
          id: "stop-e",
          pos: [9.5, 0.04, 0] as [number, number, number],
          rot: [-Math.PI / 2, 0, Math.PI / 2] as [number, number, number],
        },
        {
          id: "stop-w",
          pos: [-9.5, 0.04, 0] as [number, number, number],
          rot: [-Math.PI / 2, 0, Math.PI / 2] as [number, number, number],
        },
      ].map((line) => (
        <mesh
          key={line.id}
          receiveShadow
          rotation={line.rot}
          position={line.pos}
        >
          <planeGeometry args={[ROAD_HALF_W * 2, 0.35]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={0.08}
          />
        </mesh>
      ))}

      {/* Buildings */}
      {buildings.map((b) => (
        <mesh key={b.id} position={b.pos} castShadow receiveShadow>
          <boxGeometry args={b.size} />
          <meshStandardMaterial
            color={BUILDING_COLORS[b.colorIdx]}
            metalness={0.55}
            roughness={0.45}
            emissive={BUILDING_EMISSIVES[b.glowIdx]}
            emissiveIntensity={BUILDING_EMISSIVE_INTENSITIES[b.glowIdx]}
          />
        </mesh>
      ))}

      {/* Window accent lights on taller buildings */}
      {buildings
        .filter((b) => b.size[1] > 30 && b.glowIdx >= 4)
        .slice(0, 18)
        .map((b) => (
          <pointLight
            key={`bl-${b.id}`}
            position={[b.pos[0], b.pos[1] + b.size[1] * 0.3, b.pos[2]]}
            color={b.glowIdx === 4 ? "#00e5ff" : "#ff6600"}
            intensity={0.3}
            distance={25}
            decay={2}
          />
        ))}

      <StreetLamps />
    </group>
  );
}
