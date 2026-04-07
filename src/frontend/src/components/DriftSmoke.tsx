import { useGameStore } from "@/store/gameStore";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

interface SmokeParticle {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  life: number;
  maxLife: number;
  scale: number;
}

const MAX_PARTICLES = 80;
const EMIT_RATE = 18; // particles per second while drifting

function createParticle(origin: THREE.Vector3): SmokeParticle {
  const spread = 0.6;
  return {
    position: origin
      .clone()
      .add(
        new THREE.Vector3(
          (Math.random() - 0.5) * spread,
          0.05,
          (Math.random() - 0.5) * spread,
        ),
      ),
    velocity: new THREE.Vector3(
      (Math.random() - 0.5) * 1.2,
      0.4 + Math.random() * 0.6,
      (Math.random() - 0.5) * 1.2,
    ),
    life: 0,
    maxLife: 0.6 + Math.random() * 0.8,
    scale: 0.15 + Math.random() * 0.25,
  };
}

interface DriftSmokeProps {
  carGroupRef: React.RefObject<THREE.Group | null>;
}

export function DriftSmoke({ carGroupRef }: DriftSmokeProps) {
  const particles = useRef<SmokeParticle[]>([]);
  const emitAccRef = useRef(0);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const isDrifting = useGameStore((s) => s.playerCar.isDrifting);
  const gamePhase = useGameStore((s) => s.gamePhase);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const car = carGroupRef.current;

    if (!car || gamePhase !== "playing") return;

    // Rear wheel positions in world space
    const rearLeft = new THREE.Vector3(-0.95, -0.1, -1.5).applyMatrix4(
      car.matrixWorld,
    );
    const rearRight = new THREE.Vector3(0.95, -0.1, -1.5).applyMatrix4(
      car.matrixWorld,
    );
    rearLeft.y = 0.05;
    rearRight.y = 0.05;

    // Emit particles while drifting
    if (isDrifting) {
      emitAccRef.current += EMIT_RATE * dt;
      while (
        emitAccRef.current >= 1 &&
        particles.current.length < MAX_PARTICLES
      ) {
        particles.current.push(
          createParticle(Math.random() > 0.5 ? rearLeft : rearRight),
        );
        emitAccRef.current -= 1;
      }
    } else {
      emitAccRef.current = 0;
    }

    // Update particles
    for (let i = particles.current.length - 1; i >= 0; i--) {
      const p = particles.current[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        particles.current.splice(i, 1);
        continue;
      }
      p.position.addScaledVector(p.velocity, dt);
      p.velocity.y *= 0.96;
      p.velocity.x *= 0.92;
      p.velocity.z *= 0.92;
    }

    // Update instanced mesh
    const mesh = meshRef.current;
    if (!mesh) return;

    const count = Math.min(particles.current.length, MAX_PARTICLES);
    for (let i = 0; i < count; i++) {
      const p = particles.current[i];
      const t = p.life / p.maxLife;
      const s = p.scale * (1 + t * 3);
      dummy.position.copy(p.position);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      // Fade opacity via color alpha stored in instance color
      const alpha = (1 - t) * 0.55;
      mesh.setColorAt(i, new THREE.Color(alpha, alpha, alpha));
    }
    // Clear unused slots
    for (let i = count; i < MAX_PARTICLES; i++) {
      dummy.position.set(0, -999, 0);
      dummy.scale.setScalar(0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.count = MAX_PARTICLES;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, MAX_PARTICLES]}
      renderOrder={10}
    >
      <sphereGeometry args={[0.5, 6, 6]} />
      <meshStandardMaterial
        transparent
        opacity={0.45}
        color="#cccccc"
        depthWrite={false}
        roughness={1}
        metalness={0}
      />
    </instancedMesh>
  );
}
