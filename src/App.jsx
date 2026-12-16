import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import Lenis from 'lenis';
import {
  ArrowDown,
  Compass,
  Menu,
  Pause,
  Play,
  RotateCcw,
  X
} from 'lucide-react';
import PalaceJourneyScene from './three/PalaceJourneyScene';
import Preloader from './components/Preloader';
import CanvasErrorBoundary from './components/CanvasErrorBoundary';
import SpatialDock from './components/SpatialDock';
import RajasthaniAudioPlayer from './components/RajasthaniAudioPlayer';
import { JOURNEY_STAGES, MAIN_WELCOME, MONUMENTS } from './data/monuments';
import { RAJASTHANI_TRACKS, RAJASTHAN_KHASIYAT } from './data/rajasthanCulture';

const MonumentModal = lazy(() => import('./components/MonumentModal'));

export default function App() {
  const journeyRef = useRef(null);
  const lenisRef = useRef(null);
  const progressRef = useRef(0);
  const dragOffsetRef = useRef({
    yaw: 0,
    pitch: 0,
    mx: 0,
    my: 0,
    down: false,
    lx: 0,
    ly: 0
  });

  const [ready, setReady] = useState(false);
  const [scrolledNav, setScrolledNav] = useState(false);
  const [inAfter, setInAfter] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);
  const [activeHotspot, setActiveHotspot] = useState(null);
  const [activeMonument, setActiveMonument] = useState(null);
  const modalOpenRef = useRef(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [visionMode, setVisionMode] = useState('royal');
  const [solarTime, setSolarTime] = useState(null);
  const [utsavMood, setUtsavMood] = useState('auto');
  const [petalBurstTrigger, setPetalBurstTrigger] = useState(0);
  const [depthZ, setDepthZ] = useState(0);
  const [playTriggerCount, setPlayTriggerCount] = useState(0);
  const [audioStatus, setAudioStatus] = useState({ playing: false, track: null });
  const audioApiRef = useRef(null);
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

  // Initialize Lenis smooth scroll & sync with 3D progress
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      virtualScroll: () => !modalOpenRef.current
    });
    lenisRef.current = lenis;

    const updateProgress = (scrollY) => {
      const journeyEl = journeyRef.current;
      if (!journeyEl) return;
      const journeyH = journeyEl.offsetHeight;
      const scrollable = Math.max(1, journeyH - window.innerHeight);
      const p = Math.min(1, Math.max(0, scrollY / scrollable));
      progressRef.current = p;

      setScrolledNav(scrollY > 40);
      // Fade HUD captions cleanly BEFORE #heritage rises into the lower viewport
      setInAfter(scrollY > journeyH - window.innerHeight * 0.45);
    };

    lenis.on('scroll', ({ scroll }) => updateProgress(scroll));
    updateProgress(window.scrollY);

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      // Spring back drag look-around smoothly when released
      const d = dragOffsetRef.current;
      if (!d.down) {
        d.yaw *= 0.92;
        d.pitch *= 0.92;
      }
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const onResize = () => updateProgress(window.scrollY);
    window.addEventListener('resize', onResize);

    // Fallback ready trigger in case Suspense resolves immediately
    const t = setTimeout(() => setReady(true), 250);

    return () => {
      clearTimeout(t);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      lenis.destroy();
    };
  }, []);

  // Pause Lenis background scroll while monument modal is open without blocking modal wheel events
  useEffect(() => {
    modalOpenRef.current = Boolean(activeMonument);
    if (!lenisRef.current) return;
    if (activeMonument) lenisRef.current.stop();
    else lenisRef.current.start();
  }, [activeMonument]);

  const scrollToProgress = (p) => {
    setMobileMenu(false);
    setActiveHotspot(null);
    const journeyEl = journeyRef.current;
    if (!journeyEl || !lenisRef.current) return;
    const targetY = p * Math.max(1, journeyEl.offsetHeight - window.innerHeight);
    lenisRef.current.scrollTo(targetY, { duration: 1.5 });
  };

  const openMonumentWorld = (id) => {
    setActiveMonument(id);
  };

  const scrollToSection = (selector) => {
    setMobileMenu(false);
    setActiveHotspot(null);
    const el = document.querySelector(selector);
    if (!el || !lenisRef.current) return;
    lenisRef.current.scrollTo(el, { duration: 1.4 });
  };

  const handlePointerDown = (e) => {
    if (e.target.closest('nav, button, a, input, .spatial-dock, .hotspot-pin, .hotspot-drawer, .mobile-drawer, .swagat-drawer')) return;
    dragOffsetRef.current.down = true;
    dragOffsetRef.current.lx = e.clientX;
    dragOffsetRef.current.ly = e.clientY;
    dragOffsetRef.current.isTouch = e.pointerType === 'touch';
  };

  const handlePointerMove = (e) => {
    const d = dragOffsetRef.current;
    if (e.pointerType !== 'touch') {
      d.mx = e.clientX / window.innerWidth - 0.5;
      d.my = e.clientY / window.innerHeight - 0.5;
    }
    if (d.down) {
      const dx = e.clientX - d.lx;
      const dy = e.clientY - d.ly;
      // On touch screens, only rotate camera horizontally so vertical swipe scrolls natively without jitter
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
    dragOffsetRef.current.down = false;
  };

  const preloadMonument = (m) => {
    if (!m?.preloadTextures) return;
    m.preloadTextures.forEach((url) => {
      try {
        useTexture.preload(url);
      } catch {
        // Ignore preload error on hover
      }
    });
  };

  const handleCardPointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const activeStage = JOURNEY_STAGES[stageIdx] || JOURNEY_STAGES[0];
  const showHero = stageIdx === 0 && !inAfter;
  const showStageCaption = stageIdx > 0 && !inAfter;

  return (
    <div
      className="app-shell"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <Preloader ready={ready} />

      {/* Fixed Full-Viewport 3D Architectural Canvas (pauses when modal open for 60 FPS) */}
      <div className="canvas-backdrop" aria-hidden="true">
        <CanvasErrorBoundary>
          <Canvas
            shadows={!isMobileViewport}
            frameloop={activeMonument ? 'never' : 'always'}
            dpr={isMobileViewport ? 1 : [1, 1.25]}
            camera={{ fov: 50, near: 0.3, far: 500 }}
            gl={{ antialias: !isMobileViewport, powerPreference: 'high-performance' }}
            onCreated={() => setReady(true)}
          >
            <Suspense fallback={null}>
              <PalaceJourneyScene
                progressRef={progressRef}
                dragOffsetRef={dragOffsetRef}
                activeHotspot={activeHotspot}
                onSelectHotspot={setActiveHotspot}
                onStageChange={setStageIdx}
                visionMode={visionMode}
                solarTime={solarTime}
                utsavMood={utsavMood}
                petalBurstTrigger={petalBurstTrigger}
                onTelemetry={setDepthZ}
              />
            </Suspense>
          </Canvas>
        </CanvasErrorBoundary>
      </div>

      {/* Subtle Vignette & Frosted Editorial Top Navbar */}
      <header className={`top-nav ${scrolledNav || inAfter ? 'is-frosted' : ''}`}>
        <button
          type="button"
          className="brand-mark"
          onClick={() => scrollToProgress(0)}
        >
          JAIPUR
        </button>

        <nav className="nav-links" aria-label="Primary Navigation">
          <button type="button" onClick={() => scrollToProgress(0)}>
            ARRIVAL
          </button>
          <button type="button" onClick={() => scrollToProgress(0.22)}>
            POL GATE
          </button>
          <button type="button" onClick={() => scrollToProgress(0.42)}>
            CHARBAGH
          </button>
          <button type="button" onClick={() => scrollToProgress(0.8)}>
            DARBAR HALL
          </button>
          <button type="button" onClick={() => scrollToSection('#heritage')}>
            PALACES
          </button>
        </nav>

        <div className="nav-actions">
          <RajasthaniAudioPlayer
            stageIdx={stageIdx}
            playTriggerCount={playTriggerCount}
            apiRef={audioApiRef}
            onStatusChange={setAudioStatus}
          />
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileMenu(true)}
            aria-label="Open Navigation Menu"
          >
            <Menu size={18} />
          </button>
        </div>
      </header>

      {/* Mobile Fullscreen Navigation Drawer */}
      {mobileMenu && (
        <div className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
          <button
            type="button"
            className="mobile-drawer-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Close Menu"
          >
            <X size={22} />
          </button>
          <span className="eyebrow">ROYAL WALKTHROUGH</span>
          <div className="mobile-drawer-links">
            {JOURNEY_STAGES.map((st) => (
              <button key={st.id} type="button" onClick={() => scrollToProgress(st.t)}>
                {st.label} — {st.subtitle}
              </button>
            ))}
            <button type="button" onClick={() => scrollToSection('#heritage')}>
              07 · Five Royal Monuments
            </button>
          </div>
        </div>
      )}

      {/* Hero Editorial Overlay with Soft Scrim */}
      <section className={`hero-overlay ${showHero ? 'is-visible' : ''}`} aria-label="Introduction">
        <div className="hero-scrim" />
        <div className="hero-content">
          <span className="hero-kicker">खम्मा घणी हुकुम · पधारो म्हारे देश · EST. 1727</span>
          <h1>JAIPUR</h1>
          <p className="hero-subtitle">The Royal Dimension</p>
          <p className="hero-quote">
            Walk through sculpted sandstone gateways, reflecting Charbagh pools, and mirrored Darbar halls — accompanied by traditional Rajasthani Maand &amp; Kesariya Balam folk melodies.
          </p>
          <div className="hero-cta-row">
            <button
              type="button"
              className="btn-gold"
              onClick={() => {
                setPlayTriggerCount((c) => c + 1);
                setPetalBurstTrigger((c) => c + 1);
                scrollToProgress(0.22);
              }}
            >
              ENTER THE PALACE · पधारो सा
            </button>
            <button type="button" className="btn-outline" onClick={() => scrollToSection('#heritage')}>
              5 MONUMENT WORLDS
            </button>
          </div>
        </div>
        <div className="scroll-cue">
          <ArrowDown size={14} />
          <span>SCROLL TO WALK INSIDE</span>
        </div>
      </section>

      {/* Royal Sipahi Khamma Ghani Welcome Ribbon at Pol Gate */}
      <div className={`sipahi-welcome ${stageIdx === 1 && !inAfter ? 'is-visible' : ''}`}>
        <span className="sipahi-badge">RAJPUT DWARPAL · ROYAL SALUTE</span>
        <p className="sipahi-hindi">{MAIN_WELCOME.rajasthani}</p>
        <p className="sipahi-eng">{MAIN_WELCOME.english}</p>
      </div>

      {/* Floating Story Caption for Active 3D Zone (Zero overlap with #heritage) */}
      <aside
        className={`stage-hud ${showStageCaption ? 'is-visible' : ''} align-${activeStage.align}`}
        aria-live="polite"
      >
        <div className="caption-card">
          <span className="eyebrow">{activeStage.label}</span>
          <h2>{activeStage.title}</h2>
          <p>{activeStage.description}</p>
        </div>
      </aside>

      {/* Interactive Architectural Hotspot Info Drawer */}
      {activeHotspot && !inAfter && (
        <aside className="hotspot-drawer">
          <div className="hotspot-drawer-head">
            <span className="eyebrow">{activeHotspot.tag}</span>
            <button
              type="button"
              className="icon-close"
              onClick={() => setActiveHotspot(null)}
              aria-label="Close Architectural Note"
            >
              <X size={15} />
            </button>
          </div>
          <h4>{activeHotspot.title}</h4>
          <p>{activeHotspot.detail}</p>
        </aside>
      )}

      {/* Interactive Right-Side Chapter Rail */}
      <aside
        className={`chapter-rail ${inAfter ? 'is-hidden' : ''}`}
        aria-label="3D Journey Chapters"
      >
        {JOURNEY_STAGES.map((st, i) => (
          <button
            key={st.id}
            type="button"
            className={`rail-node ${stageIdx === i ? 'active' : ''}`}
            onClick={() => scrollToProgress(st.t)}
            aria-label={`Jump to ${st.label}`}
          >
            <span className="rail-tooltip">{st.label}</span>
            <span className="rail-dot" />
          </button>
        ))}
      </aside>

      <SpatialDock
        visible={stageIdx > 0 && !inAfter && !activeMonument}
        visionMode={visionMode}
        onChangeVision={setVisionMode}
        solarTime={solarTime}
        onChangeSolar={setSolarTime}
        utsavMood={utsavMood}
        onChangeUtsavMood={setUtsavMood}
        depthZ={depthZ}
      />

      {/* Scroll Spacer Driving the Continuous 3D Palace Walkthrough */}
      <div ref={journeyRef} className="journey-track" />

      {/* ============================================================
          EDITORIAL ARCHIVE: 4 ROYAL MONUMENTS & ARCHITECTURAL NOTES
         ============================================================ */}
      <main className="after-section">
        <section id="heritage" className="heritage-section">
          <div className="section-header">
            <span className="eyebrow">ARCHITECTURAL ARCHIVE · INTERACTIVE 3D WORLDS</span>
            <h2>Five Royal Monuments, Five Geometries of Jaipur</h2>
            <p className="section-lede">
              Select any royal monument or astronomical observatory to step directly inside its 3D pavilion, inspect carved arches, and browse curated 2K archival plates.
            </p>
          </div>

          <div className="monument-grid">
            {MONUMENTS.map((m) => (
              <article
                key={m.id}
                className="monument-card"
                onMouseEnter={() => preloadMonument(m)}
                onFocus={() => preloadMonument(m)}
                onPointerMove={handleCardPointerMove}
                onClick={() => openMonumentWorld(m.id)}
              >
                <div className="card-media">
                  <img
                    src={m.cardImage}
                    alt={`${m.name} — ${m.subtitle}`}
                    style={{ objectPosition: m.cardPosition }}
                    loading="lazy"
                  />
                  <div className="card-scrim" />
                  <span className="card-badge">3D ARCHITECTURAL WALK · {m.zones.length} ZONES</span>
                  <span className="card-year">{m.year}</span>
                </div>

                <div className="card-body">
                  <div className="card-title-row">
                    <h3>{m.name}</h3>
                    <span className="card-sub">{m.subtitle}</span>
                  </div>
                  <p className="card-desc">{m.summary}</p>
                  {m.proptechSpec && <div className="card-spec-line">{m.proptechSpec}</div>}

                  <div className="card-stats">
                    {m.stats.map((s) => (
                      <div key={s.label}>
                        <b>{s.value}</b>
                        <span>{s.label}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="card-cta"
                    onClick={(e) => {
                      e.stopPropagation();
                      openMonumentWorld(m.id);
                    }}
                  >
                    <span>ENTER 3D ARCHITECTURE</span>
                    <span className="cta-arrow" aria-hidden="true">→</span>
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="city-facts">
            <div>
              <b>1727</b>
              <span>Year Maharaja Sawai Jai Singh II laid out Jaipur on a nine-square Vastu grid</span>
            </div>
            <div>
              <b>953</b>
              <span>Carved sandstone jharokhas cooling Hawa Mahal through passive Venturi airflow</span>
            </div>
            <div>
              <b>2019</b>
              <span>Walled City of Jaipur inscribed on the UNESCO World Heritage List</span>
            </div>
          </div>

          <div className="khasiyat-showcase">
            <div className="section-header khasiyat-header">
              <span className="eyebrow">पधारो म्हारे देश · ESSENCE OF RAJASTHAN</span>
              <h3>शाही स्वागत एवं राजस्थान की ख़ासियत</h3>
              <p className="section-lede">
                राजस्थानी संस्कृति का सार — अतिथि सत्कार, केसरिया मान, लोक मांड संगीत, और मरुधरा की अनमोल स्थापत्य व हस्तशिल्प धरोहर।
              </p>
            </div>
            <div className="khasiyat-grid">
              {RAJASTHAN_KHASIYAT.map((item) => {
                const linkedTrack = RAJASTHANI_TRACKS[item.trackIndex];
                const isThisPlaying = audioStatus.trackIdx === item.trackIndex && audioStatus.playing;
                return (
                  <article key={item.badge} className={`khasiyat-card ${isThisPlaying ? 'is-playing' : ''}`}>
                    <div className="khasiyat-item-top">
                      <span className="eyebrow">{item.badge}</span>
                      {linkedTrack && (
                        <button
                          type="button"
                          className={`khasiyat-play-btn ${isThisPlaying ? 'active' : ''}`}
                          onClick={() => audioApiRef.current?.playTrackIndex(item.trackIndex)}
                        >
                          {isThisPlaying ? <Pause size={12} /> : <Play size={12} />}
                          <span>{isThisPlaying ? 'PLAYING' : `बजाएं · ${linkedTrack.shortLabel}`}</span>
                        </button>
                      )}
                    </div>
                    <h4>{item.titleHi}</h4>
                    <small>{item.titleEn}</small>
                    <p>{item.detail}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="explore" className="explore-section">
          <div className="explore-inner">
            <div className="explore-copy">
              <span className="eyebrow">CONTINUE EXPLORATION</span>
              <h2>Walk the Royal Axis Again</h2>
              <p className="section-lede">
                Return to the sandstone forecourt or step straight into any palace courtyard. Drag anywhere inside the 3D scene to inspect ceiling frescoes, jali screens, and chhatris.
              </p>
              <div className="explore-actions">
                <button type="button" className="btn-gold" onClick={() => scrollToProgress(0)}>
                  <RotateCcw size={14} />
                  <span>REPLAY 3D JOURNEY</span>
                </button>
              </div>
            </div>

            <div className="explore-quick">
              <span className="eyebrow">DIRECT PALACE PORTALS</span>
              <div className="quick-links">
                {MONUMENTS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className="quick-portal-btn"
                    onClick={() => openMonumentWorld(m.id)}
                  >
                    <Compass size={14} />
                    <span>{m.name}</span>
                    <small>{m.year}</small>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <footer className="site-footer">
            <small>
              Built with React Three Fiber, Three.js, Postprocessing, Lenis & GSAP · Architectural plates sourced from Wikimedia Commons & 6K/4K 360° panoramas.
            </small>
          </footer>
        </section>
      </main>

      {/* Dedicated Interactive 3D Monument Modal (lazy-loaded for fast initial page latency) */}
      {activeMonument && (
        <Suspense fallback={null}>
          <MonumentModal
            monumentId={activeMonument}
            onClose={() => setActiveMonument(null)}
            onSwitch={(id) => setActiveMonument(id)}
            audioStatus={audioStatus}
            onToggleMusic={() => audioApiRef.current?.togglePlay()}
            onNextTrack={() => audioApiRef.current?.nextTrack()}
          />
        </Suspense>
      )}
    </div>
  );
}
