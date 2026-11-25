import { useEffect, useState, type RefObject } from 'react';
import { CAPITAL_COORDS, type CountryId } from '../../data/worldData.ts';
import { useUserStore } from '../../store/useUserStore.ts';

interface SvgCoords {
    x: number;
    y: number;
}

interface DebugOverlayProps {
    svgRef: RefObject<SVGSVGElement | null>;
}

const COUNTRY_IDS = Object.keys(CAPITAL_COORDS) as CountryId[];

export function DebugOverlay({ svgRef }: DebugOverlayProps) {
    const [cursorCoords, setCursorCoords] = useState<SvgCoords | null>(null);
    const [lastCopied, setLastCopied] = useState<SvgCoords | null>(null);

    const homeCountry = useUserStore((state) => state.homeCountry);
    const setHomeCountry = useUserStore((state) => state.setHomeCountry);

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
                x: Math.round(transformed.x*10)/10,
                y: Math.round(transformed.y*10)/10,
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
            navigator.clipboard.writeText(formatted);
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

    return (
        <div
      style={{
        position: 'absolute',
        bottom: 16,
        right: 16,
        zIndex: 20,
        minWidth: 300,
        background: 'rgba(15, 23, 42, 0.85)',
        border: '1px solid #334155',
        padding: '8px 12px',
        borderRadius: 6,
        fontFamily: 'var(--mono)',
        fontSize: 13,
        pointerEvents: 'auto',
      }}
    >
      <div>
        SVG Cursor: {cursorCoords ? `x: ${cursorCoords.x}, y: ${cursorCoords.y}` : '—'}
      </div>
      <div style={{ color: '#94a3b8', fontSize: 11, marginTop: 4 }}>
        Shift + Click capital to copy {lastCopied ? `(Last: ${lastCopied.x}, ${lastCopied.y})` : ''}
      </div>

      <div style={{ borderTop: '1px solid #334155', paddingTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
        <label htmlFor="debug-home-select">Home:</label>
        <select
          id="debug-home-select"
          value={homeCountry ?? ''}
          onChange={(e) => setHomeCountry(e.target.value as CountryId)}
          style={{
            background: '#0f172a',
            color: '#f8fafc',
            border: '1px solid #475569',
            borderRadius: 4,
            padding: '2px 6px',
          }}
        >
          <option value="" disabled>
            Unset
          </option>
          {COUNTRY_IDS.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </select>
      </div>
    </div>
    );
}