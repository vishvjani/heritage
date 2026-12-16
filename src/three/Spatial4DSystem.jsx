import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { DeepotsavDiyas, PushpaVarsha } from './PushpaVarsha';

const _dawnCol = new THREE.Color('#ff9d7a');
const _noonCol = new THREE.Color('#fff4e2');
const _goldCol = new THREE.Color('#ffbd6b');
const _nightCol = new THREE.Color('#7aa2ff');
const _sunTmp = new THREE.Color();

const _bgDawn = new THREE.Color('#2c1824');
const _bgNoon = new THREE.Color('#3b2c2a');
const _bgGold = new THREE.Color('#2d161b');
const _bgNight = new THREE.Color('#090512');
const _bgTmp = new THREE.Color();

const _vPos = new THREE.Vector3();
const edgeGeoCache = new WeakMap();

function getCachedEdgeGeo(geometry) {
  if (edgeGeoCache.has(geometry)) return edgeGeoCache.get(geometry);
  const edgeGeo = new THREE.EdgesGeometry(geometry, 24);
  edgeGeoCache.set(geometry, edgeGeo);
  return edgeGeo;
}

/**
 * 2032 Real Estate & Heritage Spatial Twin Engine:
 * - 'royal' : Full sandstone, marble & gold PBR presentation
 * - 'xray'  : Translucent architectural glass + clean 24-deg EdgesGeometry CAD silhouettes (zero triangle clutter)
 * - 'lidar' : True surface-sampled elevation-mapped LiDAR point cloud + crisp laser scan sheet
 * - solarTime: Dynamic 4D Solar azimuth & temperature scrubber
 */
export default function Spatial4DSystem({
  visionMode = 'royal',
  solarTime = null,
  utsavMood = 'auto',
  petalBurstTrigger = 0,
  onTelemetry
}) {
  const { scene, camera, size } = useThree();
  const scanMatRef = useRef();
  const scanPlaneRef = useRef();
  const lidarPointsRef = useRef();
  const lastTelRef = useRef(0);

  const edgeLineMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: '#f2cf83',
        transparent: true,
        opacity: 0.78
      }),
    []
  );

  // Manage X-Ray architectural glass + clean EdgesGeometry lines, and surface-sampled LiDAR cloud
  useEffect(() => {
    const xrayGlass = new THREE.Color('#1d3549');
    const xrayEmissive = new THREE.Color('#226b82');
    const lidarDark = new THREE.Color('#0d121a');

    const addedEdges = [];
    const sampledPositions = [];
    const sampledColors = [];

    const cLow = new THREE.Color('#3a86ff');
    const cMid = new THREE.Color('#3de0cb');
    const cHigh = new THREE.Color('#f4c56a');
    const cTmp = new THREE.Color();

    scene.updateMatrixWorld(true);

    scene.traverse((obj) => {
      if (!obj.isMesh || obj.userData._is4DOverlay) return;
      if (!obj.material || !obj.material.isMeshStandardMaterial) return;

      // Skip huge ground/sky backdrop planes > 60m radius
      if (!obj.geometry.boundingSphere) obj.geometry.computeBoundingSphere();
      const rad = obj.geometry.boundingSphere?.radius || 0;
      if (rad > 60) return;

      const mat = obj.material;
      if (!mat.userData._orig4D) {
        mat.userData._orig4D = {
          color: mat.color.clone(),
          emissive: mat.emissive.clone(),
          emissiveIntensity: mat.emissiveIntensity,
          transparent: mat.transparent,
          opacity: mat.opacity,
          depthWrite: mat.depthWrite
        };
      }
      const orig = mat.userData._orig4D;

      if (visionMode === 'royal') {
        mat.color.copy(orig.color);
        mat.emissive.copy(orig.emissive);
        mat.emissiveIntensity = orig.emissiveIntensity;
        mat.transparent = orig.transparent;
        mat.opacity = orig.opacity;
        mat.depthWrite = orig.depthWrite;
      } else if (visionMode === 'xray') {
        mat.color.copy(xrayGlass);
        mat.emissive.copy(xrayEmissive);
        mat.emissiveIntensity = 0.22;
        mat.transparent = true;
        mat.opacity = rad > 12 ? 0.24 : 0.14;
        mat.depthWrite = false;

        // Attach crisp CAD edge lines (only true architectural creases, zero diagonal triangle lines!)
        if (!obj.userData._edgeChild) {
          const edges = new THREE.LineSegments(getCachedEdgeGeo(obj.geometry), edgeLineMat);
          edges.userData._is4DOverlay = true;
          obj.add(edges);
          obj.userData._edgeChild = edges;
        }
        obj.userData._edgeChild.visible = true;
        addedEdges.push(obj.userData._edgeChild);
      } else if (visionMode === 'lidar') {
        mat.color.copy(orig.color).lerp(lidarDark, 0.85);
        mat.emissive.copy(orig.emissive);
        mat.emissiveIntensity = 0.04;
        mat.transparent = orig.transparent;
        mat.opacity = orig.opacity;
        mat.depthWrite = orig.depthWrite;

        // Sample actual architectural mesh vertices into world-space elevation point cloud
        const posAttr = obj.geometry.attributes?.position;
        if (posAttr && posAttr.count > 0) {
          const maxSamples = size.width < 760 ? 55 : 120;
          const stride = Math.max(1, Math.floor(posAttr.count / maxSamples));
          for (let i = 0; i < posAttr.count; i += stride) {
            _vPos.fromBufferAttribute(posAttr, i).applyMatrix4(obj.matrixWorld);
            sampledPositions.push(_vPos.x, _vPos.y, _vPos.z);
            const hNorm = THREE.MathUtils.clamp(_vPos.y / 9.5, 0, 1);
            if (hNorm < 0.5) cTmp.copy(cLow).lerp(cMid, hNorm * 2);
            else cTmp.copy(cMid).lerp(cHigh, (hNorm - 0.5) * 2);
            sampledColors.push(cTmp.r, cTmp.g, cTmp.b);
          }
        }
      }
    });

    if (lidarPointsRef.current) {
      if (visionMode === 'lidar' && sampledPositions.length > 0) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(sampledPositions, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(sampledColors, 3));
        lidarPointsRef.current.geometry.dispose();
        lidarPointsRef.current.geometry = g;
        lidarPointsRef.current.visible = true;
      } else {
        lidarPointsRef.current.visible = false;
      }
    }

    return () => {
      addedEdges.forEach((e) => {
        e.visible = false;
      });
      scene.traverse((obj) => {
        if (!obj.isMesh || obj.userData._is4DOverlay) return;
        const orig = obj.material?.userData?._orig4D;
        if (orig) {
          obj.material.color.copy(orig.color);
          obj.material.emissive.copy(orig.emissive);
          obj.material.emissiveIntensity = orig.emissiveIntensity;
          obj.material.transparent = orig.transparent;
          obj.material.opacity = orig.opacity;
          obj.material.depthWrite = orig.depthWrite;
        }
      });
    };
  }, [visionMode, scene, edgeLineMat]);

  // 4D Solar Time Scrubber + Utsav Moods (Pratahkal Dawn, Gangaur Rose Dusk, Deepotsav)
  useEffect(() => {
    const moodMap = {
      dawn: {
        pos: [28, 12, 16],
        sunCol: new THREE.Color('#ffaf7a'),
        bgCol: new THREE.Color('#3b2029'),
        sunInt: 2.6,
        hemiInt: 1.05
      },
      gangaur: {
        pos: [-26, 10, -14],
        sunCol: new THREE.Color('#ff8f7d'),
        bgCol: new THREE.Color('#381628'),
        sunInt: 2.25,
        hemiInt: 0.92
      },
      deepotsav: {
        pos: [12, 22, -18],
        sunCol: new THREE.Color('#7b9dff'),
        bgCol: new THREE.Color('#07040f'),
        sunInt: 0.48,
        hemiInt: 0.44
      }
    };

    if (utsavMood !== 'auto' && moodMap[utsavMood]) {
      const m = moodMap[utsavMood];
      scene.traverse((obj) => {
        if (obj.isDirectionalLight) {
          obj.position.set(m.pos[0], m.pos[1], m.pos[2]);
          obj.color.copy(m.sunCol);
          obj.intensity = m.sunInt;
        } else if (obj.isHemisphereLight) {
          obj.intensity = m.hemiInt;
        }
      });
      if (scene.background && scene.background.isColor) scene.background.copy(m.bgCol);
      if (scene.fog) scene.fog.color.copy(m.bgCol);
      return;
    }

    if (solarTime === null || solarTime === undefined) return;
    const t = THREE.MathUtils.clamp(solarTime, 0, 1);
    const angle = t * Math.PI * 1.12;
    const sx = Math.cos(angle) * 35;
    const sy = Math.max(4, Math.sin(angle) * 38);
    const sz = 14 - t * 44;

    if (t < 0.35) {
      _sunTmp.copy(_dawnCol).lerp(_noonCol, t / 0.35);
      _bgTmp.copy(_bgDawn).lerp(_bgNoon, t / 0.35);
    } else if (t < 0.72) {
      _sunTmp.copy(_noonCol).lerp(_goldCol, (t - 0.35) / 0.37);
      _bgTmp.copy(_bgNoon).lerp(_bgGold, (t - 0.35) / 0.37);
    } else {
      _sunTmp.copy(_goldCol).lerp(_nightCol, (t - 0.72) / 0.28);
      _bgTmp.copy(_bgGold).lerp(_bgNight, (t - 0.72) / 0.28);
    }

    const nightAmt = THREE.MathUtils.smoothstep(t, 0.72, 0.98);
    scene.traverse((obj) => {
      if (obj.isDirectionalLight) {
        obj.position.set(sx, sy, sz);
        obj.color.copy(_sunTmp);
        obj.intensity = THREE.MathUtils.lerp(2.5, 0.5, nightAmt);
      } else if (obj.isHemisphereLight) {
        obj.intensity = THREE.MathUtils.lerp(0.95, 0.45, nightAmt);
      }
    });

    if (scene.background && scene.background.isColor) scene.background.copy(_bgTmp);
    if (scene.fog) scene.fog.color.copy(_bgTmp);
  }, [solarTime, utsavMood, scene]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (scanPlaneRef.current && visionMode === 'lidar') {
      const offset = ((t * 6.5) % 36) - 28;
      scanPlaneRef.current.position.set(0, 4.5, camera.position.z + offset);
    }
    if (scanMatRef.current) {
      scanMatRef.current.uniforms.uTime.value = t;
    }
    if (onTelemetry && t - lastTelRef.current > 0.35) {
      lastTelRef.current = t;
      onTelemetry(Math.round(Math.abs(camera.position.z - 12) / 2) * 2);
    }
  });

  return (
    <>
      {/* Royal Marigold & Rose Pushpa-Varsha + Deepotsav Floating Diyas */}
      <PushpaVarsha
        burstTrigger={petalBurstTrigger}
        continuous={utsavMood === 'gangaur'}
        origin={[0, 10.5, -10]}
        spread={[18, 22]}
      />
      <DeepotsavDiyas active={utsavMood === 'deepotsav'} />

      {/* Surface-Sampled Elevation-Mapped LiDAR Point Cloud */}
      <points ref={lidarPointsRef} visible={false} userData={{ _is4DOverlay: true }}>
        <bufferGeometry />
        <pointsMaterial
          size={0.095}
          vertexColors
          transparent
          opacity={0.92}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Architectural Metric Floor Grid in X-Ray & LiDAR modes */}
      {(visionMode === 'xray' || visionMode === 'lidar') && (
        <gridHelper
          args={[180, 90, visionMode === 'xray' ? '#e7c67f' : '#3de0cb', '#1d3242']}
          position={[0, 0.06, -40]}
        />
      )}

      {/* Sleek Volumetric Laser Scan Sheet in LiDAR mode */}
      {visionMode === 'lidar' && (
        <mesh ref={scanPlaneRef} userData={{ _is4DOverlay: true }}>
          <planeGeometry args={[28, 13]} />
          <shaderMaterial
            ref={scanMatRef}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            uniforms={{ uTime: { value: 0 } }}
            vertexShader={`
              varying vec2 vUv;
              void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
              }
            `}
            fragmentShader={`
              uniform float uTime;
              varying vec2 vUv;
              void main() {
                float border = smoothstep(0.42, 0.5, abs(vUv.x - 0.5)) + smoothstep(0.42, 0.5, abs(vUv.y - 0.5));
                float grid = smoothstep(0.92, 0.99, sin(vUv.x * 44.0)) + smoothstep(0.92, 0.99, sin(vUv.y * 24.0));
                float alpha = clamp(border * 0.25 + grid * 0.08, 0.0, 0.35);
                vec3 col = mix(vec3(0.24, 0.88, 0.8), vec3(0.95, 0.78, 0.42), vUv.y);
                gl_FragColor = vec4(col, alpha);
              }
            `}
          />
        </mesh>
      )}
    </>
  );
}
