import React, { useEffect, useState } from 'react';

export default function Preloader({ ready }) {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => setGone(true), 380);
    return () => clearTimeout(t);
  }, [ready]);

  if (gone) return null;

  return (
    <div className={`preloader ${ready ? 'is-ready' : ''}`} aria-hidden={ready}>
      <svg
        className="preloader-arch"
        viewBox="0 0 160 190"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M24 178V84C24 58 46 42 62 32C70 27 76 18 80 12C84 18 90 27 98 32C114 42 136 58 136 84V178"
          stroke="#c9a45c"
          strokeWidth="1.5"
        />
        <path
          d="M42 178V92C42 74 56 64 66 56C72 52 76 46 80 41C84 46 88 52 94 56C104 64 118 74 118 92V178"
          stroke="#f3e3c3"
          strokeOpacity="0.6"
          strokeWidth="1.1"
        />
        <path d="M14 178H146" stroke="#c9a45c" strokeWidth="1.5" />
        <circle cx="80" cy="78" r="7" stroke="#c9a45c" strokeWidth="1.2" />
      </svg>
      <div className="preloader-wordmark">JAIPUR</div>
      <div className="preloader-sub">ARCHITECTING THE ROYAL DIMENSION</div>
      <div className="preloader-track">
        <span className="preloader-fill" />
      </div>
    </div>
  );
}
