interface HUDProps {
  texture: number;
  onTextureChange: (v: number) => void;
}

export default function HUD({ texture }: HUDProps) {
  const percent = Math.round(texture * 100);

  const silkyOpacity = 0.35 + (1 - texture) * 0.65;
  const raspyOpacity = 0.35 + texture * 0.65;

  return (
    <div className="hud">
      <header className="hud-top">
        <span className="hud-label">Texture</span>
        <p className="hud-prompt">How rough or silky should it sound?</p>
      </header>

      <div className="hud-track">
        <span className="hud-endpoint" style={{ opacity: raspyOpacity }}>
          Raspy
        </span>

        <div className="hud-slider">
          <div className="hud-slider-rail">
            <div
              className="hud-slider-fill"
              style={{ height: `${percent}%` }}
            />
            <div
              className="hud-slider-thumb"
              style={{ bottom: `${percent}%` }}
            />
          </div>
        </div>

        <span className="hud-endpoint" style={{ opacity: silkyOpacity }}>
          Silky
        </span>
      </div>

      <footer className="hud-bottom">
        <span className="hud-hint">Drag up &amp; down to shape the voice</span>
        <span className="hud-value">{percent}%</span>
      </footer>

      <style>{`
        .hud {
          position: absolute;
          inset: 0;
          pointer-events: none;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          padding: 52px 44px 44px;
          z-index: 10;
        }

        .hud-top {
          text-align: center;
        }

        .hud-label {
          display: block;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--text-dim);
          margin-bottom: 10px;
        }

        .hud-prompt {
          font-size: 20px;
          font-weight: 300;
          color: var(--text);
          letter-spacing: -0.01em;
          line-height: 1.3;
        }

        .hud-track {
          position: absolute;
          right: 52px;
          top: 50%;
          transform: translateY(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
          height: 240px;
        }

        .hud-endpoint {
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--text);
          transition: opacity 0.5s ease;
        }

        .hud-slider {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .hud-slider-rail {
          position: relative;
          width: 1.5px;
          height: 100%;
          background: rgba(255, 255, 255, 0.06);
          border-radius: 1px;
        }

        .hud-slider-fill {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          background: linear-gradient(to top, transparent, var(--accent));
          border-radius: 1px;
          transition: height 0.12s ease-out;
        }

        .hud-slider-thumb {
          position: absolute;
          left: 50%;
          transform: translate(-50%, 50%);
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--accent);
          box-shadow: 0 0 16px rgba(160, 140, 255, 0.6),
                      0 0 4px rgba(160, 140, 255, 0.3);
          transition: bottom 0.12s ease-out;
        }

        .hud-bottom {
          text-align: center;
          display: flex;
          flex-direction: column;
          gap: 8px;
          align-items: center;
        }

        .hud-hint {
          font-size: 12px;
          font-weight: 400;
          color: var(--text-dim);
          letter-spacing: 0.02em;
        }

        .hud-value {
          font-size: 13px;
          font-weight: 400;
          font-variant-numeric: tabular-nums;
          color: var(--text-dim);
          letter-spacing: 0.04em;
          opacity: 0.6;
        }
      `}</style>
    </div>
  );
}
