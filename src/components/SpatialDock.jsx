import React from 'react';
import { ScanLine, SunMedium, Box, Sparkles } from 'lucide-react';

function formatSolarLabel(val) {
  if (val === null || val === undefined) return 'AUTO';
  const hour = 6 + val * 16; // 06:00 -> 22:00
  const hh = Math.floor(hour);
  const mm = Math.round((hour - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm === 60 ? 0 : mm).padStart(2, '0')}`;
}

export default function SpatialDock({
  visionMode,
  onChangeVision,
  solarTime,
  onChangeSolar,
  utsavMood = 'auto',
  onChangeUtsavMood,
  depthZ = 0,
  eraMode = null,
  onChangeEra = null,
  visible = true
}) {
  if (!visible) return null;

  return (
    <div className="spatial-dock" role="region" aria-label="2032 4D Spatial Twin Controls">
      <div className="dock-group">
        <span className="dock-tag">
          <ScanLine size={12} />
          <span>2032 TWIN</span>
        </span>
        {[
          { id: 'royal', label: 'ROYAL' },
          { id: 'lidar', label: 'LIDAR 4D' },
          { id: 'xray', label: 'X-RAY' }
        ].map((m) => (
          <button
            key={m.id}
            type="button"
            className={`dock-pill ${visionMode === m.id ? 'active' : ''}`}
            onClick={() => onChangeVision(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="dock-sep" />

      {onChangeUtsavMood && (
        <>
          <div className="dock-group">
            <span className="dock-tag">
              <Sparkles size={12} />
              <span>उत्सव MOODS</span>
            </span>
            {[
              { id: 'auto', label: 'AUTO' },
              { id: 'dawn', label: 'प्रातःकाल' },
              { id: 'gangaur', label: 'गणगौर' },
              { id: 'deepotsav', label: 'दीपोत्सव' }
            ].map((u) => (
              <button
                key={u.id}
                type="button"
                className={`dock-pill ${utsavMood === u.id ? 'active' : ''}`}
                onClick={() => onChangeUtsavMood(u.id)}
              >
                {u.label}
              </button>
            ))}
          </div>

          <div className="dock-sep" />
        </>
      )}

      <div className="dock-group dock-solar">
        <span className="dock-tag">
          <SunMedium size={12} />
          <span>4D SUN · {formatSolarLabel(solarTime)}</span>
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={solarTime ?? 0.65}
          onChange={(e) => {
            if (onChangeUtsavMood && utsavMood !== 'auto') onChangeUtsavMood('auto');
            onChangeSolar(parseFloat(e.target.value));
          }}
          aria-label="4D Solar Time Scrubber"
        />
        {solarTime !== null && (
          <button type="button" className="dock-reset" onClick={() => onChangeSolar(null)}>
            AUTO
          </button>
        )}
      </div>

      {eraMode && onChangeEra && (
        <>
          <div className="dock-sep" />
          <div className="dock-group">
            <span className="dock-tag">
              <Box size={12} />
              <span>ERA</span>
            </span>
            {[
              { id: 'blueprint', label: 'BLUEPRINT' },
              { id: 'royal', label: 'ROYAL' },
              { id: 'twin2032', label: '2032' }
            ].map((e) => (
              <button
                key={e.id}
                type="button"
                className={`dock-pill ${eraMode === e.id ? 'active' : ''}`}
                onClick={() => onChangeEra(e.id)}
              >
                {e.label}
              </button>
            ))}
          </div>
        </>
      )}

      <div className="dock-sep dock-hide-sm" />
      <span className="dock-telemetry dock-hide-sm">Z {depthZ}m</span>
    </div>
  );
}
