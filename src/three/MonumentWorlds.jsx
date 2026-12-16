import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Sparkles, Stars, useTexture } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { assetUrl } from '../utils/assetUrl';
import {
  ArchPhotoPortal,
  BrassDiyaSconce,
  Chhatri,
  CuspedArch,
  GardenPlanter,
  Jharokha,
  MirrorPier,
  PalaceChandelier,
  PalaceWater,
  PhotoPortalGate,
  RajputColumn,
  RajputSipahi,
  RampartWall,
  RoyalUrn
} from './RajputKit';
import {
  getCarpetTexture,
  getFrescoTexture,
  getMarbleFloorTexture,
  getSandstoneTexture
} from './textures';
import {
  AmberMirrorFinale,
  CityVastuFinale,
  HawaVenturiFinale,
  JalCutawayFinale,
  JantarSamratFinale
} from './HeritageFinales';
import {
  JaiPrakashBowl,
  RamaYantraDrum,
  RashivalayaArc,
  SamratYantraMonument,
  computeJantarSolar
} from './JantarYantras';
import Spatial4DSystem from './Spatial4DSystem';

const _pos = new THREE.Vector3();
const _nextPos = new THREE.Vector3();
const _look = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _target = new THREE.Vector3();
const _sph = new THREE.Spherical();

function updateCameraAlongCurve(camera, size, smoothRef, progressRef, posCurve, lookCurve, dragRef, delta) {
  const dt = Math.min(0.05, delta);
  const prevP = smoothRef.current;
  smoothRef.current = THREE.MathUtils.lerp(
    smoothRef.current,
    progressRef.current,
    Math.min(1, dt * 8.5)
  );
  const p = THREE.MathUtils.clamp(smoothRef.current, 0, 1);
  posCurve.getPointAt(p, _pos);
  lookCurve.getPointAt(p, _look);

  posCurve.getPointAt(Math.min(1, p + 0.015), _nextPos);
  const lateralTurn = (_nextPos.x - _pos.x) * 1.3;
  const walkSpeed = Math.min(1, Math.abs(p - prevP) * 70);
  _pos.y += Math.sin(p * 36) * 0.03 * walkSpeed;

  const { yaw, pitch, mx, my } = dragRef.current;
  _dir.copy(_look).sub(_pos).normalize();
  _sph.setFromVector3(_dir);
  _sph.theta -= yaw * 0.85 + mx * 0.09;
  _sph.phi = THREE.MathUtils.clamp(_sph.phi - pitch * 0.5 + my * 0.05, 0.3, Math.PI - 0.3);
  _dir.setFromSpherical(_sph);

  camera.position.copy(_pos);
  _target.copy(_pos).addScaledVector(_dir, 16);
  camera.lookAt(_target);
  camera.rotation.z += THREE.MathUtils.clamp(-lateralTurn * 0.04, -0.045, 0.045);
  const targetFov = size.width < size.height ? 62 : 50;
  if (Math.abs(camera.fov - targetFov) > 0.1) {
    camera.fov = targetFov;
    camera.updateProjectionMatrix();
  }
}

function PanoSphere({ url, opacity = 1, position = [0, 0, 0], radius = 140, rotY = -Math.PI / 2 }) {
  const tex = useTexture(assetUrl(url));
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
  }, [tex]);

  return (
    <mesh position={position} rotation={[0, rotY, 0]} scale={[-1, 1, 1]}>
      <sphereGeometry args={[radius, 48, 32]} />
      <meshBasicMaterial
        map={tex}
        side={THREE.BackSide}
        transparent={opacity < 1}
        opacity={opacity}
        depthWrite={false}
      />
    </mesh>
  );
}

/* ============================================================================
   1. HAWA MAHAL — Palanquin Ramp Ascent -> Stained-Glass Breezeway -> Sharad Mandir
   ============================================================================ */
function HawaWorld({ progressRef, dragRef, onGuardGreet, eraMode }) {
  const { camera, size } = useThree();
  const sandstone = useMemo(() => getSandstoneTexture(6, 2), []);
  const marble = useMemo(() => getMarbleFloorTexture(5, 8), []);
  const fresco = useMemo(() => getFrescoTexture(), []);
  const smoothP = useRef(0);

  const { posCurve, lookCurve } = useMemo(
    () => ({
      posCurve: new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.5, 2.6, 12),   // Inner courtyard arrival
        new THREE.Vector3(0.5, 3.0, -3),    // Entry Sipahi threshold
        new THREE.Vector3(3.2, 4.4, -18),   // Climbing Palanquin Ramp
        new THREE.Vector3(0.0, 6.2, -44),   // Facing Hawa Mahal Hero Photo Portal (z=-56)
        new THREE.Vector3(0.0, 6.6, -57),   // Stepping THROUGH the Photo Portal
        new THREE.Vector3(2.2, 7.6, -65)    // Venturi Observatory Diorama View
      ]),
      lookCurve: new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 3.6, -8),
        new THREE.Vector3(2.2, 4.0, -20),
        new THREE.Vector3(0.8, 5.4, -36),
        new THREE.Vector3(0.0, 6.8, -56),
        new THREE.Vector3(0.0, 6.8, -74),
        new THREE.Vector3(0.0, 6.8, -78)
      ])
    }),
    []
  );

  useFrame((_, delta) =>
    updateCameraAlongCurve(camera, size, smoothP, progressRef, posCurve, lookCurve, dragRef, delta)
  );

  const glassColors = ['#e84a5f', '#3ec9a7', '#ffbf5e', '#4d88ff'];

  return (
    <>
      <color attach="background" args={['#210c14']} />
      <fogExp2 attach="fog" args={['#291118', 0.0052]} />
      <Stars radius={150} depth={40} count={size.width < 760 ? 500 : 1200} factor={2.6} fade />
      <hemisphereLight args={['#ffe8cc', '#33151a', 1.05]} />
      <directionalLight position={[18, 28, 14]} intensity={2.5} color="#ffd49e" />

      <PanoSphere url="/assets/pano_hawa.jpg" opacity={0.78} position={[0, 8, 8]} radius={120} />

      {/* Courtyard Entry Sipahi */}
      <RajputSipahi
        guardId="entry"
        onGreet={onGuardGreet}
        position={[-3.4, 0, -2.5]}
        rotation={[0, 0.45, 0]}
        robeColor="#82192b"
        turbanColor="#e06f2b"
      />
      <RajputSipahi
        position={[3.4, 0, -2.5]}
        rotation={[0, -0.45, 0]}
        robeColor="#82192b"
        turbanColor="#e06f2b"
      />

      {/* Lower Courtyard Floor & Cooling Basin */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]}>
        <planeGeometry args={[24, 34]} />
        <meshStandardMaterial map={marble} color="#f0e2cc" roughness={0.3} />
      </mesh>
      <PalaceWater position={[-3.2, 0.08, -6]} size={[4.2, 16]} deepColor="#1d1322" shimmerColor="#f5a962" />
      <ArchPhotoPortal imageUrl="/assets/ex_hawa_courtyard.jpg" position={[-6.8, 3.2, 2]} rotation={[0, Math.PI / 2, 0]} width={4.6} height={3.5} />

      {/* Sloped Red-Ochre Palanquin Ramp (Rising from y=0 to y=4.0 between z=-10 and z=-28) */}
      <mesh position={[2.2, 1.9, -18]} rotation={[0.21, 0, 0]}>
        <boxGeometry args={[6.4, 0.6, 20]} />
        <meshStandardMaterial map={sandstone} color="#c97458" roughness={0.8} />
      </mesh>
      <CuspedArch position={[0, 0, -8]} width={12} height={8.0} depth={1.2} archHeight={3.4} color="#d48369" />

      {/* Zenana Sentry guarding the upper Jharokha Gallery */}
      <RajputSipahi
        guardId="inner"
        onGreet={onGuardGreet}
        position={[4.2, 4.0, -28]}
        rotation={[0, -0.6, 0]}
        robeColor="#6a1220"
        turbanColor="#f0ad4e"
      />

      {/* Upper Stained-Glass Jharokha Breezeway (y = 4.0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 4.0, -38]}>
        <planeGeometry args={[18, 24]} />
        <meshStandardMaterial map={marble} color="#f3e5cf" roughness={0.28} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 10.8, -38]}>
        <planeGeometry args={[18, 24]} />
        <meshStandardMaterial map={fresco} roughness={0.68} />
      </mesh>

      {[-31, -37, -43].map((z, i) => (
        <React.Fragment key={i}>
          {[-1, 1].map((side) => (
            <group key={side}>
              <RajputColumn position={[side * 5.6, 4.0, z]} height={6.2} radius={0.3} />
              <Jharokha
                position={[side * 6.8, 7.2, z]}
                rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
                scale={1.15}
                glowIntensity={1.35}
                glassColor={glassColors[(i + (side > 0 ? 1 : 0)) % glassColors.length]}
              />
            </group>
          ))}
        </React.Fragment>
      ))}

      <ArchPhotoPortal imageUrl="/assets/plate_hawadet.jpg" position={[-6.4, 6.8, -34]} rotation={[0, Math.PI / 2, 0]} width={2.8} height={4.9} />

      {/* Sharad Mandir Hero Photo Portal -> Camera walks THROUGH hq_hawa.jpg into 3D Venturi Diorama! */}
      <group position={[0, 4.0, -56]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -10]}>
          <planeGeometry args={[28, 44]} />
          <meshStandardMaterial map={marble} color="#efe2cc" roughness={0.32} />
        </mesh>
        <CuspedArch width={12} height={7.6} depth={1.2} archHeight={3.2} color="#cf7d63" fresco />
        <PhotoPortalGate
          imageUrl="/assets/hq_hawa.jpg"
          position={[0, 2.8, 0.2]}
          width={6.4}
          height={4.8}
          progressRef={progressRef}
          openStart={0.64}
          openEnd={0.80}
        />
        <Chhatri position={[-5.2, 0, 3]} scale={1.15} />
        <Chhatri position={[5.2, 0, 3]} scale={1.15} />
      </group>

      <HawaVenturiFinale progressRef={progressRef} eraMode={eraMode} position={[0, 4.0, -78]} />

      <PalaceChandelier position={[0, 9.6, -36]} scale={1.05} lightIntensity={20} />
    </>
  );
}

/* ============================================================================
   2. AMBER FORT — Rampart Climb -> Diwan-i-Aam -> Ganesh Pol -> Sheesh Mahal
   ============================================================================ */
function AmberWorld({ progressRef, dragRef, onGuardGreet, eraMode }) {
  const { camera, size } = useThree();
  const sandstone = useMemo(() => getSandstoneTexture(6, 2), []);
  const marble = useMemo(() => getMarbleFloorTexture(5, 8), []);
  const smoothP = useRef(0);

  const { posCurve, lookCurve } = useMemo(
    () => ({
      posCurve: new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.4, 2.2, 13),   // Rampart Approach
        new THREE.Vector3(0.0, 3.2, -2),    // Passing Fort Sentry into Diwan-i-Aam
        new THREE.Vector3(1.8, 3.6, -18),   // Diwan-i-Aam Colonnade
        new THREE.Vector3(0.0, 4.0, -44),   // Facing Amber Palace Photo Portal inside Sheesh Mahal
        new THREE.Vector3(0.0, 4.4, -55),   // Stepping THROUGH the Photo Portal
        new THREE.Vector3(2.2, 5.2, -64)    // Mirror Constellation Finale View
      ]),
      lookCurve: new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 3.2, -5),
        new THREE.Vector3(1.4, 3.8, -18),
        new THREE.Vector3(0.2, 4.0, -34),
        new THREE.Vector3(0, 4.4, -54),
        new THREE.Vector3(0, 4.6, -72),
        new THREE.Vector3(0, 4.8, -76)
      ])
    }),
    []
  );

  useFrame((_, delta) =>
    updateCameraAlongCurve(camera, size, smoothP, progressRef, posCurve, lookCurve, dragRef, delta)
  );

  return (
    <>
      <color attach="background" args={['#1a120d']} />
      <fogExp2 attach="fog" args={['#261911', 0.005]} />
      <hemisphereLight args={['#ffe8c8', '#362216', 1.05]} />
      <directionalLight position={[20, 30, 15]} intensity={2.55} color="#ffd8a4" />

      <PanoSphere url="/assets/pano_amber.jpg" position={[0, 6, 10]} radius={110} />
      <PanoSphere url="/assets/pano_sheesh.jpg" position={[0, 4, -58]} radius={46} rotY={0} />

      {/* Ascending Fortified Rampart Approach */}
      <mesh position={[0, 0.7, 4]} rotation={[0.12, 0, 0]}>
        <boxGeometry args={[12, 0.6, 20]} />
        <meshStandardMaterial map={sandstone} color="#cda06b" roughness={0.85} />
      </mesh>
      <RampartWall position={[-6.4, 0, 4]} rotation={[0, Math.PI / 2, 0]} length={22} height={3.8} />
      <RampartWall position={[6.4, 0, 4]} rotation={[0, Math.PI / 2, 0]} length={22} height={3.8} />

      <RajputSipahi
        guardId="entry"
        onGreet={onGuardGreet}
        position={[-3.8, 1.4, -2]}
        rotation={[0, 0.4, 0]}
        robeColor="#8c441c"
        turbanColor="#d4af5a"
      />

      {/* Diwan-i-Aam Colonnaded Courtyard */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.4, -24]}>
        <planeGeometry args={[24, 46]} />
        <meshStandardMaterial map={marble} color="#e7d6ba" roughness={0.35} />
      </mesh>

      {[-10, -17, -24].map((z, i) => (
        <React.Fragment key={i}>
          {[-1, 1].map((side) => (
            <RajputColumn
              key={side}
              position={[side * 5.6, 1.4, z]}
              height={6.2}
              radius={0.34}
              color="#e0b583"
            />
          ))}
        </React.Fragment>
      ))}

      <ArchPhotoPortal imageUrl="/assets/plate_amerfort.jpg" position={[-6.4, 4.8, -12]} rotation={[0, Math.PI / 2, 0]} width={3.8} height={3.0} />
      <ArchPhotoPortal imageUrl="/assets/ex_amber_diwan.jpg" position={[6.4, 4.8, -16]} rotation={[0, -Math.PI / 2, 0]} width={4.2} height={2.8} />
      <ArchPhotoPortal imageUrl="/assets/hq_amber_palace.jpg" position={[-6.4, 4.8, -23]} rotation={[0, Math.PI / 2, 0]} width={4.4} height={2.7} />

      {/* Ganesh Pol Gateway + Guard */}
      <RajputSipahi
        guardId="inner"
        onGreet={onGuardGreet}
        position={[3.8, 1.4, -29]}
        rotation={[0, -0.45, 0]}
        robeColor="#7a1b24"
        turbanColor="#e06f2b"
      />
      <group position={[0, 1.4, -33]}>
        <CuspedArch width={11} height={8.4} depth={1.6} archHeight={3.8} color="#d9a16c" fresco />
        <Chhatri position={[-3.6, 8.5, 0]} scale={0.85} color="#deb07a" />
        <Chhatri position={[3.6, 8.5, 0]} scale={0.85} color="#deb07a" />
      </group>
      <ArchPhotoPortal imageUrl="/assets/plate_ganesh.jpg" position={[6.5, 4.9, -35]} rotation={[0, -Math.PI / 2, 0]} width={3.2} height={4.0} />

      {/* Sheesh Mahal Sparkling Mirror Piers & Chandeliers */}
      {[-42, -50].map((z, i) => (
        <React.Fragment key={i}>
          <MirrorPier position={[-5.4, 1.4, z]} height={6.6} />
          <MirrorPier position={[5.4, 1.4, z]} height={6.6} />
        </React.Fragment>
      ))}
      {/* Amber Palace Hero Photo Portal at z = -54 -> Camera steps through into Mirror Constellation */}
      <group position={[0, 1.4, -54]}>
        <CuspedArch width={11.5} height={7.8} depth={1.0} archHeight={3.4} color="#d9a16c" fresco />
        <PhotoPortalGate
          imageUrl="/assets/hq_amber_palace.jpg"
          position={[0, 3.1, 0.2]}
          width={7.2}
          height={4.4}
          progressRef={progressRef}
          openStart={0.64}
          openEnd={0.80}
        />
      </group>
      <PalaceChandelier position={[0, 7.6, -42]} scale={1.15} lightIntensity={24} />
      <PalaceChandelier position={[0, 7.6, -50]} scale={1.2} lightIntensity={26} />
      <AmberMirrorFinale progressRef={progressRef} eraMode={eraMode} position={[0, 1.4, -76]} />
    </>
  );
}

/* ============================================================================
   3. CITY PALACE — Seasonal Courtyard Turn -> Diwan-i-Khas -> Chandra Mahal
   ============================================================================ */
function CityWorld({ progressRef, dragRef, onGuardGreet, eraMode }) {
  const { camera, size } = useThree();
  const sandstone = useMemo(() => getSandstoneTexture(6, 2), []);
  const marble = useMemo(() => getMarbleFloorTexture(6, 8), []);
  const carpet = useMemo(() => getCarpetTexture(), []);
  const fresco = useMemo(() => getFrescoTexture(), []);
  const smoothP = useRef(0);

  const { posCurve, lookCurve } = useMemo(
    () => ({
      posCurve: new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 3.6, 12),     // Mubarak Mahal Entry
        new THREE.Vector3(-2.6, 3.5, -4),  // Curving inside Pritam Niwas Chowk
        new THREE.Vector3(2.4, 3.6, -18),  // Sweeping past Peacock & Lotus Gates
        new THREE.Vector3(0, 4.0, -45),    // Facing Chandra Mahal Photo Portal (z=-56)
        new THREE.Vector3(0, 4.2, -57),    // Stepping THROUGH the Photo Portal
        new THREE.Vector3(3.0, 5.8, -65)   // Overlooking 9-Square Vastu Mandala Finale
      ]),
      lookCurve: new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.2, 4.0, -6),
        new THREE.Vector3(2.4, 4.2, -16),
        new THREE.Vector3(-1.2, 4.0, -32),
        new THREE.Vector3(0, 4.4, -56),
        new THREE.Vector3(0, 3.2, -74),
        new THREE.Vector3(0, 2.8, -78)
      ])
    }),
    []
  );

  useFrame((_, delta) =>
    updateCameraAlongCurve(camera, size, smoothP, progressRef, posCurve, lookCurve, dragRef, delta)
  );

  return (
    <>
      <color attach="background" args={['#1d0d13']} />
      <fogExp2 attach="fog" args={['#281219', 0.005]} />
      <Stars radius={150} depth={40} count={size.width < 760 ? 550 : 1400} factor={2.6} fade />
      <hemisphereLight args={['#ffecd2', '#3d1922', 1.05]} />
      <directionalLight position={[22, 32, 18]} intensity={2.45} color="#ffdcb0" />

      {/* Chowk Entrance Sipahi */}
      <RajputSipahi
        guardId="entry"
        onGreet={onGuardGreet}
        position={[-3.6, 0, 2.0]}
        rotation={[0, 0.35, 0]}
        robeColor="#6e1423"
        turbanColor="#d97524"
      />
      <RajputSipahi
        position={[3.6, 0, 2.0]}
        rotation={[0, -0.35, 0]}
        robeColor="#6e1423"
        turbanColor="#d97524"
      />

      {/* Mubarak Mahal & Pritam Niwas Chowk Marble Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -24]}>
        <planeGeometry args={[30, 80]} />
        <meshStandardMaterial map={marble} color="#f3e9d6" roughness={0.24} metalness={0.12} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -36]}>
        <planeGeometry args={[4.4, 34]} />
        <meshStandardMaterial map={carpet} roughness={0.86} />
      </mesh>

      <ArchPhotoPortal imageUrl="/assets/ex_city_mubarak.jpg" position={[6.8, 3.6, 3]} rotation={[0, -Math.PI / 2, 0]} width={4.6} height={3.1} />

      {/* Four Seasonal Gateways around Pritam Niwas Chowk */}
      <CuspedArch position={[0, 0, -5]} width={13} height={8.4} depth={1.2} archHeight={3.6} color="#e5c59a" fresco />
      {/* Peacock Gate (Autumn) */}
      <CuspedArch position={[-9.2, 0, -14]} rotation={[0, Math.PI / 2, 0]} width={8.5} height={7.6} depth={0.9} archHeight={3.2} color="#28596e" trimColor="#e0b65e" />
      <ArchPhotoPortal imageUrl="/assets/hq_peacock.jpg" position={[-8.6, 3.8, -14]} rotation={[0, Math.PI / 2, 0]} width={4.4} height={2.95} />
      {/* Rose / Lotus Gate (Winter / Summer) */}
      <CuspedArch position={[9.2, 0, -14]} rotation={[0, -Math.PI / 2, 0]} width={8.5} height={7.6} depth={0.9} archHeight={3.2} color="#9e394b" trimColor="#e0b65e" />
      <ArchPhotoPortal imageUrl="/assets/plate_citygate.jpg" position={[8.6, 3.8, -14]} rotation={[0, -Math.PI / 2, 0]} width={3.2} height={4.2} />

      {/* Diwan-i-Khas Threshold & Darbar Guard */}
      <RajputSipahi
        guardId="inner"
        onGreet={onGuardGreet}
        position={[-4.2, 0, -25]}
        rotation={[0, 0.5, 0]}
        robeColor="#7b1929"
        turbanColor="#e6a844"
      />
      <CuspedArch position={[0, 0, -28]} width={13} height={8.4} depth={1.2} archHeight={3.6} color="#cc6d57" fresco />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 8.4, -38]}>
        <planeGeometry args={[18, 28]} />
        <meshStandardMaterial map={fresco} roughness={0.68} />
      </mesh>

      {/* Diwan-i-Khas Silver Gangajali Urns & Colonnade */}
      <RoyalUrn position={[-4.2, 0, -34]} scale={1.2} />
      <RoyalUrn position={[4.2, 0, -34]} scale={1.2} />
      <ArchPhotoPortal imageUrl="/assets/ex_city_diwan.jpg" position={[-8.6, 3.8, -36]} rotation={[0, Math.PI / 2, 0]} width={4.8} height={2.3} />
      <ArchPhotoPortal imageUrl="/assets/plate_cityhall.jpg" position={[8.6, 3.9, -36]} rotation={[0, -Math.PI / 2, 0]} width={3.0} height={5.2} />

      {[-31, -39, -47].map((z, i) => (
        <React.Fragment key={i}>
          {[-1, 1].map((side) => (
            <group key={side}>
              <RajputColumn position={[side * 6.5, 0, z]} height={6.8} radius={0.34} color="#ebd3b5" />
              <mesh position={[side * 9.2, 4.2, z]}>
                <boxGeometry args={[0.7, 8.4, 8.2]} />
                <meshStandardMaterial map={sandstone} color="#d68c70" roughness={0.82} />
              </mesh>
              <BrassDiyaSconce
                position={[side * 8.6, 3.6, z]}
                rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
                intensity={6}
              />
            </group>
          ))}
        </React.Fragment>
      ))}

      {/* Chandra Mahal Photo Portal at z = -56 -> Camera steps through hq_chandra.jpg into Vastu Mandala */}
      <group position={[0, 0, -56]}>
        <CuspedArch width={14} height={9.2} depth={1.2} archHeight={3.8} color="#d8a87e" fresco />
        <PhotoPortalGate
          imageUrl="/assets/hq_chandra.jpg"
          position={[0, 3.6, 0.2]}
          width={8.6}
          height={4.3}
          progressRef={progressRef}
          openStart={0.64}
          openEnd={0.80}
        />
        <Chhatri position={[-5.2, 9.2, 0]} scale={0.95} />
        <Chhatri position={[5.2, 9.2, 0]} scale={0.95} />
      </group>

      <CityVastuFinale progressRef={progressRef} eraMode={eraMode} position={[0, 0, -78]} />

      <PalaceChandelier position={[0, 7.2, -33]} scale={1.15} lightIntensity={24} />
      <PalaceChandelier position={[0, 7.2, -44]} scale={1.15} lightIntensity={24} />
    </>
  );
}

/* ============================================================================
   4. JAL MAHAL — Lake Barge Glide -> Submerged Arches -> Chameli Bagh Ascent
   ============================================================================ */
function JalWorld({ progressRef, dragRef, onGuardGreet, eraMode }) {
  const { camera, size } = useThree();
  const sandstone = useMemo(() => getSandstoneTexture(4, 2), []);
  const marble = useMemo(() => getMarbleFloorTexture(4, 4), []);
  const smoothP = useRef(0);

  const { posCurve, lookCurve } = useMemo(
    () => ({
      posCurve: new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4.0, 1.8, 28),  // Low barge glide over Man Sagar water
        new THREE.Vector3(2.8, 2.1, 14),   // Sweeping past submerged stone arches + Jetty Guard
        new THREE.Vector3(0.0, 2.8, 1.5),  // Water-gate landing
        new THREE.Vector3(0.0, 5.1, -10.5),// Inside Chameli Bagh facing Hero Photo Portal (z=-20)
        new THREE.Vector3(0.0, 5.2, -21.5),// Stepping THROUGH Jal Mahal Photo Portal
        new THREE.Vector3(3.2, 5.6, -30)   // Overlooking 3D Hydro-Thermal Cutaway Diorama
      ]),
      lookCurve: new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 2.6, 6),
        new THREE.Vector3(0, 2.8, -6),
        new THREE.Vector3(0, 4.2, -14),
        new THREE.Vector3(0, 5.2, -20),
        new THREE.Vector3(0, 3.8, -40),
        new THREE.Vector3(0, 3.4, -44)
      ])
    }),
    []
  );

  useFrame((_, delta) =>
    updateCameraAlongCurve(camera, size, smoothP, progressRef, posCurve, lookCurve, dragRef, delta)
  );

  return (
    <>
      <color attach="background" args={['#221324']} />
      <fogExp2 attach="fog" args={['#2e1828', 0.0044]} />
      <Stars radius={160} depth={40} count={size.width < 760 ? 550 : 1400} factor={2.8} fade />
      <hemisphereLight args={['#ffd9b0', '#2a182d', 1.05]} />
      <directionalLight position={[-25, 18, -30]} intensity={2.5} color="#ffc285" />

      {/* Aravalli Hills Ring */}
      <mesh position={[0, 5, -95]}>
        <cylinderGeometry args={[95, 115, 24, 24, 1, true, Math.PI * 0.65, Math.PI * 0.7]} />
        <meshBasicMaterial color="#160c1b" side={THREE.DoubleSide} />
      </mesh>

      {/* Man Sagar Lake */}
      <PalaceWater position={[0, 0, -10]} size={[180, 180]} deepColor="#1a1a2e" shimmerColor="#f5a25d" />

      {/* Floating Stone Pier & Lake Jetty Sipahi */}
      <mesh position={[0, 0.25, 12]}>
        <boxGeometry args={[6.2, 0.5, 16]} />
        <meshStandardMaterial map={sandstone} color="#d8926e" roughness={0.8} />
      </mesh>
      <RajputSipahi
        guardId="entry"
        onGreet={onGuardGreet}
        position={[-2.2, 0.5, 11]}
        rotation={[0, 0.35, 0]}
        robeColor="#7d1728"
        turbanColor="#e68a2e"
        scale={0.95}
      />

      {/* Water-Gate Staircase rising from Lake Pier (z=4) to Chameli Bagh Deck (z=-4) */}
      <mesh position={[0, 1.75, -0.5]} rotation={[0.36, 0, 0]}>
        <boxGeometry args={[4.4, 0.5, 9.2]} />
        <meshStandardMaterial map={sandstone} color="#e09a75" roughness={0.78} />
      </mesh>

      {/* 3D 5-Storey Jal Mahal Pavilion */}
      <group position={[0, 0, -14]}>
        <mesh position={[0, 1.4, 0]}>
          <boxGeometry args={[18, 3.4, 18]} />
          <meshStandardMaterial map={sandstone} color="#d68b67" roughness={0.82} />
        </mesh>
        <CuspedArch position={[0, 0.2, 9.1]} width={5.2} height={3.0} depth={0.5} archHeight={1.4} color="#d9906c" />
        <CuspedArch position={[-5.4, 0.2, 9.1]} width={4.4} height={3.0} depth={0.5} archHeight={1.4} color="#d9906c" />
        <CuspedArch position={[5.4, 0.2, 9.1]} width={4.4} height={3.0} depth={0.5} archHeight={1.4} color="#d9906c" />

        {/* Chameli Bagh Marble Rooftop Terrace (y = 3.12) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 3.12, 0]}>
          <planeGeometry args={[17.5, 17.5]} />
          <meshStandardMaterial map={marble} color="#f3e5cf" roughness={0.35} />
        </mesh>

        {/* Pavilion Sentry on Chameli Bagh Terrace */}
        <RajputSipahi
          guardId="inner"
          onGreet={onGuardGreet}
          position={[3.4, 3.12, 5.8]}
          rotation={[0, -0.45, 0]}
          robeColor="#7d1728"
          turbanColor="#d4af5a"
          scale={0.95}
        />

        {/* Chameli Bagh Cypress Garden Planters */}
        <GardenPlanter position={[-5.2, 3.12, 4.2]} scale={0.9} />
        <GardenPlanter position={[5.2, 3.12, 4.2]} scale={0.9} />
        <GardenPlanter position={[-5.2, 3.12, -4.2]} scale={0.9} />
        <GardenPlanter position={[5.2, 3.12, -4.2]} scale={0.9} />

        {[-4.8, 4.8].map((x) =>
          [-4.8, 4.8].map((z) => (
            <RajputColumn key={`${x}_${z}`} position={[x, 3.1, z]} height={4.4} radius={0.28} color="#e5b98e" />
          ))
        )}
        <CuspedArch position={[0, 3.1, 4.8]} width={9.5} height={4.6} depth={0.6} archHeight={2.0} color="#e49e77" />

        <Chhatri position={[-7.6, 3.1, 7.6]} scale={0.95} color="#df9c76" />
        <Chhatri position={[7.6, 3.1, 7.6]} scale={0.95} color="#df9c76" />
        <Chhatri position={[-7.6, 3.1, -7.6]} scale={0.95} color="#df9c76" />
        <Chhatri position={[7.6, 3.1, -7.6]} scale={0.95} color="#df9c76" />
        <Chhatri position={[0, 7.6, 0]} scale={1.2} color="#e3a47e" />

        <BrassDiyaSconce position={[-3.5, 4.4, 6.2]} intensity={8} />
        <BrassDiyaSconce position={[3.5, 4.4, 6.2]} intensity={8} />
        <BrassDiyaSconce position={[0, 2.2, 9.4]} intensity={10} />

        {/* Chameli Bagh Hero Photo Portal at world z = -20 -> Camera steps through into 3D Cutaway */}
        <CuspedArch position={[0, 3.1, -6.0]} width={10.5} height={5.2} depth={0.6} archHeight={2.1} color="#e49e77" />
        <PhotoPortalGate
          imageUrl="/assets/hq_jal.jpg"
          position={[0, 5.2, -5.8]}
          width={6.2}
          height={4.1}
          progressRef={progressRef}
          openStart={0.64}
          openEnd={0.80}
        />
        <ArchPhotoPortal imageUrl="/assets/card_jal.jpg" position={[-6.4, 5.1, -1.0]} rotation={[0, Math.PI / 2, 0]} width={3.2} height={3.2} />
        <ArchPhotoPortal imageUrl="/assets/ex_jal_nahargarh.jpg" position={[6.4, 5.1, -1.0]} rotation={[0, -Math.PI / 2, 0]} width={3.8} height={2.5} />
      </group>

      {/* 3D Hydro-Thermal Cutaway Model revealing 4 submerged levels beyond Chameli Bagh */}
      <JalCutawayFinale progressRef={progressRef} eraMode={eraMode} position={[0, 2.2, -44]} />
    </>
  );
}

/* ============================================================================
   5. JANTAR MANTAR — Jai Prakash Bowls -> Rama & Rashivalaya -> Samrat Yantra
   ============================================================================ */
function JantarWorld({ progressRef, dragRef, onGuardGreet, eraMode, solarTime, utsavMood }) {
  const { camera, size } = useThree();
  const sandstone = useMemo(() => getSandstoneTexture(6, 2), []);
  const marble = useMemo(() => getMarbleFloorTexture(8, 12), []);
  const smoothP = useRef(0);

  const liveSolar = useMemo(() => computeJantarSolar(solarTime, utsavMood), [solarTime, utsavMood]);

  const { posCurve, lookCurve } = useMemo(
    () => ({
      posCurve: new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 3.2, 14),     // Observatory Entrance Courtyard
        new THREE.Vector3(-1.8, 3.6, -2),  // Passing Scholar Guard toward Jai Prakash Bowls
        new THREE.Vector3(-3.6, 3.9, -19), // Passing Rama Yantra & Rashivalaya
        new THREE.Vector3(-4.2, 4.8, -34), // Sweeping past monumental 27m Samrat Yantra (+X side)
        new THREE.Vector3(0, 4.4, -46),    // Facing Hero Jantar Photo Portal (z=-54)
        new THREE.Vector3(0, 4.6, -56),    // Stepping THROUGH Doors of Jantar Mantar Portal
        new THREE.Vector3(3.4, 5.6, -64)   // Overlooking Live Solar Sundial & Celestial Orrery
      ]),
      lookCurve: new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 3.2, -6),
        new THREE.Vector3(-2.4, 2.2, -12),
        new THREE.Vector3(2.5, 3.4, -26),
        new THREE.Vector3(5.2, 3.6, -36),
        new THREE.Vector3(0, 4.6, -54),
        new THREE.Vector3(0, 3.6, -74),
        new THREE.Vector3(0, 3.2, -76)
      ])
    }),
    []
  );

  useFrame((_, delta) =>
    updateCameraAlongCurve(camera, size, smoothP, progressRef, posCurve, lookCurve, dragRef, delta)
  );

  return (
    <>
      <color attach="background" args={['#1d1122']} />
      <fogExp2 attach="fog" args={['#261529', 0.0044]} />
      <Stars radius={165} depth={40} count={size.width < 760 ? 650 : 1800} factor={2.8} fade />
      <hemisphereLight args={['#ffe8c8', '#2a1626', 1.0]} />
      <directionalLight
        position={liveSolar.sunPos}
        intensity={liveSolar.isDaylight ? 2.65 : 0.7}
        color={liveSolar.isDaylight ? '#ffd89e' : '#8aaeff'}
        castShadow={size.width >= 760}
        shadow-mapSize={[512, 512]}
        shadow-bias={-0.0005}
      />

      {/* Observatory Sandstone Courtyard Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -32]} receiveShadow>
        <planeGeometry args={[48, 120]} />
        <meshStandardMaterial map={sandstone} color="#c98569" roughness={0.82} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -30]} receiveShadow>
        <planeGeometry args={[8.5, 96]} />
        <meshStandardMaterial map={marble} color="#efe2cd" roughness={0.34} />
      </mesh>

      {/* Entrance Arch & Scholar Guard */}
      <CuspedArch position={[0, 0, 4]} width={12} height={8.0} depth={1.2} archHeight={3.4} color="#d4886a" fresco />
      <RajputSipahi
        guardId="entry"
        onGreet={onGuardGreet}
        position={[-3.6, 0, 1.5]}
        rotation={[0, 0.4, 0]}
        robeColor="#5d1a32"
        turbanColor="#e0a444"
      />

      {/* Twin Jai Prakash Hemispherical Sky-Bowls */}
      <JaiPrakashBowl position={[-6.2, 0.05, -9]} radius={2.6} />
      <JaiPrakashBowl position={[6.2, 0.05, -9]} radius={2.6} />
      <ArchPhotoPortal imageUrl="/assets/plate_jantar.jpg" position={[-8.6, 3.6, -12]} rotation={[0, Math.PI / 2, 0]} width={4.6} height={3.1} />

      {/* Rama Yantra & Rashivalaya Zodiac Arc */}
      <RamaYantraDrum position={[-6.8, 0.02, -23]} radius={2.6} height={3.2} />
      <RashivalayaArc position={[6.2, 0.02, -23]} />
      <ArchPhotoPortal imageUrl="/assets/ex_jantar_samrat.jpg" position={[8.6, 3.6, -24]} rotation={[0, -Math.PI / 2, 0]} width={4.6} height={3.1} />

      {/* Monumental Vrihat Samrat Yantra (27m Sundial on eastern observatory deck) */}
      <SamratYantraMonument
        position={[5.4, 0.02, -35]}
        rotation={[0, -0.22, 0]}
        scale={0.72}
        solarTime={solarTime}
        utsavMood={utsavMood}
      />

      {/* Inner Astronomer Sentry */}
      <RajputSipahi
        guardId="inner"
        onGreet={onGuardGreet}
        position={[-4.2, 0, -45]}
        rotation={[0, 0.5, 0]}
        robeColor="#5d1a32"
        turbanColor="#d4af5a"
      />

      {/* Doors of Jantar Mantar Hero Photo Portal -> Camera walks THROUGH into Live Solar Orrery */}
      <group position={[0, 0, -54]}>
        <CuspedArch width={12.5} height={8.4} depth={1.2} archHeight={3.6} color="#d89272" fresco />
        <PhotoPortalGate
          imageUrl="/assets/hq_jantar.jpg"
          position={[0, 3.4, 0.2]}
          width={7.4}
          height={4.6}
          progressRef={progressRef}
          openStart={0.64}
          openEnd={0.80}
        />
        <Chhatri position={[-4.6, 8.4, 0]} scale={0.85} />
        <Chhatri position={[4.6, 8.4, 0]} scale={0.85} />
      </group>

      <JantarSamratFinale
        progressRef={progressRef}
        eraMode={eraMode}
        solarTime={solarTime}
        utsavMood={utsavMood}
        position={[0, 0, -76]}
      />
    </>
  );
}

const MonumentWorldScene = React.memo(function MonumentWorldScene({
  monumentId,
  progressRef,
  dragRef,
  onGuardGreet,
  visionMode = 'royal',
  solarTime = null,
  utsavMood = 'auto',
  eraMode = 'royal',
  onTelemetry
}) {
  const { size } = useThree();
  return (
    <>
      <Sparkles count={size.width < 760 ? 35 : 75} scale={[24, 10, 50]} position={[0, 4, -20]} size={1.9} speed={0.2} opacity={0.38} color="#ffd78c" />
      {monumentId === 'hawa' && <HawaWorld progressRef={progressRef} dragRef={dragRef} onGuardGreet={onGuardGreet} eraMode={eraMode} />}
      {monumentId === 'amber' && <AmberWorld progressRef={progressRef} dragRef={dragRef} onGuardGreet={onGuardGreet} eraMode={eraMode} />}
      {monumentId === 'city' && <CityWorld progressRef={progressRef} dragRef={dragRef} onGuardGreet={onGuardGreet} eraMode={eraMode} />}
      {monumentId === 'jal' && <JalWorld progressRef={progressRef} dragRef={dragRef} onGuardGreet={onGuardGreet} eraMode={eraMode} />}
      {monumentId === 'jantar' && (
        <JantarWorld
          progressRef={progressRef}
          dragRef={dragRef}
          onGuardGreet={onGuardGreet}
          eraMode={eraMode}
          solarTime={solarTime}
          utsavMood={utsavMood}
        />
      )}
      <Spatial4DSystem
        visionMode={visionMode}
        solarTime={solarTime}
        utsavMood={utsavMood}
        onTelemetry={onTelemetry}
      />
      {size.width >= 760 && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur levels={1} luminanceThreshold={0.94} intensity={0.32} radius={0.45} />
          <Vignette eskil={false} offset={0.22} darkness={0.55} />
        </EffectComposer>
      )}
    </>
  );
});

export default MonumentWorldScene;
