import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { assetUrl } from '../utils/assetUrl';
import {
  getSandstoneTexture,
  getJaliAlphaTexture,
  getFrescoTexture,
  getGlowTexture
} from './textures';

const geoCache = new Map();
const _sipPos = new THREE.Vector3();

function getCuspedArchGeos(width, height, depth, archHeight) {
  const key = `arch_${width}_${height}_${depth}_${archHeight}`;
  if (geoCache.has(key)) return geoCache.get(key);

  const hw = width / 2;
  const innerHW = hw * 0.78;
  const springY = height - archHeight;

  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(-hw, height);
  shape.lineTo(hw, height);
  shape.lineTo(hw, 0);
  shape.lineTo(innerHW, 0);
  shape.lineTo(innerHW, springY);

  const cusps = 7;
  const pts = [];
  for (let i = 0; i <= cusps; i++) {
    const t = i / cusps;
    const angle = t * Math.PI;
    const x = Math.cos(angle) * innerHW;
    const y =
      springY +
      Math.sin(angle) * (archHeight * 0.72) +
      (1 - Math.abs(t - 0.5) * 2) * (archHeight * 0.14);
    pts.push([x, y]);
  }
  for (let i = 0; i < cusps; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const nx = -dy;
    const ny = dx;
    const len = Math.hypot(nx, ny) || 1;
    const bulge = (innerHW * 0.16) / len;
    shape.quadraticCurveTo(mx - nx * bulge, my - ny * bulge, x2, y2);
  }

  shape.lineTo(-innerHW, 0);
  shape.closePath();

  const spandrelGeo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.025,
    bevelSegments: 1
  });
  spandrelGeo.translate(0, 0, -depth / 2);

  const rShape = new THREE.Shape();
  rShape.moveTo(-hw - 0.14, height);
  rShape.lineTo(hw + 0.14, height);
  rShape.lineTo(hw + 0.14, height + 0.18);
  rShape.lineTo(-hw - 0.14, height + 0.18);
  rShape.closePath();
  const rimGeo = new THREE.ExtrudeGeometry(rShape, {
    depth: depth + 0.16,
    bevelEnabled: false
  });
  rimGeo.translate(0, 0, -(depth + 0.16) / 2);

  const res = { spandrelGeo, rimGeo };
  geoCache.set(key, res);
  return res;
}

function getChhatriDomeGeo() {
  if (geoCache.has('chhatri_dome')) return geoCache.get('chhatri_dome');
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const r =
      t < 0.15
        ? 1.15 + Math.sin((t / 0.15) * (Math.PI / 2)) * 0.15
        : Math.cos(((t - 0.15) / 0.85) * (Math.PI / 2)) * 1.3;
    pts.push(new THREE.Vector2(Math.max(0.01, r), t * 1.75));
  }
  const g = new THREE.LatheGeometry(pts, 14);
  geoCache.set('chhatri_dome', g);
  return g;
}

export function CuspedArch({
  width = 4.2,
  height = 5.4,
  depth = 0.65,
  archHeight = 2.4,
  color = '#d38e72',
  trimColor = '#c9a45c',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  fresco = false
}) {
  const sandstone = useMemo(() => getSandstoneTexture(2, 2), []);
  const frescoMap = useMemo(() => (fresco ? getFrescoTexture() : null), [fresco]);
  const { spandrelGeo, rimGeo } = useMemo(
    () => getCuspedArchGeos(width, height, depth, archHeight),
    [width, height, depth, archHeight]
  );

  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={spandrelGeo}>
        <meshStandardMaterial
          color={fresco ? '#ffffff' : color}
          map={fresco ? frescoMap : sandstone}
          roughness={0.78}
        />
      </mesh>
      <mesh geometry={rimGeo}>
        <meshStandardMaterial color={trimColor} metalness={0.55} roughness={0.35} />
      </mesh>
    </group>
  );
}

export function RajputColumn({
  height = 5.4,
  radius = 0.34,
  position = [0, 0, 0],
  color = '#df9f80',
  accent = '#c9a45c'
}) {
  const sandstone = useMemo(() => getSandstoneTexture(1, 2), []);
  const shaftH = height - 1.0;

  return (
    <group position={position}>
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[radius * 3.1, 0.36, radius * 3.1]} />
        <meshStandardMaterial color={color} map={sandstone} roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <cylinderGeometry args={[radius * 1.15, radius * 1.48, 0.28, 10]} />
        <meshStandardMaterial color="#f0dcc0" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.62 + shaftH / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius * 0.88, radius, shaftH, 10]} />
        <meshStandardMaterial color={color} map={sandstone} roughness={0.76} />
      </mesh>
      <mesh position={[0, 0.62 + shaftH + 0.06, 0]}>
        <cylinderGeometry args={[radius * 1.12, radius * 0.92, 0.14, 10]} />
        <meshStandardMaterial color={accent} metalness={0.65} roughness={0.32} />
      </mesh>
      <mesh position={[0, height - 0.14, 0]}>
        <boxGeometry args={[radius * 3.4, 0.28, radius * 3.4]} />
        <meshStandardMaterial color={color} map={sandstone} roughness={0.78} />
      </mesh>
    </group>
  );
}

export function Chhatri({
  position = [0, 0, 0],
  scale = 1,
  color = '#dc9b7c',
  domeColor = '#f2e0c4'
}) {
  const domeGeo = useMemo(() => getChhatriDomeGeo(), []);
  const cols = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      arr.push([Math.cos(a) * 1.05, 0.2, Math.sin(a) * 1.05]);
    }
    return arr;
  }, []);

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[1.35, 1.45, 0.24, 8]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      {cols.map((p, idx) => (
        <mesh key={idx} position={[p[0], 1.2, p[2]]}>
          <cylinderGeometry args={[0.09, 0.11, 2.0, 8]} />
          <meshStandardMaterial color={color} roughness={0.75} />
        </mesh>
      ))}
      <mesh position={[0, 2.25, 0]}>
        <cylinderGeometry args={[1.22, 1.68, 0.28, 8]} />
        <meshStandardMaterial color={color} roughness={0.78} />
      </mesh>
      <mesh geometry={domeGeo} position={[0, 2.38, 0]}>
        <meshStandardMaterial color={domeColor} roughness={0.52} />
      </mesh>
      <mesh position={[0, 4.35, 0]}>
        <coneGeometry args={[0.1, 0.55, 8]} />
        <meshStandardMaterial color="#d8b05e" metalness={0.85} roughness={0.22} />
      </mesh>
    </group>
  );
}

export function Jharokha({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  glowIntensity = 0.85,
  glassColor = '#ff9b3d'
}) {
  const jaliAlpha = useMemo(() => getJaliAlphaTexture(2, 2), []);
  const sandstone = useMemo(() => getSandstoneTexture(1, 1), []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, -1.15, 0.35]}>
        <boxGeometry args={[2.1, 0.26, 0.95]} />
        <meshStandardMaterial color="#d48c6f" map={sandstone} roughness={0.8} />
      </mesh>
      {[-0.75, 0, 0.75].map((bx, i) => (
        <mesh key={i} position={[bx, -1.4, 0.22]}>
          <boxGeometry args={[0.18, 0.35, 0.65]} />
          <meshStandardMaterial color="#f0d9bc" roughness={0.75} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.04]}>
        <planeGeometry args={[1.65, 2.1]} />
        <meshStandardMaterial
          color="#241008"
          emissive={glassColor}
          emissiveIntensity={glowIntensity}
          roughness={0.5}
        />
      </mesh>
      <mesh position={[0, 0, 0.62]}>
        <planeGeometry args={[1.75, 2.1]} />
        <meshStandardMaterial
          color="#e7aa8b"
          alphaMap={jaliAlpha}
          transparent
          alphaTest={0.35}
          side={THREE.DoubleSide}
          roughness={0.78}
        />
      </mesh>
      {[-0.88, 0.88].map((sx, i) => (
        <mesh
          key={i}
          position={[sx, 0, 0.33]}
          rotation={[0, sx < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
        >
          <planeGeometry args={[0.62, 2.1]} />
          <meshStandardMaterial
            color="#d89274"
            alphaMap={jaliAlpha}
            transparent
            alphaTest={0.35}
            side={THREE.DoubleSide}
            roughness={0.8}
          />
        </mesh>
      ))}
      <mesh position={[0, 1.28, 0.38]} rotation={[0.18, 0, 0]}>
        <boxGeometry args={[2.3, 0.24, 1.15]} />
        <meshStandardMaterial color="#e09c7e" map={sandstone} roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.52, 0.38]}>
        <sphereGeometry args={[0.42, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#f2dfc1" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.98, 0.38]}>
        <coneGeometry args={[0.06, 0.28, 6]} />
        <meshStandardMaterial color="#d8b05e" metalness={0.85} roughness={0.25} />
      </mesh>
    </group>
  );
}

/**
 * Scroll-reactive Royal Rajput Sipahi: dynamically detects camera proximity,
 * turns smoothly, bows, raises a Khamma Ghani salute, and triggers greeting state.
 */
export function RajputSipahi({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  robeColor = '#7d1728',
  turbanColor = '#d96b27',
  guardId,
  onGreet
}) {
  const rootRef = useRef();
  const upperBodyRef = useRef();
  const saluteArmRef = useRef();
  const ringMatRef = useRef();
  const proxRef = useRef(0);
  const greetedRef = useRef(false);

  useFrame((state, delta) => {
    if (!rootRef.current) return;
    rootRef.current.getWorldPosition(_sipPos);
    const dist = _sipPos.distanceTo(state.camera.position);
    const targetProx = 1 - THREE.MathUtils.smoothstep(dist, 4.5, 16.5);
    proxRef.current = THREE.MathUtils.lerp(proxRef.current, targetProx, Math.min(1, delta * 5));
    const p = proxRef.current;
    const t = state.clock.elapsedTime;

    if (onGreet && guardId) {
      if (p > 0.35 && !greetedRef.current) {
        greetedRef.current = true;
        onGreet(guardId);
      } else if (p < 0.15 && greetedRef.current) {
        greetedRef.current = false;
      }
    }

    // Subtle turn toward approaching visitor
    const dx = state.camera.position.x - _sipPos.x;
    const dz = state.camera.position.z - _sipPos.z;
    const angleToCam = Math.atan2(dx, dz);
    rootRef.current.rotation.y = THREE.MathUtils.lerp(
      rotation[1],
      angleToCam,
      p * 0.48
    );

    if (upperBodyRef.current) {
      upperBodyRef.current.rotation.x = 0.03 + p * 0.22 + Math.sin(t * 1.4) * 0.025;
    }
    if (saluteArmRef.current) {
      // Arm rises gracefully toward forehead/chest in Khamma Ghani salute
      saluteArmRef.current.rotation.x = -0.35 - p * 0.92 - Math.sin(t * 2.2) * 0.06 * p;
      saluteArmRef.current.rotation.z = -0.25 - p * 0.22;
    }
    if (ringMatRef.current) {
      ringMatRef.current.opacity = 0.18 + p * 0.72;
    }
  });

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={scale}>
      {/* Marble Stand Plinth + Golden Welcome Ring */}
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <cylinderGeometry args={[0.68, 0.78, 0.24, 12]} />
        <meshStandardMaterial color="#efe0c8" roughness={0.5} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.85, 1.05, 24]} />
        <meshBasicMaterial ref={ringMatRef} color="#f5cf7a" transparent opacity={0.2} />
      </mesh>

      {/* Lower Royal Jama Robe */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.5, 1.32, 14]} />
        <meshStandardMaterial color={robeColor} roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.49, 0.51, 0.08, 14]} />
        <meshStandardMaterial color="#d4af5a" metalness={0.78} roughness={0.28} />
      </mesh>

      {/* Gold Kamarbandh Waist Sash */}
      <mesh position={[0, 1.54, 0]}>
        <cylinderGeometry args={[0.32, 0.31, 0.18, 14]} />
        <meshStandardMaterial color="#d4af5a" metalness={0.75} roughness={0.3} />
      </mesh>

      {/* Animated Upper Body, Head, Pagri Turban & Salute Arm */}
      <group ref={upperBodyRef} position={[0, 1.6, 0]}>
        <mesh position={[0, 0.36, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.28, 0.72, 12]} />
          <meshStandardMaterial color={robeColor} roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.62, 0.14]} rotation={[0.45, 0, 0]}>
          <torusGeometry args={[0.2, 0.025, 8, 16]} />
          <meshStandardMaterial color="#e6c46e" metalness={0.85} roughness={0.22} />
        </mesh>

        {/* Left Arm holding Bhala Spear */}
        <group position={[-0.4, 0.56, 0.05]}>
          <mesh position={[0, -0.26, 0.08]} rotation={[0.25, 0, 0.12]}>
            <cylinderGeometry args={[0.08, 0.07, 0.62, 8]} />
            <meshStandardMaterial color={robeColor} roughness={0.7} />
          </mesh>
        </group>

        {/* Right Arm performing Khamma Ghani Salute */}
        <group ref={saluteArmRef} position={[0.38, 0.56, 0.08]}>
          <mesh position={[-0.08, -0.18, 0.18]}>
            <cylinderGeometry args={[0.08, 0.07, 0.58, 8]} />
            <meshStandardMaterial color={robeColor} roughness={0.7} />
          </mesh>
          <mesh position={[-0.14, -0.46, 0.28]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial color="#b97a57" roughness={0.65} />
          </mesh>
        </group>

        {/* Head & Moustache */}
        <mesh position={[0, 0.92, 0]}>
          <sphereGeometry args={[0.22, 12, 12]} />
          <meshStandardMaterial color="#b97a57" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.87, 0.2]} rotation={[0, 0, 0.08]}>
          <boxGeometry args={[0.16, 0.035, 0.04]} />
          <meshStandardMaterial color="#1a1110" roughness={0.9} />
        </mesh>

        {/* Rajasthani Safa / Pagri Turban */}
        <group position={[0, 1.07, -0.02]}>
          <mesh rotation={[0.12, 0, 0.06]}>
            <torusGeometry args={[0.21, 0.095, 10, 18]} />
            <meshStandardMaterial color={turbanColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <sphereGeometry args={[0.21, 12, 8]} />
            <meshStandardMaterial color={turbanColor} roughness={0.62} />
          </mesh>
          <mesh position={[0.04, 0.22, 0.14]} rotation={[-0.25, 0, 0]}>
            <coneGeometry args={[0.045, 0.24, 6]} />
            <meshStandardMaterial color="#f0cf7b" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      </group>

      {/* Ceremonial Golden Spear */}
      <group position={[-0.52, 0.24, 0.15]}>
        <mesh position={[0, 1.55, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 3.1, 8]} />
          <meshStandardMaterial color="#c9a45c" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, 3.22, 0]}>
          <coneGeometry args={[0.08, 0.34, 4]} />
          <meshStandardMaterial color="#f5df9c" metalness={0.9} roughness={0.18} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Fortified Battlement Wall with Kangura Merlons (for Amber Fort Ramparts).
 */
export function RampartWall({ position = [0, 0, 0], rotation = [0, 0, 0], length = 20, height = 4.2, color = '#d6a470' }) {
  const sandstone = useMemo(() => getSandstoneTexture(4, 1), []);
  const merlons = useMemo(() => {
    const arr = [];
    for (let x = -length / 2 + 1.2; x <= length / 2 - 1.2; x += 2.2) {
      arr.push(x);
    }
    return arr;
  }, [length]);

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, height / 2, 0]} receiveShadow>
        <boxGeometry args={[length, height, 1.1]} />
        <meshStandardMaterial map={sandstone} color={color} roughness={0.86} />
      </mesh>
      {merlons.map((x, i) => (
        <mesh key={i} position={[x, height + 0.5, 0]}>
          <cylinderGeometry args={[0.55, 0.72, 1.0, 6]} />
          <meshStandardMaterial map={sandstone} color={color} roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Chameli Bagh Sandstone Garden Planter with Cypress / Frangipani Foliage (for Jal Mahal Terrace).
 */
export function GardenPlanter({ position = [0, 0, 0], scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.32, 0]}>
        <boxGeometry args={[1.6, 0.64, 1.6]} />
        <meshStandardMaterial color="#d8906e" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.68, 0]}>
        <boxGeometry args={[1.76, 0.12, 1.76]} />
        <meshStandardMaterial color="#f2dfc1" roughness={0.65} />
      </mesh>
      <mesh position={[0, 1.7, 0]}>
        <coneGeometry args={[0.52, 2.1, 8]} />
        <meshStandardMaterial color="#254d32" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.55, 0]}>
        <sphereGeometry args={[0.26, 8, 8]} />
        <meshStandardMaterial color="#346642" roughness={0.82} />
      </mesh>
    </group>
  );
}

/**
 * Shimmering Mirror Mosaic Pier for Sheesh Mahal.
 */
export function MirrorPier({ position = [0, 0, 0], height = 6.6 }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[1.1, height, 1.1]} />
        <meshStandardMaterial color="#e5d4b6" metalness={0.75} roughness={0.2} />
      </mesh>
      {[1.6, 2.8, 4.0, 5.2].map((y, i) => (
        <mesh key={i} position={[0, y, 0]}>
          <boxGeometry args={[1.22, 0.34, 1.22]} />
          <meshStandardMaterial color="#fff7e2" metalness={0.95} roughness={0.08} emissive="#ffcf82" emissiveIntensity={0.22} />
        </mesh>
      ))}
    </group>
  );
}

export function PalaceWater({
  position = [0, 0.16, 0],
  size = [6, 26],
  deepColor = '#1c1824',
  shimmerColor = '#e09a5c'
}) {
  const matRef = useRef();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(deepColor) },
      uShimmer: { value: new THREE.Color(shimmerColor) }
    }),
    [deepColor, shimmerColor]
  );

  useFrame((state) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={position}>
      <planeGeometry args={size} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform float uTime;
          uniform vec3 uDeep;
          uniform vec3 uShimmer;
          varying vec2 vUv;
          void main() {
            float w1 = sin(vUv.y * 46.0 + uTime * 1.4 + sin(vUv.x * 16.0 + uTime) * 1.2);
            float w2 = cos(vUv.x * 38.0 - uTime * 1.1 + vUv.y * 22.0);
            float ripple = smoothstep(0.35, 0.98, (w1 + w2) * 0.5);
            float centerGlow = exp(-pow((vUv.x - 0.5) * 2.6, 2.0));
            vec3 col = mix(uDeep, uShimmer, ripple * (0.28 + 0.45 * centerGlow));
            gl_FragColor = vec4(col, 0.94);
          }
        `}
      />
    </mesh>
  );
}

export function PalaceChandelier({ position = [0, 0, 0], scale = 1, lightIntensity = 18 }) {
  const bulbs = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      arr.push([Math.cos(a) * 1.15, -0.2, Math.sin(a) * 1.15]);
    }
    return arr;
  }, []);

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.35, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 2.7, 6]} />
        <meshStandardMaterial color="#c9a45c" metalness={0.88} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.15, 0.06, 8, 22]} />
        <meshStandardMaterial color="#c9a45c" metalness={0.88} roughness={0.24} />
      </mesh>
      <mesh position={[0, -0.84, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.62, 0.045, 6, 18]} />
        <meshStandardMaterial color="#c9a45c" metalness={0.88} roughness={0.24} />
      </mesh>
      <mesh position={[0, -1.2, 0]}>
        <octahedronGeometry args={[0.26, 0]} />
        <meshStandardMaterial color="#fff4dd" emissive="#ffca7a" emissiveIntensity={0.85} />
      </mesh>
      {bulbs.map((b, i) => (
        <mesh key={i} position={b}>
          <sphereGeometry args={[0.09, 6, 6]} />
          <meshStandardMaterial color="#fff8e8" emissive="#ffbe6b" emissiveIntensity={1.9} />
        </mesh>
      ))}
      <pointLight
        position={[0, -0.5, 0]}
        color="#ffba6b"
        intensity={lightIntensity}
        distance={26}
        decay={1.8}
      />
    </group>
  );
}

export function BrassDiyaSconce({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  const glowTex = useMemo(() => getGlowTexture(), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.22, 0.1, 0.12, 8]} />
        <meshStandardMaterial color="#c9a45c" metalness={0.85} roughness={0.28} />
      </mesh>
      <sprite position={[0, 0.12, 0]} scale={[1.05, 1.05, 1]}>
        <spriteMaterial
          map={glowTex}
          color="#ffb154"
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
    </group>
  );
}

export function RoyalUrn({ position = [0, 0, 0], scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.38, 0.48, 0.5, 12]} />
        <meshStandardMaterial color="#e6dfd3" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <sphereGeometry args={[0.52, 14, 12]} />
        <meshStandardMaterial color="#d8dde2" metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[0, 1.42, 0]}>
        <cylinderGeometry args={[0.24, 0.16, 0.26, 12]} />
        <meshStandardMaterial color="#d8dde2" metalness={0.92} roughness={0.18} />
      </mesh>
    </group>
  );
}

export function ArchPhotoPortal({
  imageUrl,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  width = 3.8,
  height = 4.8
}) {
  const tex = useTexture(assetUrl(imageUrl));
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
  }, [tex]);

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0, -0.08]}>
        <boxGeometry args={[width + 0.32, height + 0.32, 0.16]} />
        <meshStandardMaterial color="#c9a45c" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[width + 0.1, height + 0.1, 0.08]} />
        <meshStandardMaterial color="#1a0b10" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.04]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
}

/**
 * Dimensional Step-Into-Photo Portal: shows the crisp HD photo framed ahead along the path,
 * then zooms & dissolves radially with a molten-gold shimmer as the visitor scrolls THROUGH it
 * into the 3D Heritage Explanation Diorama behind it.
 */
export function PhotoPortalGate({
  imageUrl,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  width = 7.4,
  height = 4.6,
  progressRef,
  openStart = 0.62,
  openEnd = 0.80
}) {
  const tex = useTexture(assetUrl(imageUrl));
  const matRef = useRef();
  const meshRef = useRef();

  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
  }, [tex]);

  const uniforms = useMemo(
    () => ({
      uMap: { value: tex },
      uProgress: { value: 0 },
      uTime: { value: 0 }
    }),
    [tex]
  );

  useFrame((state) => {
    if (!matRef.current || !meshRef.current) return;
    const p = progressRef?.current ?? 0;
    const prog = THREE.MathUtils.smoothstep(p, openStart, openEnd);
    matRef.current.uniforms.uProgress.value = prog;
    matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    meshRef.current.visible = prog < 0.995;
  });

  const frameT = 0.22;

  return (
    <group position={position} rotation={rotation}>
      {/* Open-center Gilded Perimeter Frame (no solid backing so camera flies cleanly through!) */}
      <mesh position={[0, height / 2 + frameT / 2, 0]}>
        <boxGeometry args={[width + frameT * 2, frameT, 0.28]} />
        <meshStandardMaterial color="#d4af5a" metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh position={[0, -height / 2 - frameT / 2, 0]}>
        <boxGeometry args={[width + frameT * 2, frameT, 0.28]} />
        <meshStandardMaterial color="#d4af5a" metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh position={[-width / 2 - frameT / 2, 0, 0]}>
        <boxGeometry args={[frameT, height, 0.28]} />
        <meshStandardMaterial color="#d4af5a" metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh position={[width / 2 + frameT / 2, 0, 0]}>
        <boxGeometry args={[frameT, height, 0.28]} />
        <meshStandardMaterial color="#d4af5a" metalness={0.78} roughness={0.28} />
      </mesh>

      {/* Dissolving Photo Portal Plane */}
      <mesh ref={meshRef} position={[0, 0, 0.02]}>
        <planeGeometry args={[width, height, 16, 16]} />
        <shaderMaterial
          ref={matRef}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          vertexShader={`
            uniform float uProgress;
            varying vec2 vUv;
            void main() {
              vUv = uv;
              vec3 pos = position;
              float dist = length(uv - 0.5);
              pos.z += uProgress * (0.45 - dist * 0.55);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
            }
          `}
          fragmentShader={`
            uniform sampler2D uMap;
            uniform float uProgress;
            uniform float uTime;
            varying vec2 vUv;

            void main() {
              vec2 centered = vUv - 0.5;
              // Gentle zoom warp as visitor enters the photograph
              vec2 zoomedUv = 0.5 + centered * (1.0 - uProgress * 0.16);
              vec4 tex = texture2D(uMap, clamp(zoomedUv, 0.0, 1.0));

              float wave = sin(vUv.x * 18.0 + uTime * 2.2) * cos(vUv.y * 18.0 - uTime * 1.8) * 0.035;
              float radial = length(centered * vec2(1.0, 0.85)) * 1.45 + wave;

              float threshold = uProgress * 1.25;
              float edgeWidth = 0.14;
              float alpha = smoothstep(threshold - edgeWidth, threshold, radial);
              float goldRim = smoothstep(threshold - edgeWidth * 1.2, threshold - edgeWidth * 0.3, radial) * (1.0 - alpha);

              vec3 goldCol = vec3(1.0, 0.78, 0.36);
              vec3 finalCol = mix(tex.rgb, goldCol * 1.35, clamp(goldRim * 1.5, 0.0, 1.0));

              if (uProgress >= 0.99 || alpha < 0.01) discard;
              gl_FragColor = vec4(finalCol, alpha);
            }
          `}
        />
      </mesh>
    </group>
  );
}
