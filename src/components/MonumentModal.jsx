import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useProgress } from '@react-three/drei';
import Lenis from 'lenis';
import { X, Compass, Images, Music, Pause, Play, SkipForward } from 'lucide-react';
import MonumentWorldScene from '../three/MonumentWorlds';
import CanvasErrorBoundary from './CanvasErrorBoundary';
import SpatialDock from './SpatialDock';
import { MONUMENTS } from '../data/monuments';

function SceneLoaderOverlay() {
  const { active, progress } = useProgress();
  if (!active) return null;

  return (
    <div className="modal-loader" role="status" aria-live="polite">
      <div className="modal-loader-ring" />
      <span className="eyebrow">LOADING 3D ARCHITECTURE</span>
      <strong>{Math.round(progress)}%</strong>
    </div>
  );
}

export default function MonumentModal({
  monumentId,
  onClose,
  onSwitch,
  audioStatus,
  onToggleMusic,
  onNextTrack
}) {
  const monument = MONUMENTS.find((m) => m.id === monumentId);
  const scrollRef = useRef(null);
  const spacerRef = useRef(null);
  const modalLenisRef = useRef(null);
  const progressRef = useRef(0);
  const dragRef = useRef({ yaw: 0, pitch: 0, mx: 0, my: 0, down: false, lx: 0, ly: 0 });
  const greetTimerRef = useRef(null);
  const lastIntroRef = useRef(true);
  const lastZoneRef = useRef(0);

  const [zoneIdx, setZoneIdx] = useState(0);
  const [showIntro, setShowIntro] = useState(true);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [activeGreet, setActiveGreet] = useState(null);
  const [visionMode, setVisionMode] = useState('royal');
  const [solarTime, setSolarTime] = useState(null);
  const [utsavMood, setUtsavMood] = useState('auto');
  const [eraMode, setEraMode] = useState('royal');
  const [depthZ, setDepthZ] = useState(0);
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 760
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Dedicated Lenis smooth-scroll instance for zero-lag inertia inside the 3D monument
  useEffect(() => {
    const wrapper = scrollRef.current;
    const content = spacerRef.current;
    if (!wrapper || !content || !monument) return;

    const lenis = new Lenis({
      wrapper,
      content,
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.9
    });
    modalLenisRef.current = lenis;

    const syncScroll = (scrollTop) => {
      const max = Math.max(1, wrapper.scrollHeight - wrapper.clientHeight);
      const p = Math.min(1, Math.max(0, scrollTop / max));
      progressRef.current = p;

      const nextIntro = p < 0.065;
      if (nextIntro !== lastIntroRef.current) {
        lastIntroRef.current = nextIntro;
        setShowIntro(nextIntro);
      }

      const nextZone = Math.min(
        monument.zones.length - 1,
        Math.floor(p * monument.zones.length)
      );
      if (nextZone !== lastZoneRef.current) {
        lastZoneRef.current = nextZone;
        setZoneIdx(nextZone);
      }
    };

    lenis.on('scroll', ({ scroll }) => syncScroll(scroll));

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      const d = dragRef.current;
      if (!d.down) {
        d.yaw *= 0.92;
        d.pitch *= 0.92;
      }
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      modalLenisRef.current = null;
    };
  }, [monument]);

  useEffect(() => {
    progressRef.current = 0;
    lastIntroRef.current = true;
    lastZoneRef.current = 0;
    setZoneIdx(0);
    setShowIntro(true);
    setGalleryOpen(false);
    setActiveGreet(null);
    setEraMode('royal');
    if (modalLenisRef.current) {
      modalLenisRef.current.scrollTo(0, { immediate: true });
    } else if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    scrollRef.current?.focus({ preventScroll: true });
  }, [monumentId]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (galleryOpen) setGalleryOpen(false);
        else onClose();
      } else if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        const cur = scrollRef.current?.scrollTop || 0;
        modalLenisRef.current?.scrollTo(cur + window.innerHeight * 0.55, { duration: 0.9 });
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        const cur = scrollRef.current?.scrollTop || 0;
        modalLenisRef.current?.scrollTo(Math.max(0, cur - window.innerHeight * 0.55), { duration: 0.9 });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      if (greetTimerRef.current) clearTimeout(greetTimerRef.current);
    };
  }, [onClose, galleryOpen]);

  const handleGuardGreet = useCallback(
    (guardId) => {
      if (!monument?.greetings?.[guardId]) return;
      setActiveGreet(monument.greetings[guardId]);
      if (greetTimerRef.current) clearTimeout(greetTimerRef.current);
      greetTimerRef.current = setTimeout(() => setActiveGreet(null), 4600);
    },
    [monument]
  );

  if (!monument) return null;

  const jumpToZone = (idx) => {
    const el = scrollRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const targetProgress = (idx + 0.35) / monument.zones.length;
    if (modalLenisRef.current) {
      modalLenisRef.current.scrollTo(targetProgress * max, { duration: 1.25 });
    } else {
      el.scrollTo({ top: targetProgress * max, behavior: 'smooth' });
    }
  };

  const handlePointerDown = (e) => {
    if (e.target.closest('button, a, input, .spatial-dock, .modal-gallery-drawer, .modal-zone-rail')) return;
    dragRef.current.down = true;
    dragRef.current.lx = e.clientX;
    dragRef.current.ly = e.clientY;
    dragRef.current.isTouch = e.pointerType === 'touch';
  };

  const handlePointerMove = (e) => {
    const d = dragRef.current;
    if (e.pointerType !== 'touch') {
      d.mx = e.clientX / window.innerWidth - 0.5;
      d.my = e.clientY / window.innerHeight - 0.5;
    }
    if (d.down) {
      const dx = e.clientX - d.lx;
      const dy = e.clientY - d.ly;
      if (!d.isTouch || Math.abs(dx) > Math.abs(dy)) {
        d.yaw -= dx * 0.005;
      }
      if (!d.isTouch) {
        d.pitch = Math.max(-0.45, Math.min(0.45, d.pitch + dy * 0.004));
      }
      d.lx = e.clientX;
      d.ly = e.clientY;
    }
  };

  const handlePointerUp = () => {
    dragRef.current.down = false;
  };

  const currentZone = monument.zones[zoneIdx];

  return (
    <div
      className="modal-root"
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label={`${monument.name} 3D Architectural Experience`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Dedicated 3D Palace Canvas */}
      <div className="modal-canvas-wrap">
        <CanvasErrorBoundary>
          <Canvas
            shadows={!isMobileViewport}
            dpr={isMobileViewport ? 1 : [1, 1.25]}
            camera={{ fov: 50, near: 0.2, far: 400 }}
            gl={{ antialias: !isMobileViewport, powerPreference: 'high-performance' }}
          >
            <Suspense fallback={null}>
              <MonumentWorldScene
                monumentId={monument.id}
                progressRef={progressRef}
                dragRef={dragRef}
                onGuardGreet={handleGuardGreet}
                visionMode={visionMode}
                solarTime={solarTime}
                utsavMood={utsavMood}
                eraMode={eraMode}
                onTelemetry={setDepthZ}
              />
            </Suspense>
          </Canvas>
          <SceneLoaderOverlay />
        </CanvasErrorBoundary>
      </div>

      {/* Top Bar */}
      <div className="modal-topbar">
        <button type="button" className="glass-btn" onClick={onClose}>
          <X size={15} />
          <span>CLOSE PALACE</span>
        </button>

        <div className="modal-switcher" aria-label="Switch Monument">
          {MONUMENTS.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`switcher-pill ${m.id === monument.id ? 'active' : ''}`}
              onClick={() => onSwitch(m.id)}
            >
              {m.name}
            </button>
          ))}
        </div>

        <div className="modal-topbar-right">
          {onToggleMusic && (
            <div className="modal-music-pill">
              <button
                type="button"
                className={`glass-btn ${audioStatus?.playing ? 'is-on' : ''}`}
                onClick={onToggleMusic}
                title="Play / Pause Rajasthani Folk Song"
              >
                {audioStatus?.playing ? <Pause size={14} /> : <Play size={14} />}
                <Music size={14} />
                <span className="dock-hide-sm">{audioStatus?.playing ? 'केसरिया बालम' : 'PLAY SONG'}</span>
              </button>
              {onNextTrack && (
                <button
                  type="button"
                  className="glass-btn"
                  onClick={onNextTrack}
                  title="Switch Rajasthani Song"
                  aria-label="Next Rajasthani Song"
                >
                  <SkipForward size={14} />
                </button>
              )}
            </div>
          )}
          <button
            type="button"
            className="glass-btn"
            onClick={() => setGalleryOpen((v) => !v)}
          >
            <Images size={15} />
            <span>{galleryOpen ? 'HIDE PLATES' : 'HD PLATES'}</span>
          </button>
        </div>
      </div>

      {/* Proximity-Triggered Sipahi Khamma Ghani Toast */}
      {activeGreet && !showIntro && (
        <div className="guard-toast" role="status">
          <span className="sipahi-badge">RAJPUT SIPAHI · KHAMMA GHANI</span>
          <p className="sipahi-hindi">{activeGreet.rajasthani}</p>
          <p className="sipahi-eng">{activeGreet.english}</p>
        </div>
      )}

      {/* Intro Hero Title + Rajasthani Sipahi Greeting */}
      <div className={`modal-intro ${showIntro ? 'visible' : ''}`}>
        <span className="eyebrow">
          {monument.year} · {monument.architect}
        </span>
        <h2>{monument.name}</h2>
        <p>{monument.subtitle}</p>
        {monument.welcome && (
          <div className="modal-sipahi-card">
            <span className="sipahi-badge">RAJPUT DWARPAL · KHAMMA GHANI</span>
            <p className="sipahi-hindi">{monument.welcome.rajasthani}</p>
            <p className="sipahi-eng">{monument.welcome.english}</p>
          </div>
        )}
      </div>

      {/* Active Architectural Zone Caption + Historical Importance */}
      <div className={`modal-caption ${!showIntro ? 'visible' : ''}`}>
        <div key={zoneIdx} className="caption-card motion-enter">
          <span className="eyebrow">
            ZONE 0{zoneIdx + 1} / 0{monument.zones.length} · {currentZone.tag}
          </span>
          <h3>{currentZone.title}</h3>
          <p>{currentZone.caption}</p>
          {currentZone.importance && (
            <div className="importance-box">
              <span>ARCHITECTURAL IMPORTANCE</span>
              <p>{currentZone.importance}</p>
            </div>
          )}
          {monument.proptechSpec && (
            <div className="spec-chip">{monument.proptechSpec}</div>
          )}
          {monument.timeline && zoneIdx === monument.zones.length - 1 && (
            <div className="inline-chronicle">
              <span className="eyebrow">HERITAGE CHRONICLE</span>
              {monument.timeline.map((item) => (
                <div key={item.year} className="inline-chronicle-row">
                  <b>{item.year}</b>
                  <span>{item.title} — {item.note}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Zone 05 Finale: Monument-Specific Historical Timeline Chronicle */}
      {monument.timeline && (
        <aside
          className={`modal-chronicle ${zoneIdx === monument.zones.length - 1 ? 'visible' : ''}`}
          aria-label={`${monument.name} Historical Chronicle`}
        >
          <span className="eyebrow">HERITAGE & ENGINEERING CHRONICLE</span>
          <h4>{monument.name} · History</h4>
          <div className="chronicle-list">
            {monument.timeline.map((item) => (
              <div key={item.year} className="chronicle-item">
                <b>{item.year}</b>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.note}</p>
                </div>
              </div>
            ))}
          </div>
        </aside>
      )}

      {/* Interactive 4-Zone Stepper inside Monument Modal */}
      <aside className="modal-zone-rail" aria-label="Monument Walk Zones">
        {monument.zones.map((z, idx) => (
          <button
            key={z.title}
            type="button"
            className={`rail-node ${zoneIdx === idx ? 'active' : ''}`}
            onClick={() => jumpToZone(idx)}
            aria-label={`Jump to ${z.title}`}
          >
            <span className="rail-tooltip">0{idx + 1} · {z.title}</span>
            <span className="rail-dot" />
          </button>
        ))}
      </aside>

      <SpatialDock
        visible={!showIntro}
        visionMode={visionMode}
        onChangeVision={setVisionMode}
        solarTime={solarTime}
        onChangeSolar={setSolarTime}
        utsavMood={utsavMood}
        onChangeUtsavMood={setUtsavMood}
        depthZ={depthZ}
        eraMode={zoneIdx === monument.zones.length - 1 ? eraMode : null}
        onChangeEra={zoneIdx === monument.zones.length - 1 ? setEraMode : null}
      />

      {/* Scroll Hint */}
      <div className="modal-hint">
        <Compass size={14} />
        <span>SCROLL TO WALK INSIDE · DRAG TO LOOK AROUND · ESC TO EXIT</span>
      </div>

      {/* Curated Exclusive HD Photo Plates Drawer */}
      {galleryOpen && (
        <div className="modal-gallery-drawer" data-lenis-prevent>
          <div className="gallery-drawer-head">
            <h4>Architectural Photography Plates — {monument.name}</h4>
            <button type="button" className="icon-close" onClick={() => setGalleryOpen(false)}>
              <X size={16} />
            </button>
          </div>
          <div className="gallery-grid">
            {monument.gallery.map((src, i) => (
              <figure key={i} className="gallery-item">
                <img src={src} alt={`${monument.name} architectural view ${i + 1}`} loading="lazy" />
              </figure>
            ))}
          </div>
        </div>
      )}

      {/* Single Clean Lenis Scroll Driver */}
      <div ref={scrollRef} className="modal-scroll" data-lenis-prevent tabIndex={-1}>
        <div ref={spacerRef} className="modal-scroll-spacer" />
      </div>
    </div>
  );
}
