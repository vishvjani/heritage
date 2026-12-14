import React, { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play, SkipForward, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';
import { RAJASTHANI_TRACKS, RAJASTHAN_KHASIYAT, STAGE_SWAGAT_NOTES } from '../data/rajasthanCulture';

export default function RajasthaniAudioPlayer({ stageIdx = 0, playTriggerCount = 0, apiRef, onStatusChange }) {
  const audioRef = useRef(null);
  const fadeRafRef = useRef(0);
  const userPausedRef = useRef(false);
  const startedOnceRef = useRef(false);
  const prevTrackIdxRef = useRef(0);

  const [trackIdx, setTrackIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.55);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const track = RAJASTHANI_TRACKS[trackIdx] || RAJASTHANI_TRACKS[0];
  const stageSwagat = STAGE_SWAGAT_NOTES[stageIdx] || STAGE_SWAGAT_NOTES[0];

  const fadeToVolume = (targetVol, durationMs = 1400) => {
    const audio = audioRef.current;
    if (!audio) return;
    cancelAnimationFrame(fadeRafRef.current);
    const startVol = audio.volume;
    const startTime = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      audio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t));
      if (t < 1) {
        fadeRafRef.current = requestAnimationFrame(step);
      }
    };
    fadeRafRef.current = requestAnimationFrame(step);
  };

  const startMusicSmoothly = () => {
    const audio = audioRef.current;
    if (!audio || userPausedRef.current) return;
    if (!audio.paused) {
      setPlaying(true);
      return;
    }
    audio.volume = 0.02;
    const p = audio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        startedOnceRef.current = true;
        setPlaying(true);
        fadeToVolume(muted ? 0 : volume, 1600);
      }).catch(() => {
        // Browser awaits explicit user gesture; first click/scroll will trigger
      });
    }
  };

  // Start music gracefully on first user interaction (scroll, click, or key)
  useEffect(() => {
    const onFirstGesture = () => {
      if (!startedOnceRef.current && !userPausedRef.current) {
        startMusicSmoothly();
      }
    };
    window.addEventListener('pointerdown', onFirstGesture, { passive: true });
    window.addEventListener('wheel', onFirstGesture, { passive: true });
    window.addEventListener('keydown', onFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('wheel', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
      cancelAnimationFrame(fadeRafRef.current);
    };
  }, []);

  // Triggered when user clicks "ENTER THE PALACE" or "PLAY RAJASTHANI SONG"
  useEffect(() => {
    if (playTriggerCount > 0) {
      userPausedRef.current = false;
      startMusicSmoothly();
    }
  }, [playTriggerCount]);

  // Keep playing smoothly only when switching tracks (skip initial mount double-load)
  useEffect(() => {
    if (prevTrackIdxRef.current === trackIdx) return;
    prevTrackIdxRef.current = trackIdx;
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = assetUrl(track.url);
    audio.load();
    if (playing && !userPausedRef.current) {
      audio.volume = 0.04;
      audio
        .play()
        .then(() => {
          startedOnceRef.current = true;
          fadeToVolume(muted ? 0 : volume, 900);
        })
        .catch(() => {});
    }
  }, [trackIdx]);

  // Sync volume/mute
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = muted;
    if (!muted && playing) {
      audio.volume = volume;
    }
  }, [muted, volume, playing]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      userPausedRef.current = true;
      audio.pause();
      setPlaying(false);
    } else {
      userPausedRef.current = false;
      startMusicSmoothly();
    }
  };

  const nextTrack = () => {
    userPausedRef.current = false;
    setTrackIdx((i) => (i + 1) % RAJASTHANI_TRACKS.length);
    if (!playing) setPlaying(true);
  };

  const playTrackIndex = (idx) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (trackIdx === idx && playing) {
      togglePlay();
      return;
    }
    userPausedRef.current = false;
    if (trackIdx === idx) {
      startMusicSmoothly();
    } else {
      setTrackIdx(idx);
      setPlaying(true);
    }
  };

  useEffect(() => {
    if (apiRef) {
      apiRef.current = {
        togglePlay,
        nextTrack,
        playTrackIndex,
        openSwagat: () => setDrawerOpen(true)
      };
    }
  });

  useEffect(() => {
    onStatusChange?.({ playing, track, trackIdx });
  }, [playing, track, trackIdx, onStatusChange]);

  return (
    <>
      <audio ref={audioRef} loop preload="auto" src={assetUrl(track.url)} />

      <div className="rajasthan-audio-bar" role="region" aria-label="Rajasthani Folk Music & Swagat">
        <button
          type="button"
          className={`audio-play-btn ${playing ? 'is-playing' : ''}`}
          onClick={togglePlay}
          aria-label={playing ? 'Pause Rajasthani Song' : 'Play Rajasthani Song'}
          title={playing ? 'Pause Song' : 'Play Kesariya Balam'}
        >
          {playing ? <Pause size={13} /> : <Play size={13} />}
          <span className="audio-eq" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="audio-title-text">
            {track.shortLabel}
          </span>
        </button>

        <button
          type="button"
          className="audio-icon-btn"
          onClick={nextTrack}
          aria-label="Switch Rajasthani Track"
          title="Change Rajasthani Track"
        >
          <SkipForward size={13} />
        </button>

        <button
          type="button"
          className="audio-icon-btn"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? 'Unmute Music' : 'Mute Music'}
          title={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
        </button>

        <button
          type="button"
          className={`swagat-pill-btn ${drawerOpen ? 'active' : ''}`}
          onClick={() => setDrawerOpen((v) => !v)}
          title="Rajasthani Swagat & Culture Showcase"
        >
          <Sparkles size={12} />
          <span>स्वागत & संस्कृति</span>
        </button>
      </div>

      {drawerOpen && (
        <aside className="swagat-drawer" data-lenis-prevent role="dialog" aria-label="Rajasthani Swagat & Khasiyat">
          <div className="swagat-drawer-head">
            <div>
              <span className="eyebrow">पधारो म्हारे देश · RAJASTHAN HERITAGE</span>
              <h4>शाही स्वागत एवं राजस्थान की ख़ासियत</h4>
            </div>
            <button
              type="button"
              className="icon-close"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close Swagat Drawer"
            >
              <X size={15} />
            </button>
          </div>

          <div className="swagat-quote-box">
            <span className="sipahi-badge">खम्मा घणी · LIVE ROYAL WELCOME</span>
            <p className="sipahi-hindi">{stageSwagat.hindi}</p>
            <p className="sipahi-eng">{stageSwagat.english}</p>
          </div>

          <div className="swagat-music-box">
            <div className="swagat-music-head">
              <Music size={14} />
              <span>राजस्थानी लोक संगीत (4 Folk Tracks)</span>
            </div>
            <div className="swagat-track-list">
              {RAJASTHANI_TRACKS.map((tr, idx) => (
                <button
                  key={tr.id}
                  type="button"
                  className={`swagat-track-btn ${trackIdx === idx ? 'active' : ''}`}
                  onClick={() => {
                    userPausedRef.current = false;
                    setTrackIdx(idx);
                    setPlaying(true);
                  }}
                >
                  <div>
                    <strong>{tr.titleHi}</strong>
                    <small>{tr.titleEn} · {tr.subtitle}</small>
                  </div>
                  <span>{trackIdx === idx && playing ? 'PLAYING' : 'PLAY'}</span>
                </button>
              ))}
            </div>

            <label className="swagat-vol-row">
              <span>VOLUME</span>
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => {
                  setMuted(false);
                  setVolume(parseFloat(e.target.value));
                }}
                aria-label="Music Volume"
              />
            </label>
          </div>

          <div className="khasiyat-list">
            {RAJASTHAN_KHASIYAT.map((item) => {
              const linkedTrack = RAJASTHANI_TRACKS[item.trackIndex];
              const isThisPlaying = trackIdx === item.trackIndex && playing;
              return (
                <article
                  key={item.badge}
                  className={`khasiyat-item ${isThisPlaying ? 'is-playing' : ''}`}
                >
                  <div className="khasiyat-item-top">
                    <span className="eyebrow">{item.badge}</span>
                    {linkedTrack && (
                      <button
                        type="button"
                        className={`khasiyat-play-btn ${isThisPlaying ? 'active' : ''}`}
                        onClick={() => playTrackIndex(item.trackIndex)}
                      >
                        {isThisPlaying ? <Pause size={11} /> : <Play size={11} />}
                        <span>{isThisPlaying ? 'PLAYING' : linkedTrack.shortLabel}</span>
                      </button>
                    )}
                  </div>
                  <h5>{item.titleHi}</h5>
                  <small>{item.titleEn}</small>
                  <p>{item.detail}</p>
                </article>
              );
            })}
          </div>
        </aside>
      )}
    </>
  );
}
