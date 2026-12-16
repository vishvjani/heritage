import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { getGlowTexture } from './textures';

const PETAL_COUNT = 120;
const _dummy = new THREE.Object3D();

/**
 * 3D Marigold & Rose Petal Shower (पुष्प-वर्षा):
 * - Triggers an 8.5s royal flower shower over the Pol Gateway whenever `burstTrigger` increments
 * - Also drifts softly when `continuous` is true (e.g., Gangaur Rose Dusk mood)
 */
export function PushpaVarsha({
  burstTrigger = 0,
  continuous = false,
  origin = [0, 10.5, -10],
  spread = [16, 16]
}) {
  const meshRef = useRef();
  const burstEndRef = useRef(0);
  const { size } = useThree();
  const activeCount = size.width < 760 ? 64 : PETAL_COUNT;

  const petalGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.14, 0.14, 0.08, 0.34);
    shape.quadraticCurveTo(0, 0.42, -0.08, 0.34);
    shape.quadraticCurveTo(-0.14, 0.14, 0, 0);
    const geo = new THREE.ShapeGeometry(shape, 5);
    geo.center();
    return geo;
  }, []);

  const particles = useMemo(() => {
    const palette = [
      new THREE.Color('#ff9d2e'), // Genda (Marigold orange)
      new THREE.Color('#ffd043'), // Kesariya saffron
      new THREE.Color('#e64973'), // Jaipur Rose
      new THREE.Color('#f78ca2'), // Soft Gulab
      new THREE.Color('#fff2d6')  // Jasmine
    ];
    return Array.from({ length: PETAL_COUNT }, (_, i) => ({
      x: (Math.random() - 0.5) * spread[0],
      y: Math.random() * 11,
      z: (Math.random() - 0.5) * spread[1],
      vy: 1.25 + Math.random() * 1.45,
      swayAmp: 0.35 + Math.random() * 0.65,
      swayFreq: 1.2 + Math.random() * 1.8,
      rotSpeedX: (Math.random() - 0.5) * 2.6,
      rotSpeedY: (Math.random() - 0.5) * 2.8,
      phase: Math.random() * Math.PI * 2,
      scale: 0.55 + Math.random() * 0.75,
      color: palette[i % palette.length]
    }));
  }, [spread]);

  useEffect(() => {
    if (!meshRef.current) return;
    particles.forEach((p, i) => {
      meshRef.current.setColorAt(i, p.color);
    });
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  }, [particles]);

  useEffect(() => {
    if (burstTrigger > 0) {
      burstEndRef.current = performance.now() + 9000;
      // Reset petals to top of Pol Gateway canopy for a fresh royal shower
      particles.forEach((p) => {
        p.y = 7.5 + Math.random() * 5.5;
      });
    }
  }, [burstTrigger, particles]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const isBursting = performance.now() < burstEndRef.current;
    const active = continuous || isBursting;
    mesh.visible = active;
    if (!active) return;

    const dt = Math.min(0.05, delta);
    const t = state.clock.elapsedTime;
    const [ox, , oz] = origin;

    for (let i = 0; i < activeCount; i++) {
      const p = particles[i];
      p.y -= p.vy * dt;
      if (p.y < 0.08) {
        if (continuous || performance.now() < burstEndRef.current - 2200) {
          p.y = 9.5 + Math.random() * 3.5;
          p.x = (Math.random() - 0.5) * spread[0];
          p.z = (Math.random() - 0.5) * spread[1];
        } else {
          p.y = -5; // Hide once burst finishes
        }
      }

      const px = ox + p.x + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;
      const pz = oz + p.z + Math.cos(t * (p.swayFreq * 0.8) + p.phase) * (p.swayAmp * 0.8);

      _dummy.position.set(px, p.y, pz);
      _dummy.rotation.set(
        t * p.rotSpeedX + p.phase,
        t * p.rotSpeedY,
        Math.sin(t * 1.5 + p.phase) * 0.7
      );
      _dummy.scale.setScalar(p.y < 0 ? 0.0001 : p.scale);
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[petalGeo, null, PETAL_COUNT]}
      count={activeCount}
      visible={false}
      frustumCulled={false}
      userData={{ _is4DOverlay: true }}
    >
      <meshStandardMaterial
        roughness={0.55}
        emissive="#6e2814"
        emissiveIntensity={0.38}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
}

/**
 * Floating Deepotsav Brass Diyas for Charbagh & Courtyard Illumination (Instanced for 60 FPS).
 */
export function DeepotsavDiyas({ active = false }) {
  const glowTex = useMemo(() => getGlowTexture(), []);
  const groupRef = useRef();
  const bowlRef = useRef();

  const diyas = useMemo(() => {
    const arr = [];
    for (let z = -4; z >= -124; z -= 8) {
      arr.push([-3.4, 0.22, z]);
      arr.push([3.4, 0.22, z]);
    }
    for (let z = -20; z >= -40; z -= 5) {
      arr.push([Math.sin(z) * 1.4, 0.2, z]);
    }
    return arr;
  }, []);

  const bowlGeo = useMemo(() => new THREE.CylinderGeometry(0.14, 0.08, 0.08, 8), []);

  useEffect(() => {
    if (!active || !bowlRef.current) return;
    diyas.forEach((pos, idx) => {
      _dummy.position.set(pos[0], pos[1], pos[2]);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.setScalar(1);
      _dummy.updateMatrix();
      bowlRef.current.setMatrixAt(idx, _dummy.matrix);
    });
    bowlRef.current.instanceMatrix.needsUpdate = true;
  }, [active, diyas]);

  useFrame((state) => {
    if (!groupRef.current || !active) return;
    const t = state.clock.elapsedTime;
    const children = groupRef.current.children;
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      if (child.isSprite) {
        const s = 1.12 + Math.sin(t * 4.0 + i * 0.9) * 0.14;
        child.scale.set(s, s, 1);
      }
    }
  });

  if (!active) return null;

  return (
    <group ref={groupRef} userData={{ _is4DOverlay: true }}>
      <instancedMesh ref={bowlRef} args={[bowlGeo, null, diyas.length]}>
        <meshStandardMaterial color="#d4af5a" metalness={0.85} roughness={0.24} />
      </instancedMesh>
      {diyas.map((pos, idx) => (
        <sprite key={idx} position={[pos[0], pos[1] + 0.22, pos[2]]} scale={[1.15, 1.15, 1]}>
          <spriteMaterial
            map={glowTex}
            color="#ffb347"
            transparent
            opacity={0.92}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      ))}
    </group>
  );
}
