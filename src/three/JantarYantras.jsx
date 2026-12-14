import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Chhatri } from './RajputKit';
import { getMarbleBumpTexture, getMarbleFloorTexture, getSandstoneBumpTexture, getSandstoneTexture } from './textures';

export const JAIPUR_LAT_RAD = (26.9124 * Math.PI) / 180; // ~26.91° N

/**
 * Computes Jaipur (26.9124° N, 75.7873° E) solar time, altitude, azimuth, and directional vector.
 * If `solarTime` is null, uses live IST clock; if scrubbed (0..1), maps 06:00 -> 22:00 IST.
 */
export function computeJantarSolar(solarTime = null, utsavMood = 'auto') {
  let hourIST;
  if (utsavMood === 'dawn') {
    hourIST = 6.75;
  } else if (utsavMood === 'gangaur') {
    hourIST = 17.8;
  } else if (utsavMood === 'deepotsav') {
    hourIST = 20.5;
  } else if (solarTime !== null && solarTime !== undefined) {
    hourIST = 6 + THREE.MathUtils.clamp(solarTime, 0, 1) * 16;
  } else {
    const now = new Date();
    const utcMins = now.getUTCHours() * 60 + now.getUTCMinutes() + now.getUTCSeconds() / 60;
    const istMins = (utcMins + 330) % 1440; // UTC+5:30
    hourIST = istMins / 60;
  }

  // Approximate equation of time + Jaipur longitude offset (75.78° vs 82.5° IST meridian -> -26.8 min)
  const solarHour = (hourIST - 0.45 + 24) % 24;
  const hourAngleDeg = (solarHour - 12) * 15;
  const hourAngleRad = (hourAngleDeg * Math.PI) / 180;

  // Approximate seasonal solar declination from current day-of-year
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - start) / 86400000);
  const decDeg = 23.44 * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 81));
  const decRad = (decDeg * Math.PI) / 180;

  const sinAlt =
    Math.sin(JAIPUR_LAT_RAD) * Math.sin(decRad) +
    Math.cos(JAIPUR_LAT_RAD) * Math.cos(decRad) * Math.cos(hourAngleRad);
  const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const altDeg = (altRad * 180) / Math.PI;

  const cosAz =
    (Math.sin(decRad) - Math.sin(altRad) * Math.sin(JAIPUR_LAT_RAD)) /
    Math.max(0.0001, Math.cos(altRad) * Math.cos(JAIPUR_LAT_RAD));
  let azRad = Math.acos(Math.max(-1, Math.min(1, cosAz)));
  if (solarHour > 12) azRad = Math.PI * 2 - azRad;
  const azDeg = (azRad * 180) / Math.PI;

  // Sun vector in observatory coordinates (-Z = North, +X = East)
  const dist = 46;
  const clampedAlt = Math.max(0.14, altRad);
  const x = Math.sin(azRad) * Math.cos(clampedAlt) * dist;
  const y = Math.sin(clampedAlt) * dist;
  const z = -Math.cos(azRad) * Math.cos(clampedAlt) * dist;

  const hh = Math.floor(hourIST);
  const mm = Math.floor((hourIST - hh) * 60);
  const ss = Math.floor(((hourIST - hh) * 60 - mm) * 60);
  const formattedTime = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')} IST`;

  return {
    hourIST,
    solarHour,
    formattedTime,
    hourAngleDeg: Math.round(hourAngleDeg * 10) / 10,
    altDeg: Math.round(altDeg * 10) / 10,
    azDeg: Math.round(azDeg * 10) / 10,
    decDeg: Math.round(decDeg * 10) / 10,
    isDaylight: altDeg > 1.5,
    sunPos: [x, y, z]
  };
}

/**
 * Brihat Samrat Yantra — 26.91° Inclined Stone Gnomon + Flanking Equatorial Marble Quadrants
 * with live shadow indicator needle synced to Jaipur solar time!
 */
export function SamratYantraMonument({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  solarTime = null,
  utsavMood = 'auto'
}) {
  const sandstone = useMemo(() => getSandstoneTexture(3, 2), []);
  const sandstoneBump = useMemo(() => getSandstoneBumpTexture(3, 2), []);
  const marble = useMemo(() => getMarbleFloorTexture(3, 2), []);
  const marbleBump = useMemo(() => getMarbleBumpTexture(3, 2), []);

  const shadowNeedleRef = useRef();
  const lastClockCheckRef = useRef(-10);

  // Right-triangle gnomon extruded in Z-Y plane, hypotenuse inclined at exact 26.91° (Jaipur latitude)
  const gnomonGeo = useMemo(() => {
    const baseLen = 11.2;
    const apexH = Math.tan(JAIPUR_LAT_RAD) * baseLen; // ~5.68m proportional to 27m:44m!
    const s = new THREE.Shape();
    s.moveTo(-baseLen * 0.5, 0);
    s.lineTo(baseLen * 0.5, 0);
    s.lineTo(baseLen * 0.5, apexH);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 1.05,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 1
    });
    g.translate(0, 0, -0.525);
    // Rotate so hypotenuse rises toward -Z (North)
    g.rotateY(-Math.PI / 2);
    return g;
  }, []);

  // Curved Makrana Marble Quadrant Arc (East + West wings)
  const quadrantGeo = useMemo(() => {
    const g = new THREE.CylinderGeometry(4.6, 4.6, 1.35, 32, 1, true, 0, Math.PI * 0.92);
    return g;
  }, []);

  useFrame((state) => {
    if (!shadowNeedleRef.current) return;
    const t = state.clock.elapsedTime;
    if (solarTime === null && utsavMood === 'auto' && t - lastClockCheckRef.current < 1.0) return;
    lastClockCheckRef.current = t;
    const solar = computeJantarSolar(solarTime, utsavMood);
    // Shadow falls opposite the Sun across the equatorial quadrant (-90° morning to +90° evening)
    const frac = THREE.MathUtils.clamp((solar.solarHour - 6) / 12, 0, 1);
    const angle = (frac - 0.5) * Math.PI * 0.88;
    shadowNeedleRef.current.rotation.z = -angle;
  });

  const apexY = Math.tan(JAIPUR_LAT_RAD) * 11.2;

  return (
    <group position={position} rotation={rotation} scale={scale} userData={{ hbimType: 'default_masonry' }}>
      {/* Elevated Marble Plinth */}
      <mesh position={[0, 0.2, 0]} receiveShadow>
        <boxGeometry args={[12.4, 0.4, 13.0]} />
        <meshStandardMaterial map={marble} bumpMap={marbleBump} bumpScale={0.015} color="#efe2cd" roughness={0.42} />
      </mesh>

      {/* Main 26.91° Inclined Sandstone & Plaster Gnomon Wall */}
      <mesh geometry={gnomonGeo} position={[0, 0.4, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={sandstone}
          bumpMap={sandstoneBump}
          bumpScale={0.03}
          color="#dfaa7c"
          roughness={0.72}
        />
      </mesh>

      {/* White Makrana Marble Spine Edge along the 26.91° Hypotenuse */}
      <mesh position={[0, 0.4 + apexY * 0.5 + 0.08, 0]} rotation={[JAIPUR_LAT_RAD, 0, 0]} castShadow>
        <boxGeometry args={[1.18, 0.16, 12.5]} />
        <meshStandardMaterial color="#f5ead6" roughness={0.32} />
      </mesh>

      {/* Summit Chhatri Cupola atop the 27m Samrat Apex */}
      <Chhatri position={[0, 0.4 + apexY, -5.1]} scale={0.48} color="#e2a67a" domeColor="#f7ebd6" />

      {/* East & West Curved Equatorial Quadrants (tilted perpendicular to 26.91° polar axis) */}
      <group position={[0, 2.5, 0.4]} rotation={[JAIPUR_LAT_RAD - Math.PI / 2, 0, 0]}>
        <mesh geometry={quadrantGeo} rotation={[0, Math.PI * 0.04, Math.PI / 2]} castShadow receiveShadow>
          <meshStandardMaterial
            map={marble}
            color="#f4ebd8"
            roughness={0.28}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Brass Hour Calibration Ticks along the Quadrant */}
        {Array.from({ length: 13 }).map((_, i) => {
          const a = ((i / 12) - 0.5) * Math.PI * 0.84;
          return (
            <mesh
              key={i}
              position={[Math.sin(a) * 4.55, -Math.cos(a) * 4.55, 0]}
              rotation={[0, 0, a]}
            >
              <boxGeometry args={[0.06, 0.35, 1.38]} />
              <meshStandardMaterial color="#d4af5a" metalness={0.85} roughness={0.25} />
            </mesh>
          );
        })}

        {/* Live Solar Shadow Indicator Beam sweeping across the Quadrant */}
        <group ref={shadowNeedleRef}>
          <mesh position={[0, -2.3, 0]}>
            <boxGeometry args={[0.1, 4.5, 0.12]} />
            <meshStandardMaterial
              color="#ffd166"
              emissive="#ff9f3d"
              emissiveIntensity={0.9}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/**
 * Jai Prakash Yantra — Sunken Hemispherical Makrana Marble Sky-Bowl with Brass Crosswires
 */
export function JaiPrakashBowl({ position = [0, 0, 0], radius = 2.6 }) {
  const marble = useMemo(() => getMarbleFloorTexture(3, 3), []);

  return (
    <group position={position} userData={{ hbimType: 'water_basin' }}>
      {/* Coping Rim */}
      <mesh position={[0, 0.35, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[radius, radius + 0.55, 32]} />
        <meshStandardMaterial color="#df9c74" roughness={0.75} side={THREE.DoubleSide} />
      </mesh>
      {/* Inverted Marble Celestial Hemisphere */}
      <mesh position={[0, 0.32, 0]} rotation={[Math.PI, 0, 0]} receiveShadow>
        <sphereGeometry args={[radius, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial map={marble} color="#f5ead5" roughness={0.35} side={THREE.BackSide} />
      </mesh>
      {/* Taut Brass Crosswires casting sky-shadow */}
      <mesh position={[0, 0.38, 0]}>
        <boxGeometry args={[radius * 2, 0.03, 0.03]} />
        <meshStandardMaterial color="#e0b868" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.38, 0]}>
        <boxGeometry args={[0.03, 0.03, radius * 2]} />
        <meshStandardMaterial color="#e0b868" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.38, 0]}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshStandardMaterial color="#ffd26a" emissive="#ffaa42" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}

/**
 * Rama Yantra — Slotted Cylindrical Altitude-Azimuth Drum with Central Pillar
 */
export function RamaYantraDrum({ position = [0, 0, 0], radius = 2.8, height = 3.1 }) {
  const sandstone = useMemo(() => getSandstoneTexture(2, 2), []);
  const sectors = 12;

  return (
    <group position={position} userData={{ hbimType: 'rajput_column' }}>
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <cylinderGeometry args={[radius + 0.3, radius + 0.35, 0.24, 24]} />
        <meshStandardMaterial color="#efe0c6" roughness={0.4} />
      </mesh>
      {/* Central Gnomon Pillar */}
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.32, height, 12]} />
        <meshStandardMaterial map={sandstone} color="#e09a72" roughness={0.75} />
      </mesh>
      {/* 12 Open-Toothed Masonry Sectors */}
      {Array.from({ length: sectors }).map((_, i) => {
        const a = (i / sectors) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * radius, height / 2, Math.sin(a) * radius]}
            rotation={[0, -a, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.38, height, 0.72]} />
            <meshStandardMaterial map={sandstone} color={i % 2 === 0 ? '#d9906c' : '#efe2cc'} roughness={0.72} />
          </mesh>
        );
      })}
    </group>
  );
}

/**
 * Rashivalaya — Arc of Miniature Zodiac Sundials
 */
export function RashivalayaArc({ position = [0, 0, 0] }) {
  const count = 7;
  return (
    <group position={position} userData={{ hbimType: 'default_masonry' }}>
      {Array.from({ length: count }).map((_, i) => {
        const t = (i / (count - 1)) - 0.5;
        const a = t * Math.PI * 0.75;
        const x = Math.sin(a) * 6.5;
        const z = -Math.cos(a) * 3.2;
        return (
          <group key={i} position={[x, 0, z]} rotation={[0, -a * 0.65, 0]}>
            <mesh position={[0, 0.55, 0]} castShadow>
              <boxGeometry args={[0.9, 1.1, 1.3]} />
              <meshStandardMaterial color="#e0a47c" roughness={0.76} />
            </mesh>
            <mesh position={[0, 1.18, 0]} rotation={[0.42, 0, 0]} castShadow>
              <boxGeometry args={[0.24, 0.7, 1.4]} />
              <meshStandardMaterial color="#f5e9d4" roughness={0.38} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
