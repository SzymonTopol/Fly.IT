import { useEffect, useState, type RefObject } from 'react';
import { CAPITAL_COORDS, type CountryId } from '../../data/worldData.ts';
import { useUserStore } from '../../store/useUserStore.ts';

// Debug tools for testing, doesn't show up in production

interface SvgCoords {
  x: number;
  y: number;
}

interface DebugOverlayProps {
  svgRef: RefObject<SVGSVGElement | null>;
}

const COUNTRY_IDS = Object.keys(CAPITAL_COORDS) as CountryId[];

export function DebugOverlay({ svgRef }: DebugOverlayProps) {
  const homeCountry = useUserStore((state) => state.homeCountry);
  const discoveredCountries = useUserStore((state) => state.discoveredCountries);
  const activeFlight = useUserStore((state) => state.activeFlight);
  const debugSpeedMultiplier = useUserStore((state) => state.debugSpeedMultiplier);

  const setHomeCountry = useUserStore((state) => state.setHomeCountry);
  const startFlight = useUserStore((state) => state.startFlight);
  const toggleFlightPause = useUserStore((state) => state.toggleFlightPause);
  const completeFlight = useUserStore((state) => state.completeFlight);
  const cancelFlight = useUserStore((state) => state.cancelFlight);
  const toggleDebugSpeedup = useUserStore((state) => state.toggleDebugSpeedup);

  const [cursorCoords, setCursorCoords] = useState<SvgCoords | null>(null);
  const [lastCopied, setLastCopied] = useState<SvgCoords | null>(null);
  const [debugDest, setDebugDest] = useState<CountryId | ''>('');

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const toSvgCoords = (clientX: number, clientY: number): SvgCoords | null => {
      const ctm = svg.getScreenCTM();
      if (!ctm) return null;

      const point = svg.createSVGPoint();
      point.x = clientX;
      point.y = clientY;
      const transformed = point.matrixTransform(ctm.inverse());

      return {
        x: Math.round(transformed.x * 10) / 10,
        y: Math.round(transformed.y * 10) / 10,
      };
    };

    const handleMouseMove = (e: MouseEvent) => {
      setCursorCoords(toSvgCoords(e.clientX, e.clientY));
    };

    const handleClick = (e: MouseEvent) => {
      if (!e.shiftKey) return;
      const coords = toSvgCoords(e.clientX, e.clientY);
      if (!coords) return;

      const formatted = `x: ${coords.x}, y: ${coords.y}`;
      navigator.clipboard.writeText(formatted).catch(() => {});
      setLastCopied(coords);
      console.log('Copied capital coords:', formatted);
    };

    svg.addEventListener('mousemove', handleMouseMove);
    svg.addEventListener('click', handleClick);

    return () => {
      svg.removeEventListener('mousemove', handleMouseMove);
      svg.removeEventListener('click', handleClick);
    };
  }, [svgRef]);

  const availableDestinations = COUNTRY_IDS.filter((code) => code !== homeCountry);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 16,
        right: 16,
        zIndex: 20,
        background: 'rgba(15, 23, 42, 0.9)',
        border: '1px solid #334155',
        padding: '10px 14px',
        borderRadius: 8,
        fontFamily: 'var(--mono)',
        fontSize: 12,
        color: '#e2e8f0',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        pointerEvents: 'auto',
      }}
    >
      <div>
        SVG Cursor: {cursorCoords ? `x: ${cursorCoords.x}, y: ${cursorCoords.y}` : '—'}
      </div>
      <div style={{ color: '#94a3b8', fontSize: 11 }}>
        Shift + Click capital to copy {lastCopied ? `(Last: ${lastCopied.x}, ${lastCopied.y})` : ''}
      </div>

      <div
        style={{
          borderTop: '1px solid #334155',
          paddingTop: 8,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <label htmlFor="debug-home-select">Home:</label>
        <select
          id="debug-home-select"
          value={homeCountry ?? ''}
          disabled={activeFlight !== null}
          onChange={(e) => setHomeCountry(e.target.value as CountryId)}
        >
          <option value="" disabled>Unset</option>
          {COUNTRY_IDS.map((code) => (
            <option key={code} value={code}>{code}</option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <label htmlFor="debug-dest-select">Fly to:</label>
        <select
          id="debug-dest-select"
          value={debugDest}
          disabled={!homeCountry || activeFlight !== null}
          onChange={(e) => setDebugDest(e.target.value as CountryId)}
        >
          <option value="" disabled>Pick</option>
          {availableDestinations.map((code) => (
            <option key={code} value={code}>{code}</option>
          ))}
        </select>
        <button
          type="button"
          disabled={!homeCountry || !debugDest || activeFlight !== null}
          onClick={() => {
            if (debugDest) startFlight(debugDest);
          }}
        >
          Start
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        <button
          type="button"
          disabled={!activeFlight}
          onClick={toggleFlightPause}
        >
          {activeFlight?.isPaused ? 'Resume' : 'Pause'}
        </button>

        <button
          type="button"
          onClick={toggleDebugSpeedup}
        >
          Speed: {debugSpeedMultiplier}x
        </button>

        <button
          type="button"
          disabled={!activeFlight}
          onClick={completeFlight}
        >
          Finish Flight
        </button>

        <button
          type="button"
          disabled={!activeFlight}
          onClick={cancelFlight}
        >
          Cancel Flight
        </button>
      </div>

      <div style={{ color: '#94a3b8', fontSize: 11 }}>
        Discovered ({discoveredCountries.length}): {discoveredCountries.join(', ') || 'none'}
      </div>
    </div>
  );
}