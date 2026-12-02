import { useCallback, useEffect, useState, type RefObject } from 'react';
import { useTransformEffect } from 'react-zoom-pan-pinch';
import { CAPITAL_COORDS } from '../../data/worldData.ts';
import { useUserStore } from '../../store/useUserStore.ts';
import planeImg from '../../assets/Plane_icon.png';

// This overlay is responsible for rendering plane (the icon) on the map, moving from home country
// to the destination country, it points towards the destination and goes in a straight line

interface FlightPlaneOverlayProps {
  svgRef: RefObject<SVGSVGElement | null>;
}

const PLANE_SCREEN_SIZE_PX = 42;

export function FlightPlaneOverlay({ svgRef }: FlightPlaneOverlayProps) {
  const activeFlight = useUserStore((state) => state.activeFlight);
  const [viewBox, setViewBox] = useState<string>('0 0 10000 6000');
  const [unitsPerPx, setUnitsPerPx] = useState<number>(1);

  const syncWithMapSvg = useCallback(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const vb = svg.getAttribute('viewBox');
    if (vb) setViewBox(vb);

    const ctm = svg.getScreenCTM();
    if (ctm && ctm.a > 0) {
      setUnitsPerPx(1 / ctm.a);
    }
  }, [svgRef]);

  useEffect(() => {
    syncWithMapSvg();
    window.addEventListener('resize', syncWithMapSvg);
    return () => window.removeEventListener('resize', syncWithMapSvg);
  }, [syncWithMapSvg, activeFlight?.origin, activeFlight?.destination]);

  useTransformEffect(() => {
    syncWithMapSvg();
  });

  if (!activeFlight) return null;

  const origin = CAPITAL_COORDS[activeFlight.origin];
  const destination = CAPITAL_COORDS[activeFlight.destination];
  if (!origin || !destination) return null;

  const progress = Math.min(1, Math.max(0, activeFlight.elapsedMs / activeFlight.totalDurationMs));

  const currentX = origin.x + (destination.x - origin.x) * progress;
  const currentY = origin.y + (destination.y - origin.y) * progress;

  // Nose points up (-Y) at 0 deg; atan2(dy, dx) is 0 deg at +X, so add 90 deg
  const dx = destination.x - origin.x;
  const dy = destination.y - origin.y;
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;

  const planeSvgSize = PLANE_SCREEN_SIZE_PX * unitsPerPx;

  return (
    <svg
      viewBox={viewBox}
      className="flight-plane-overlay"
      aria-hidden="true"
    >
      <g transform={`translate(${currentX}, ${currentY}) rotate(${angleDeg})`}>
        <image
          href={planeImg}
          x={-planeSvgSize / 2}
          y={-planeSvgSize / 2}
          width={planeSvgSize}
          height={planeSvgSize}
        />
      </g>
    </svg>
  );
}