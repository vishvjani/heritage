import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, Sparkles, Stars, useTexture } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { assetUrl } from '../utils/assetUrl';
import {
  ArchPhotoPortal,
  BrassDiyaSconce,
  Chhatri,
  CuspedArch,
  Jharokha,
  PalaceChandelier,
  PalaceWater,
  RajputColumn,
  RajputSipahi
} from './RajputKit';
import {
  getCarpetTexture,
  getFrescoTexture,
  getGlowTexture,
  getMarbleFloorTexture,
  getSandstoneTexture
} from './textures';
import Spatial4DSystem from './Spatial4DSystem';
import { HOTSPOTS } from '../data/monuments';

// Pre-allocated scratch math objects (zero GC per frame)
const _pos = new THREE.Vector3();
const _look = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _target = new THREE.Vector3();
const _sph = new THREE.Spherical();
const _dayBg = new THREE.Color('#c97f5c');
const _duskBg = new THREE.Color('#27101d');
const _nightBg = new THREE.Color('#07040e');
const _tmpCol = new THREE.Color();

function SkyBackdrop({ progressRef }) {
  const pano = useTexture(assetUrl('/assets/pano_hawa.jpg'));
  const matRef = useRef();

  useMemo(() => {
    pano.colorSpace = THREE.SRGBColorSpace;
  }, [pano]);

  useFrame(() => {
    if (!matRef.current) return;
    const p = progressRef.current;
    const fade = THREE.MathUtils.clamp(1 - (p - 0.14) / 0.14, 0, 1);
    matRef.current.opacity = fade * 0.9;
    matRef.current.visible = fade > 0.01;
  });

  return (
    <mesh position={[0, 10, 4]} rotation={[0, -Math.PI * 0.5, 0]} scale={[-1, 1, 1]}>
      <sphereGeometry args={[175, 48, 32]} />
      <meshBasicMaterial
        ref={matRef}
        map={pano}
        side={THREE.BackSide}
        transparent
        opacity={0.9}
        depthWrite={false}
      />
    </mesh>
  );
}

function AravalliNightDome({ progressRef, isCompact = false }) {
  const moonGlow = useMemo(() => getGlowTexture(), []);
  const groupRef = useRef();

  useFrame(() => {
    if (!groupRef.current) return;
    groupRef.current.visible = progressRef.current > 0.65;
  });

  return (
    <group ref={groupRef} visible={false}>
      <Stars radius={165} depth={45} count={isCompact ? 750 : 2000} factor={3.4} saturation={0.15} fade />
      {/* Crescent / Full Moon Halo */}
      <sprite position={[-34, 38, -195]} scale={[26, 26, 1]}>
        <spriteMaterial
          map={moonGlow}
          color="#dce7ff"
          transparent
          opacity={0.75}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
      <mesh position={[-34, 38, -196]}>
        <sphereGeometry args={[3.2, 16, 16]} />
        <meshBasicMaterial color="#eef4ff" />
      </mesh>
      {/* Distant Aravalli Hill Silhouette */}
      <mesh position={[0, 2, -165]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[120, 145, 22, 24, 1, true, Math.PI * 0.75, Math.PI * 0.5]} />
        <meshBasicMaterial color="#0f0919" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function HotspotMarkers({ progressRef, activeHotspot, onSelectHotspot }) {
  const [visible, setVisible] = useState(true);

  useFrame(() => {
    const shouldShow = progressRef.current > 0.1 && progressRef.current < 0.94;
    if (shouldShow !== visible) setVisible(shouldShow);
  });

  if (!visible) return null;

  return HOTSPOTS.map((hs) => {
    const isActive = activeHotspot?.id === hs.id;
    return (
      <Html key={hs.id} position={hs.position} center distanceFactor={18} zIndexRange={[20, 0]}>
        <button
          type="button"
          className={`hotspot-pin ${isActive ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onSelectHotspot(isActive ? null : hs);
          }}
          aria-label={`Inspect ${hs.title}`}
        >
          <span className="hotspot-diamond" />
          <span className="hotspot-label">{hs.title}</span>
        </button>
      </Html>
    );
  });
}

const PalaceJourneyScene = React.memo(function PalaceJourneyScene({
  progressRef,
  dragOffsetRef,
  activeHotspot,
  onSelectHotspot,
  onStageChange,
  visionMode = 'royal',
  solarTime = null,
  utsavMood = 'auto',
  petalBurstTrigger = 0,
  onTelemetry
}) {
  const { camera, scene, size } = useThree();
  const sandstone = useMemo(() => getSandstoneTexture(8, 2), []);
  const marble = useMemo(() => getMarbleFloorTexture(6, 10), []);
  const carpet = useMemo(() => getCarpetTexture(), []);
  const fresco = useMemo(() => getFrescoTexture(), []);

  const lastStageRef = useRef(0);
  const ambientRef = useRef();
  const sunRef = useRef();

  const { posCurve, lookCurve } = useMemo(() => {
    const pos = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 4.1, 11.5),   // 0.00 Arrival Forecourt
        new THREE.Vector3(0, 3.4, -3.5),   // 0.16 Approaching Pol Gate + Sipahis
        new THREE.Vector3(0, 3.3, -15),    // 0.25 Passing Pol Arch
        new THREE.Vector3(0, 3.5, -31),    // 0.42 Grand Charbagh Pool Center
        new THREE.Vector3(0, 3.7, -50),    // 0.56 Entering Jharokha Breezeway
        new THREE.Vector3(0, 3.5, -69),    // 0.68 Inside Jali Corridor
        new THREE.Vector3(0, 3.4, -84),    // 0.79 Entering Darbar Hall
        new THREE.Vector3(0, 3.6, -98),    // 0.88 Center of Darbar Hall
        new THREE.Vector3(0, 3.9, -114.5)  // 1.00 Starlit Baradari Terrace (frames pavilion!)
      ],
      false,
      'centripetal'
    );

    const look = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 5.0, -12),
        new THREE.Vector3(0, 4.0, -24),
        new THREE.Vector3(0, 3.4, -40),
        new THREE.Vector3(0, 3.3, -60),
        new THREE.Vector3(0, 3.6, -78),
        new THREE.Vector3(0, 3.5, -92),
        new THREE.Vector3(0, 4.0, -106),
        new THREE.Vector3(0, 4.2, -120),
        new THREE.Vector3(0, 4.3, -133)
      ],
      false,
      'centripetal'
    );

    return { posCurve: pos, lookCurve: look };
  }, []);

  const smoothedP = useRef(0);

  useFrame((state, delta) => {
    const target = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    smoothedP.current = THREE.MathUtils.lerp(smoothedP.current, target, Math.min(1, delta * 6.0));
    const p = smoothedP.current;

    let stageIdx = 0;
    if (p > 0.88) stageIdx = 5;
    else if (p > 0.72) stageIdx = 4;
    else if (p > 0.52) stageIdx = 3;
    else if (p > 0.32) stageIdx = 2;
    else if (p > 0.13) stageIdx = 1;
    if (stageIdx !== lastStageRef.current) {
      lastStageRef.current = stageIdx;
      onStageChange(stageIdx);
    }

    posCurve.getPointAt(p, _pos);
    lookCurve.getPointAt(p, _look);

    const t = state.clock.elapsedTime;
    const { yaw, pitch, mx, my } = dragOffsetRef.current;

    _pos.x += mx * 0.55 + Math.sin(t * 0.55) * 0.03;
    _pos.y += -my * 0.3 + Math.cos(t * 0.75) * 0.025;

    _dir.copy(_look).sub(_pos).normalize();
    _sph.setFromVector3(_dir);
    _sph.theta -= yaw * 0.75 + mx * 0.08;
    _sph.phi = THREE.MathUtils.clamp(_sph.phi - pitch * 0.5 + my * 0.05, 0.35, Math.PI - 0.35);
    _dir.setFromSpherical(_sph);

    camera.position.copy(_pos);
    _target.copy(_pos).addScaledVector(_dir, 18);
    camera.lookAt(_target);
    const portraitBoost = size.width < size.height ? 12 : 0;
    const nextFov = THREE.MathUtils.lerp(52, 46, Math.sin(p * Math.PI)) + portraitBoost;
    if (Math.abs(camera.fov - nextFov) > 0.25) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }

    if ((solarTime === null || solarTime === undefined) && utsavMood === 'auto') {
      // Smooth Warm Golden-Hour -> Royal Dusk -> Deep Starlit Indigo Night (ZERO whiteout!)
      const duskMix = THREE.MathUtils.smoothstep(p, 0.42, 0.72);
      const nightMix = THREE.MathUtils.smoothstep(p, 0.72, 0.94);

      _tmpCol.copy(_dayBg).lerp(_duskBg, duskMix).lerp(_nightBg, nightMix);
      if (!scene.background) scene.background = _tmpCol.clone();
      else scene.background.copy(_tmpCol);

      if (scene.fog) {
        scene.fog.color.copy(_tmpCol);
        scene.fog.density = THREE.MathUtils.lerp(0.0042, 0.0058, nightMix);
      }

      if (sunRef.current) {
        sunRef.current.intensity = THREE.MathUtils.lerp(2.6, 0.55, nightMix);
      }
      if (ambientRef.current) {
        ambientRef.current.intensity = THREE.MathUtils.lerp(0.95, 0.52, nightMix);
      }
    }
  });

  const courtyardZs = [-19, -25, -31, -37, -43];
  const corridorZs = [-52, -60, -68];
  const darbarZs = [-81, -88, -95, -101];

  return (
    <>
      <fogExp2 attach="fog" args={['#c97f5c', 0.0042]} />

      <SkyBackdrop progressRef={progressRef} />
      <AravalliNightDome progressRef={progressRef} isCompact={size.width < 760} />

      <hemisphereLight ref={ambientRef} args={['#ffe8cc', '#34181c', 0.95]} />
      <directionalLight
        ref={sunRef}
        position={[32, 34, 24]}
        intensity={2.2}
        color="#ffd09b"
        castShadow={size.width >= 760}
        shadow-mapSize={[512, 512]}
        shadow-bias={-0.0005}
      />

      <Sparkles
        count={size.width < 760 ? 42 : 120}
        scale={[34, 12, 130]}
        position={[0, 4.5, -55]}
        size={2.0}
        speed={0.22}
        opacity={0.42}
        color="#ffd48a"
      />

      {/* Base Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, -58]} receiveShadow>
        <planeGeometry args={[280, 280]} />
        <meshStandardMaterial color="#3c2119" roughness={0.96} />
      </mesh>

      {/* ZONE 1 & 2: FORECOURT, POL GATEWAY & WELCOMING RAJPUT SIPAHIS */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 2]} receiveShadow>
        <planeGeometry args={[30, 32]} />
        <meshStandardMaterial map={sandstone} color="#d99a7b" roughness={0.82} />
      </mesh>

      {/* Two Animated Rajput Sipahis flanking the Pol Entrance */}
      <RajputSipahi position={[-4.2, 0, -8.5]} rotation={[0, 0.35, 0]} robeColor="#7d1728" turbanColor="#d96b27" />
      <RajputSipahi position={[4.2, 0, -8.5]} rotation={[0, -0.35, 0]} robeColor="#7d1728" turbanColor="#d96b27" />

      <group position={[0, 0, -12]}>
        <CuspedArch width={9.5} height={8.8} depth={2.2} archHeight={4.2} color="#d2886b" />
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 9.5, 0, 0]}>
            <mesh position={[0, 4.4, 0]} receiveShadow>
              <boxGeometry args={[9.5, 8.8, 1.8]} />
              <meshStandardMaterial map={sandstone} color="#ce8266" roughness={0.82} />
            </mesh>
            <mesh position={[0, 9.0, 0]}>
              <boxGeometry args={[10.0, 0.45, 2.2]} />
              <meshStandardMaterial color="#f2dfc1" roughness={0.65} />
            </mesh>
            <Jharokha position={[0, 4.8, 1.0]} scale={1.15} glowIntensity={0.65} />
            <Chhatri position={[side * 1.5, 9.2, 0]} scale={0.9} />
            <BrassDiyaSconce position={[-side * 3.4, 3.6, 1.15]} intensity={4} />
          </group>
        ))}
        <Chhatri position={[-3.4, 9.0, 0]} scale={0.85} />
        <Chhatri position={[3.4, 9.0, 0]} scale={0.85} />
      </group>

      {/* ZONE 3: GRAND CHARBAGH COURTYARD & ANIMATED WATER */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -30]} receiveShadow>
        <planeGeometry args={[28, 34]} />
        <meshStandardMaterial map={marble} color="#efe2cd" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.08, -30]}>
        <boxGeometry args={[6.2, 0.16, 26.5]} />
        <meshStandardMaterial color="#c9a45c" metalness={0.7} roughness={0.32} />
      </mesh>
      <PalaceWater position={[0, 0.17, -30]} size={[5.4, 25.6]} deepColor="#201926" shimmerColor="#e39a62" />

      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 12.6, 3.4, -30]}>
            <boxGeometry args={[0.8, 6.8, 34]} />
            <meshStandardMaterial map={sandstone} color="#c5795e" roughness={0.85} />
          </mesh>
          <mesh position={[side * 10.6, 6.5, -30]}>
            <boxGeometry args={[4.8, 0.65, 34]} />
            <meshStandardMaterial map={sandstone} color="#d99476" roughness={0.78} />
          </mesh>
          {courtyardZs.map((z, idx) => (
            <group key={idx}>
              <RajputColumn position={[side * 8.6, 0, z]} height={5.6} radius={0.34} />
              {idx < courtyardZs.length - 1 && (
                <CuspedArch
                  width={6.0}
                  height={5.6}
                  depth={0.55}
                  archHeight={2.5}
                  position={[side * 8.6, 0.5, z - 3.0]}
                  rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
                />
              )}
              {idx % 2 === 0 && <Chhatri position={[side * 10.2, 6.8, z]} scale={0.75} />}
            </group>
          ))}
        </group>
      ))}

      {/* ZONE 4: JHAROKHA & JALI WIND CORRIDOR */}
      <group position={[0, 0, -47]}>
        <CuspedArch width={17.5} height={7.6} depth={1.2} archHeight={3.4} color="#cc8064" fresco />
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -60.5]} receiveShadow>
        <planeGeometry args={[18, 28]} />
        <meshStandardMaterial map={marble} color="#efe3cf" roughness={0.35} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 7.6, -60.5]}>
        <planeGeometry args={[18, 28]} />
        <meshStandardMaterial map={fresco} color="#ffffff" roughness={0.7} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 8.4, 3.8, -60.5]}>
            <boxGeometry args={[0.8, 7.6, 28]} />
            <meshStandardMaterial map={sandstone} color="#bd7056" roughness={0.85} />
          </mesh>
          {corridorZs.map((z, idx) => (
            <group key={idx}>
              <RajputColumn position={[side * 6.4, 0, z]} height={6.6} radius={0.32} />
              <Jharokha
                position={[side * 7.8, 3.8, z]}
                rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
                scale={1.15}
                glowIntensity={1.05}
              />
            </group>
          ))}
        </group>
      ))}
      <ArchPhotoPortal imageUrl="/assets/hq_hawa.jpg" position={[-7.7, 3.3, -56]} rotation={[0, Math.PI / 2, 0]} width={3.6} height={2.7} />
      <ArchPhotoPortal imageUrl="/assets/plate_hawadet.jpg" position={[7.7, 3.6, -64]} rotation={[0, -Math.PI / 2, 0]} width={2.8} height={4.9} />

      {/* ZONE 5: GILDED DARBAR & MIRROR HALL */}
      <group position={[0, 0, -75]}>
        <CuspedArch width={17.5} height={9.2} depth={1.4} archHeight={3.8} color="#9e393b" fresco />
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -89.5]} receiveShadow>
        <planeGeometry args={[24, 30]} />
        <meshStandardMaterial map={marble} color="#f3e9d6" roughness={0.22} metalness={0.14} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, -89.5]}>
        <planeGeometry args={[4.4, 28]} />
        <meshStandardMaterial map={carpet} roughness={0.88} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 9.2, -89.5]}>
        <planeGeometry args={[24, 30]} />
        <meshStandardMaterial map={fresco} color="#f5e6d0" roughness={0.62} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 11.5, 4.6, -89.5]}>
            <boxGeometry args={[0.8, 9.2, 30]} />
            <meshStandardMaterial color="#581825" roughness={0.78} />
          </mesh>
          {darbarZs.map((z, idx) => (
            <group key={idx}>
              <RajputColumn position={[side * 7.6, 0, z]} height={7.4} radius={0.38} color="#e8c8a8" />
              {idx < darbarZs.length - 1 && (
                <CuspedArch
                  width={7.0}
                  height={7.6}
                  depth={0.5}
                  archHeight={3.0}
                  position={[side * 7.6, 1.0, z - 3.5]}
                  rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
                  fresco
                />
              )}
              <BrassDiyaSconce
                position={[side * 10.9, 3.6, z]}
                rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
                intensity={6}
              />
            </group>
          ))}
        </group>
      ))}
      <Jharokha position={[-10.7, 4.2, -84.5]} rotation={[0, Math.PI / 2, 0]} scale={1.3} glowIntensity={1.15} />
      <Jharokha position={[10.7, 4.2, -91.5]} rotation={[0, -Math.PI / 2, 0]} scale={1.3} glowIntensity={1.15} />

      <PalaceChandelier position={[0, 7.6, -82]} scale={1.15} lightIntensity={22} />
      <PalaceChandelier position={[0, 7.6, -91]} scale={1.2} lightIntensity={24} />
      <PalaceChandelier position={[0, 7.6, -100]} scale={1.15} lightIntensity={22} />

      <group position={[0, 0, -104]}>
        <CuspedArch width={15.5} height={9.2} depth={1.4} archHeight={4.0} color="#9e393b" fresco />
      </group>

      {/* ZONE 6: STARLIT MARBLE BARADARI TERRACE & ILLUMINATED JHAROKHA FINALE (ZERO WHITEOUT!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -122]} receiveShadow>
        <planeGeometry args={[38, 34]} />
        <meshStandardMaterial map={marble} color="#8f7e78" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.08, -124]}>
        <boxGeometry args={[7.2, 0.14, 7.2]} />
        <meshStandardMaterial color="#c9a45c" metalness={0.72} roughness={0.3} />
      </mesh>
      <PalaceWater position={[0, 0.16, -124]} size={[6.4, 6.4]} deepColor="#120c20" shimmerColor="#ffb868" />

      {/* Grand Illuminated Night Pavilion Backdrop at z = -134 (100% Jaipur Pink Sandstone Complex) */}
      <group position={[0, 0, -134]}>
        <CuspedArch width={14} height={8.5} depth={1.4} archHeight={3.6} color="#9b4c42" fresco />
        <Jharokha position={[0, 4.2, -0.8]} scale={1.7} glowIntensity={1.65} glassColor="#ffaa4c" />
        <Jharokha position={[-9.5, 4.0, 1.0]} scale={1.25} glowIntensity={1.5} />
        <Jharokha position={[9.5, 4.0, 1.0]} scale={1.25} glowIntensity={1.5} />
        <Chhatri position={[-5.2, 8.6, 0]} scale={0.95} />
        <Chhatri position={[5.2, 8.6, 0]} scale={0.95} />
        <Chhatri position={[0, 8.6, 0]} scale={1.15} />
      </group>

      <Chhatri position={[-10.5, 0, -120]} scale={1.25} />
      <Chhatri position={[10.5, 0, -120]} scale={1.25} />
      <BrassDiyaSconce position={[-7.5, 2.2, -120]} intensity={8} />
      <BrassDiyaSconce position={[7.5, 2.2, -120]} intensity={8} />
      <pointLight position={[0, 6.5, -125]} color="#ffaf5c" intensity={16} distance={32} decay={1.6} />

      <HotspotMarkers
        progressRef={progressRef}
        activeHotspot={activeHotspot}
        onSelectHotspot={onSelectHotspot}
      />

      <Spatial4DSystem
        visionMode={visionMode}
        solarTime={solarTime}
        utsavMood={utsavMood}
        petalBurstTrigger={petalBurstTrigger}
        onTelemetry={onTelemetry}
      />

      {size.width >= 760 && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur levels={1} luminanceThreshold={0.94} intensity={0.32} radius={0.45} />
          <Vignette eskil={false} offset={0.22} darkness={0.58} />
        </EffectComposer>
      )}
    </>
  );
});

export default PalaceJourneyScene;
