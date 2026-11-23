import { useRef, useState } from 'react';
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { useTranslation } from 'react-i18next';
import WorldMap from './assets/world-map.svg?react';
import { SUPPORTED_LANGUAGES } from './i18n.ts';

interface SvgCoords {
  x: number;
  y: number;
}

function LanguageSwitcher() {
  const { t, i18n } = useTranslation();

  return (
    <div style={{ position: 'absolute', top: 16, right: 16, zIndex: 10 }}>
      <h1>{t('MAIN_TITLE')}</h1>
      <select
        value={i18n.resolvedLanguage}
        onChange={(e) => i18n.changeLanguage(e.target.value)}
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.name}
          </option>
        ))}
      </select>
    </div>
  );
}

function App() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [cursorCoords, setCursorCoords] = useState<SvgCoords | null>(null);
  const [lastCopied, setLastCopied] = useState<SvgCoords | null>(null);

  // Converts browser screen (clientX, clientY) -> internal SVG viewBox (x, y)
  const toSvgCoords = (clientX: number, clientY: number): SvgCoords | null => {
    const svg = svgRef.current;
    if (!svg) return null;

    const ctm = svg.getScreenCTM();
    if (!ctm) return null;

    const point = svg.createSVGPoint();
    point.x = clientX;
    point.y = clientY;
    const transformed = point.matrixTransform(ctm.inverse());

    return {
      x: Math.round(transformed.x * 10) / 10, // 1 decimal precision
      y: Math.round(transformed.y * 10) / 10,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    setCursorCoords(toSvgCoords(e.clientX, e.clientY));
  };

  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!e.shiftKey) return;

    const coords = toSvgCoords(e.clientX, e.clientY);
    if (!coords) return;

    const formatted = `x: ${coords.x}, y: ${coords.y}`;
    navigator.clipboard.writeText(formatted);
    setLastCopied(coords);
    console.log('Copied capital coords:', formatted);
  };

  return (
    <div style={{ width: '100vw', height: '100vh', backgroundColor: '#0b132b', position: 'relative' }}>
      <LanguageSwitcher />

      {/* DEV COORDINATE HUD */}
      <div
        style={{
          position: 'absolute',
          bottom: 16,
          left: 16,
          zIndex: 10,
          background: 'rgba(15, 23, 42, 0.85)',
          border: '1px solid #334155',
          padding: '8px 12px',
          borderRadius: 6,
          fontFamily: 'var(--mono)',
          fontSize: 13,
          pointerEvents: 'none',
        }}
      >
        <div>
          SVG Cursor: {cursorCoords ? `x: ${cursorCoords.x}, y: ${cursorCoords.y}` : '—'}
        </div>
        <div style={{ color: '#94a3b8', fontSize: 11, marginTop: 4 }}>
          Shift + Click capital to copy {lastCopied ? `(Last: ${lastCopied.x}, ${lastCopied.y})` : ''}
        </div>
      </div>

      <TransformWrapper
        initialScale={1}
        minScale={0.5}
        maxScale={8}
        centerOnInit={true}
        wheel={{ step: 0.08 }}
        zoomAnimation={{ animationTime: 250, animationType: 'easeOut' }}
        panning={{ velocityDisabled: false }}
      >
        <TransformComponent
          wrapperStyle={{ width: '100%', height: '100%' }}
          contentStyle={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <WorldMap
            ref={svgRef}
            onMouseMove={handleMouseMove}
            onClick={handleMapClick}
            style={{
              width: '100%',
              height: '100%',
              userSelect: 'none',
            }}
          />
        </TransformComponent>
      </TransformWrapper>
    </div>
  );
}

export default App;