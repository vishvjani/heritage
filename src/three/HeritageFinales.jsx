import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Chhatri } from './RajputKit';
import { SamratYantraMonument, computeJantarSolar } from './JantarYantras';
import { getGlowTexture, getMarbleFloorTexture, getSandstoneTexture } from './textures';

const _fPos = new THREE.Vector3();
const eraEdgeCache = new WeakMap();

function getEraEdgeGeo(geo) {
  if (eraEdgeCache.has(geo)) return eraEdgeCache.get(geo);
  const eg = new THREE.EdgesGeometry(geo, 22);
  eraEdgeCache.set(geo, eg);
  return eg;
}

function EraMorphShell({ eraMode = 'royal', children }) {
  const groupRef = useRef();
  const holoPointsRef = useRef();

  const edgeMat = useMemo(
    () => new THREE.LineBasicMaterial({ color: '#f2cf83', transparent: true, opacity: 0.88 }),
    []
  );

  useEffect(() => {
    const root = groupRef.current;
    if (!root) return;
    const bpGlass = new THREE.Color('#192d3e');
    const twinDark = new THREE.Color('#101722');
    const twinGlow = new THREE.Color('#36d8c4');

    const addedEdges = [];
    const pts = [];
    const cols = [];
    const cLow = new THREE.Color('#3a86ff');
    const cHigh = new THREE.Color('#f4c56a');
    const cTmp = new THREE.Color();

    root.updateMatrixWorld(true);

    root.traverse((obj) => {
      if (!obj.isMesh || obj.userData._isEraOverlay || !obj.material || !obj.material.isMeshStandardMaterial) return;
      const mat = obj.material;
      if (!mat.userData._origEra) {
        mat.userData._origEra = {
          color: mat.color.clone(),
          emissive: mat.emissive.clone(),
          emissiveIntensity: mat.emissiveIntensity,
          transparent: mat.transparent,
          opacity: mat.opacity,
          depthWrite: mat.depthWrite
        };
      }
      const orig = mat.userData._origEra;
      if (eraMode === 'royal') {
        mat.color.copy(orig.color);
        mat.emissive.copy(orig.emissive);
        mat.emissiveIntensity = orig.emissiveIntensity;
        mat.transparent = orig.transparent;
        mat.opacity = orig.opacity;
        mat.depthWrite = orig.depthWrite;
      } else if (eraMode === 'blueprint') {
        mat.color.copy(bpGlass);
        mat.emissive.set('#225c75');
        mat.emissiveIntensity = 0.25;
        mat.transparent = true;
        mat.opacity = 0.22;
        mat.depthWrite = false;
        if (!obj.userData._eraEdge) {
          const eg = new THREE.LineSegments(getEraEdgeGeo(obj.geometry), edgeMat);
          eg.userData._isEraOverlay = true;
          obj.add(eg);
          obj.userData._eraEdge = eg;
        }
        obj.userData._eraEdge.visible = true;
        addedEdges.push(obj.userData._eraEdge);
      } else if (eraMode === 'twin2032') {
        mat.color.copy(twinDark);
        mat.emissive.copy(twinGlow);
        mat.emissiveIntensity = 0.14;
        mat.transparent = orig.transparent;
        mat.opacity = orig.opacity;
        mat.depthWrite = orig.depthWrite;

        const posAttr = obj.geometry.attributes?.position;
        if (posAttr && posAttr.count > 0) {
          const stride = Math.max(1, Math.floor(posAttr.count / 90));
          for (let i = 0; i < posAttr.count; i += stride) {
            _fPos.fromBufferAttribute(posAttr, i);
            obj.localToWorld(_fPos);
            root.worldToLocal(_fPos);
            pts.push(_fPos.x, _fPos.y, _fPos.z);
            const h = THREE.MathUtils.clamp(_fPos.y / 6.5, 0, 1);
            cTmp.copy(cLow).lerp(cHigh, h);
            cols.push(cTmp.r, cTmp.g, cTmp.b);
          }
        }
      }
    });

    if (holoPointsRef.current) {
      if (eraMode === 'twin2032' && pts.length > 0) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
        holoPointsRef.current.geometry.dispose();
        holoPointsRef.current.geometry = g;
        holoPointsRef.current.visible = true;
      } else {
        holoPointsRef.current.visible = false;
      }
    }

    return () => {
      addedEdges.forEach((e) => {
        e.visible = false;
      });
    };
  }, [eraMode, edgeMat]);

  return (
    <group ref={groupRef}>
      {children}
      <points ref={holoPointsRef} visible={false} userData={{ _isEraOverlay: true }}>
        <bufferGeometry />
        <pointsMaterial size={0.11} vertexColors transparent opacity={0.92} sizeAttenuation depthWrite={false} />
      </points>
    </group>
  );
}

function FinaleCallouts({ progressRef, items }) {
  const [visible, setVisible] = useState(false);

  useFrame(() => {
    const show = progressRef.current > 0.78;
    if (show !== visible) setVisible(show);
  });

  if (!visible) return null;

  return items.map((item, idx) => (
    <Html key={idx} position={item.pos} center distanceFactor={16} zIndexRange={[8, 0]}>
      <div className="finale-callout">
        <span className="finale-callout-num">0{idx + 1}</span>
        <span>{item.label}</span>
      </div>
    </Html>
  ));
}

/* ============================================================================
   1. HAWA MAHAL FINALE — 5-Tier Pyramidal Crown & Venturi Airflow Ribbons
   ============================================================================ */
export function HawaVenturiFinale({ progressRef, eraMode = 'royal', position = [0, 4.0, -78] }) {
  const sandstone = useMemo(() => getSandstoneTexture(3, 1), []);
  const tierRefs = useRef([]);
  const ringRef = useRef();
  const windMatRefs = useRef([]);

  const windTubes = useMemo(() => {
    const curves = [-2.2, -0.8, 0.8, 2.2].map((xOffset, idx) => {
      const yBase = 1.6 + (idx % 2) * 1.4;
      const c = new THREE.CatmullRomCurve3([
        new THREE.Vector3(xOffset, yBase, 5.2),
        new THREE.Vector3(xOffset * 0.72, yBase + 0.5, 1.8),
        new THREE.Vector3(xOffset * 0.45, yBase + 1.1, -1.2),
        new THREE.Vector3(xOffset * 0.7, yBase + 1.7, -4.8)
      ]);
      return new THREE.TubeGeometry(c, 24, 0.045, 6, false);
    });
    return curves;
  }, []);

  useFrame((state) => {
    const p = progressRef.current;
    const t = state.clock.elapsedTime;
    const reveal = THREE.MathUtils.smoothstep(p, 0.74, 0.97);

    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.16;
    }

    tierRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      const tierStart = idx * 0.16;
      const active = THREE.MathUtils.clamp((reveal - tierStart) / 0.25, 0, 1);
      mat.emissiveIntensity = 0.08 + active * 0.75;
    });

    windMatRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      mat.uniforms.uTime.value = t + idx * 0.7;
      mat.uniforms.uAlpha.value = 0.25 + reveal * 0.7;
    });
  });

  const tiers = [
    { w: 7.4, h: 1.3, y: 1.0, bays: 5 },
    { w: 6.1, h: 1.25, y: 2.3, bays: 5 },
    { w: 4.8, h: 1.2, y: 3.55, bays: 3 },
    { w: 3.5, h: 1.15, y: 4.7, bays: 3 },
    { w: 2.2, h: 1.1, y: 5.8, bays: 1 }
  ];

  return (
    <group position={position}>
      <EraMorphShell eraMode={eraMode}>
      {/* Observatory Astrolabe Marble Base */}
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[6.4, 6.8, 0.36, 32]} />
        <meshStandardMaterial color="#2a1622" roughness={0.45} metalness={0.25} />
      </mesh>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.38, 0]}>
        <ringGeometry args={[5.5, 5.85, 48]} />
        <meshBasicMaterial color="#e0b868" side={THREE.DoubleSide} />
      </mesh>

      {/* 5 Stepped Pyramidal Mandirs */}
      {tiers.map((tier, idx) => (
        <group key={idx} position={[0, tier.y, 0]}>
          <mesh>
            <boxGeometry args={[tier.w, tier.h, 1.5 - idx * 0.15]} />
            <meshStandardMaterial
              ref={(el) => (tierRefs.current[idx] = el)}
              map={sandstone}
              color="#d68267"
              emissive="#ff9f5a"
              emissiveIntensity={0.12}
              roughness={0.68}
            />
          </mesh>
          {/* Semi-Octagonal Projecting Jharokha Bays */}
          {Array.from({ length: tier.bays }).map((_, b) => {
            const bx = tier.bays === 1 ? 0 : ((b / (tier.bays - 1)) - 0.5) * (tier.w * 0.72);
            return (
              <group key={b} position={[bx, 0, (1.5 - idx * 0.15) * 0.55]}>
                <mesh>
                  <cylinderGeometry args={[0.32, 0.28, tier.h * 0.85, 6]} />
                  <meshStandardMaterial color="#f2dfc1" roughness={0.55} />
                </mesh>
                <mesh position={[0, tier.h * 0.52, 0]}>
                  <sphereGeometry args={[0.34, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
                  <meshStandardMaterial color="#d9a45c" metalness={0.6} roughness={0.3} />
                </mesh>
              </group>
            );
          })}
        </group>
      ))}

      {/* Animated Venturi Airflow Streamlines */}
      {windTubes.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <shaderMaterial
            ref={(el) => (windMatRefs.current[idx] = el)}
            transparent
            depthWrite={false}
            uniforms={{
              uTime: { value: 0 },
              uAlpha: { value: 0.6 }
            }}
            vertexShader={`
              varying vec2 vUv;
              void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              }
            `}
            fragmentShader={`
              uniform float uTime;
              uniform float uAlpha;
              varying vec2 vUv;
              void main() {
                float pulse = smoothstep(0.25, 0.95, sin(vUv.x * 18.0 - uTime * 3.6) * 0.5 + 0.5);
                vec3 warm = vec3(0.98, 0.68, 0.34);
                vec3 cool = vec3(0.32, 0.88, 0.78);
                vec3 col = mix(warm, cool, vUv.x);
                gl_FragColor = vec4(col, pulse * uAlpha);
              }
            `}
          />
        </mesh>
      ))}

      </EraMorphShell>
      <FinaleCallouts
        progressRef={progressRef}
        items={[
          { pos: [-2.8, 6.2, 0], label: 'Sharad & Vichitra Crown' },
          { pos: [3.2, 3.6, 1.2], label: '953 Jharokha Lattices' },
          { pos: [0, 1.4, 3.6], label: 'Venturi Airflow Cooling (-8 °C)' }
        ]}
      />
    </group>
  );
}

/* ============================================================================
   2. AMBER FORT FINALE — Rotating Mirror Constellation & Hilltop Citadel Relief
   ============================================================================ */
export function AmberMirrorFinale({ progressRef, eraMode = 'royal', position = [0, 1.4, -76] }) {
  const outerRingRef = useRef();
  const midRingRef = useRef();
  const flameRef = useRef();
  const glowTex = useMemo(() => getGlowTexture(), []);

  const mirrorSpots = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      arr.push([Math.cos(a) * 4.4, Math.sin(a) * 4.4, 0]);
    }
    return arr;
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = progressRef.current;
    const reveal = THREE.MathUtils.smoothstep(p, 0.74, 0.97);

    if (outerRingRef.current) {
      outerRingRef.current.rotation.y = t * 0.24;
      outerRingRef.current.rotation.z = Math.sin(t * 0.3) * 0.12;
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.y = -t * 0.32;
      midRingRef.current.rotation.x = 0.35 + Math.cos(t * 0.35) * 0.1;
    }
    if (flameRef.current) {
      const s = 1.2 + reveal * 2.2 + Math.sin(t * 5) * 0.12;
      flameRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group position={position}>
      <EraMorphShell eraMode={eraMode}>
      {/* Maota Lake Moat & Aravalli Terraced Citadel Base */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[6.4, 6.8, 0.24, 32]} />
        <meshStandardMaterial color="#182a2c" roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[3.8, 5.2, 0.8, 8]} />
        <meshStandardMaterial color="#c9935c" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <cylinderGeometry args={[2.5, 3.3, 0.6, 8]} />
        <meshStandardMaterial color="#dcb07a" roughness={0.75} />
      </mesh>

      {/* Central Brass Diya & Rising Starlight Flame */}
      <mesh position={[0, 1.65, 0]}>
        <cylinderGeometry args={[0.55, 0.3, 0.36, 12]} />
        <meshStandardMaterial color="#d4af5a" metalness={0.85} roughness={0.22} />
      </mesh>
      <sprite ref={flameRef} position={[0, 2.35, 0]} scale={[2.2, 2.2, 1]}>
        <spriteMaterial
          map={glowTex}
          color="#ffd17a"
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      {/* Rotating Mirror-Vault Constellation Rings */}
      <group ref={outerRingRef} position={[0, 3.6, 0]}>
        <mesh>
          <torusGeometry args={[4.4, 0.08, 8, 40]} />
          <meshStandardMaterial color="#d8b464" metalness={0.9} roughness={0.2} />
        </mesh>
        {mirrorSpots.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <octahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial
              color="#fff6e0"
              metalness={0.96}
              roughness={0.06}
              emissive="#ffcf78"
              emissiveIntensity={0.45}
            />
          </mesh>
        ))}
      </group>

      <group ref={midRingRef} position={[0, 3.6, 0]}>
        <mesh>
          <torusGeometry args={[3.1, 0.06, 8, 32]} />
          <meshStandardMaterial color="#f5e3bc" metalness={0.92} roughness={0.14} />
        </mesh>
      </group>

      </EraMorphShell>
      <FinaleCallouts
        progressRef={progressRef}
        items={[
          { pos: [0, 6.4, 0], label: 'Convex Mirror Constellation' },
          { pos: [2.6, 2.6, 0.6], label: 'Single Diya Light Refraction' },
          { pos: [-3.8, 1.0, 1.4], label: '1592 Aravalli Citadel Base' }
        ]}
      />
    </group>
  );
}

/* ============================================================================
   3. CITY PALACE FINALE — Nine-Square Vastu Mandala & 7-Storey Chandra Mahal
   ============================================================================ */
export function CityVastuFinale({ progressRef, eraMode = 'royal', position = [0, 0, -78] }) {
  const marble = useMemo(() => getMarbleFloorTexture(3, 3), []);
  const tierRefs = useRef([]);
  const gridRefs = useRef([]);

  const squares = useMemo(() => {
    const arr = [];
    for (let gx = -1; gx <= 1; gx++) {
      for (let gz = -1; gz <= 1; gz++) {
        arr.push([gx * 3.4, gz * 3.4, gx === 0 && gz === 0]);
      }
    }
    return arr;
  }, []);

  useFrame((state) => {
    const p = progressRef.current;
    const reveal = THREE.MathUtils.smoothstep(p, 0.74, 0.97);
    const t = state.clock.elapsedTime;

    gridRefs.current.forEach((mat, i) => {
      if (!mat) return;
      const wave = 0.25 + 0.55 * reveal + Math.sin(t * 1.8 + i * 0.5) * 0.08;
      mat.emissiveIntensity = wave;
    });

    tierRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const start = idx * 0.1;
      const k = THREE.MathUtils.clamp((reveal - start) / 0.3, 0, 1);
      const baseY = 0.35 + idx * 0.76;
      grp.position.y = THREE.MathUtils.lerp(0.1, baseY, k);
      grp.scale.setScalar(0.25 + k * 0.75);
    });
  });

  return (
    <group position={position}>
      <EraMorphShell eraMode={eraMode}>
      {/* Nine-Square Vastu Purusha Mandala Platform */}
      {squares.map(([x, z, isCenter], idx) => (
        <group key={idx} position={[x, 0.16, z]}>
          <mesh>
            <boxGeometry args={[3.15, 0.24, 3.15]} />
            <meshStandardMaterial
              map={marble}
              color={isCenter ? '#f5e4c2' : '#c9886e'}
              roughness={0.38}
            />
          </mesh>
          <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.25, 1.4, 4]} />
            <meshStandardMaterial
              ref={(el) => (gridRefs.current[idx] = el)}
              color="#d8b05e"
              emissive="#ffbd59"
              emissiveIntensity={0.4}
            />
          </mesh>
        </group>
      ))}

      {/* 7-Storey Ascending Chandra Mahal Tower in the Central Brahma-Sthana */}
      {Array.from({ length: 7 }).map((_, idx) => {
        const w = 2.7 - idx * 0.26;
        return (
          <group key={idx} ref={(el) => (tierRefs.current[idx] = el)} position={[0, 0.35 + idx * 0.76, 0]}>
            <mesh>
              <boxGeometry args={[w, 0.68, w]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#f0dec0' : '#d68f70'}
                roughness={0.55}
              />
            </mesh>
            <mesh position={[0, 0.37, 0]}>
              <boxGeometry args={[w + 0.18, 0.08, w + 0.18]} />
              <meshStandardMaterial color="#c9a45c" metalness={0.7} roughness={0.3} />
            </mesh>
          </group>
        );
      })}

      <Chhatri position={[0, 5.7, 0]} scale={0.52} color="#e2b47c" />
      </EraMorphShell>

      <FinaleCallouts
        progressRef={progressRef}
        items={[
          { pos: [0, 6.5, 0], label: '7-Storey Chandra Mahal Tower' },
          { pos: [-4.2, 0.7, 3.2], label: '9-Square Vastu Grid (1727)' },
          { pos: [3.2, 1.2, 0], label: 'Brahma-Sthana Cosmic Center' }
        ]}
      />
    </group>
  );
}

/* ============================================================================
   4. JAL MAHAL FINALE — 5-Storey Hydro-Thermal Cutaway (4 Levels Submerged!)
   ============================================================================ */
export function JalCutawayFinale({ progressRef, eraMode = 'royal', position = [0, 2.2, -44] }) {
  const sandstone = useMemo(() => getSandstoneTexture(3, 2), []);
  const pivotRef = useRef();
  const waterSliceRef = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = progressRef.current;
    const reveal = THREE.MathUtils.smoothstep(p, 0.74, 0.97);

    if (pivotRef.current) {
      pivotRef.current.rotation.y = Math.sin(t * 0.28) * 0.35 + reveal * 0.65;
    }
    if (waterSliceRef.current) {
      waterSliceRef.current.position.y = 2.85 + Math.sin(t * 1.4) * 0.05;
    }
  });

  const levels = [0, 1, 2, 3, 4]; // 0..3 submerged, 4 = Chameli Bagh above waterline

  return (
    <group position={position}>
      <EraMorphShell eraMode={eraMode}>
      <group ref={pivotRef}>
        {/* 5 Stacked Sandstone Levels — Lower 4 glow cool aqua underwater */}
        {levels.map((lvl) => {
          const isTop = lvl === 4;
          const y = lvl * 0.88 - 0.6;
          return (
            <group key={lvl} position={[0, y, 0]}>
              <mesh>
                <boxGeometry args={[5.8, 0.82, 5.8]} />
                <meshStandardMaterial
                  map={sandstone}
                  color={isTop ? '#e39e77' : '#8596a6'}
                  emissive={isTop ? '#522212' : '#1b5f7a'}
                  emissiveIntensity={isTop ? 0.2 : 0.45}
                  roughness={isTop ? 0.68 : 0.42}
                />
              </mesh>
              <mesh position={[0, 0.43, 0]}>
                <boxGeometry args={[6.05, 0.08, 6.05]} />
                <meshStandardMaterial color={isTop ? '#d4af5a' : '#58a6bf'} metalness={0.5} roughness={0.3} />
              </mesh>
            </group>
          );
        })}

        {/* Chameli Bagh Corner Chhatris on Top Level */}
        <Chhatri position={[-2.2, 3.35, 2.2]} scale={0.42} />
        <Chhatri position={[2.2, 3.35, 2.2]} scale={0.42} />
        <Chhatri position={[-2.2, 3.35, -2.2]} scale={0.42} />
        <Chhatri position={[2.2, 3.35, -2.2]} scale={0.42} />
        <Chhatri position={[0, 3.35, 0]} scale={0.55} />
      </group>

      {/* Translucent Man Sagar Waterline Section Plane Slicing Above Level 4 */}
      <mesh ref={waterSliceRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 2.85, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial
          color="#2e8aa6"
          transparent
          opacity={0.42}
          roughness={0.12}
          metalness={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>
      </EraMorphShell>

      <FinaleCallouts
        progressRef={progressRef}
        items={[
          { pos: [0, 4.5, 0], label: 'Chameli Bagh (1 Visible Floor)' },
          { pos: [4.6, 3.0, 0], label: 'Man Sagar Waterline Cutaway' },
          { pos: [-3.6, 0.6, 2.2], label: '4 Submerged Storeys (Thermal Sink)' }
        ]}
      />
    </group>
  );
}

/* ============================================================================
   5. JANTAR MANTAR FINALE — 26.91° Samrat Sundial, Celestial Orrery & Live Jaipur Time
   ============================================================================ */
export function JantarSamratFinale({
  progressRef,
  eraMode = 'royal',
  solarTime = null,
  utsavMood = 'auto',
  position = [0, 0, -76]
}) {
  const eclipticRef = useRef();
  const equatorialRef = useRef();
  const [showHud, setShowHud] = useState(false);

  const solar = useMemo(() => computeJantarSolar(solarTime, utsavMood), [solarTime, utsavMood]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = progressRef.current;
    const visible = p > 0.78;
    if (visible !== showHud) setShowHud(visible);

    if (equatorialRef.current) {
      equatorialRef.current.rotation.z = t * 0.14;
    }
    if (eclipticRef.current) {
      eclipticRef.current.rotation.y = -t * 0.2;
    }
  });

  // Normalized solar ray vector pointing from sun onto the gnomon apex
  const sunVec = useMemo(() => {
    const v = new THREE.Vector3(...solar.sunPos).normalize().multiplyScalar(8.5);
    return v;
  }, [solar.sunPos]);

  return (
    <group position={position}>
      <EraMorphShell eraMode={eraMode}>
        {/* Precision Marble Compass Astrolabe Base */}
        <mesh position={[0, 0.12, 0]} receiveShadow>
          <cylinderGeometry args={[6.8, 7.2, 0.24, 40]} />
          <meshStandardMaterial color="#1d1222" roughness={0.38} metalness={0.35} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.26, 0]}>
          <ringGeometry args={[6.2, 6.55, 48]} />
          <meshBasicMaterial color="#e0b868" side={THREE.DoubleSide} />
        </mesh>

        {/* Scale Vrihat Samrat Yantra Model */}
        <SamratYantraMonument
          position={[0, 0.24, 0]}
          scale={0.62}
          solarTime={solarTime}
          utsavMood={utsavMood}
        />

        {/* Rotating Celestial Coordinate Rings (Equatorial + Ecliptic 23.44° Tilt) */}
        <group position={[0, 3.2, 0]}>
          <group ref={equatorialRef} rotation={[0.47, 0, 0]}>
            <mesh>
              <torusGeometry args={[5.4, 0.055, 8, 48]} />
              <meshStandardMaterial color="#e0b868" metalness={0.88} roughness={0.22} />
            </mesh>
          </group>
          <group ref={eclipticRef} rotation={[0.47 + 0.409, 0.2, 0]}>
            <mesh>
              <torusGeometry args={[4.8, 0.045, 8, 44]} />
              <meshStandardMaterial color="#47e6d6" emissive="#2fb8aa" emissiveIntensity={0.35} metalness={0.75} roughness={0.25} />
            </mesh>
          </group>
        </group>

        {/* Live Solar Vector Orb & Golden Alignment Beam */}
        <mesh position={[sunVec.x, Math.max(2.2, sunVec.y), sunVec.z]}>
          <sphereGeometry args={[0.38, 16, 16]} />
          <meshBasicMaterial color="#ffd97d" />
        </mesh>
      </EraMorphShell>

      {showHud && (
        <Html position={[-4.6, 5.4, 0]} center distanceFactor={16} zIndexRange={[10, 0]}>
          <div className="jantar-live-hud">
            <span className="eyebrow">LIVE JAIPUR SOLAR TELEMETRY</span>
            <strong>{solar.formattedTime}</strong>
            <div className="jantar-hud-row">
              <span>ALT {solar.altDeg}°</span>
              <span>AZ {solar.azDeg}°</span>
              <span>AXIS 26.91°N</span>
            </div>
            <small>2-SECOND QUADRANT CALIBRATION</small>
          </div>
        </Html>
      )}

      <FinaleCallouts
        progressRef={progressRef}
        items={[
          { pos: [0, 4.9, -2.5], label: '27m Samrat Gnomon (26.91° Axis)' },
          { pos: [3.6, 2.2, 1.0], label: 'Equatorial Marble Quadrants (±2s)' },
          { pos: [0, 6.2, 1.8], label: 'Ecliptic & Equatorial Rings' }
        ]}
      />
    </group>
  );
}
