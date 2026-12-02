import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FLIGHT_ROUTES, type CountryId } from '../../data/worldData.ts';
import { useUserStore } from '../../store/useUserStore.ts';

// This file is probably one of the most complex ones, it is effectively a giant spinwheel that picks the random country as a destinaiton

interface SpinWheelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDestinationSelected: (destination: CountryId) => void;
}

const SLICE_COLORS = ['#0f4c81', '#1e3a8a', '#0d5c63', '#1e293b', '#1d4ed8'];
const MAX_WHEEL_SLICES = 20;
const WHEEL_SIZE = 500;
const CENTER = WHEEL_SIZE / 2;
const OUTER_RADIUS = 240;
const HUB_RADIUS = 38;

function pickRandomCountries(pool: CountryId[], maxCount: number): CountryId[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, maxCount);
}

function randomSliceOffset(): number {
  const u1 = Math.max(1e-7, Math.random());
  const u2 = Math.random();
  const z = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  return Math.max(-0.38, Math.min(0.38, z * 0.16));
}

function describeSlicePath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const startRad = (startDeg * Math.PI) / 180;
  const endRad = (endDeg * Math.PI) / 180;
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;

  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

function formatRadialLabel(label: string, maxChars = 20): string {
  return label.length > maxChars ? `${label.slice(0, maxChars - 1).trimEnd()}…` : label;
}

export function SpinWheelModal({ isOpen, onClose, onDestinationSelected }: SpinWheelModalProps) {
  const { t } = useTranslation();

  const homeCountry = useUserStore((state) => state.homeCountry);
  const discoveredCountries = useUserStore((state) => state.discoveredCountries);
  const onlyUndiscovered = useUserStore((state) => state.onlyUndiscovered);
  const setOnlyUndiscovered = useUserStore((state) => state.setOnlyUndiscovered);

  const [slices, setSlices] = useState<CountryId[]>([]);
  const [prevPoolKey, setPrevPoolKey] = useState('');
  const [rotationDeg, setRotationDeg] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [landedCountry, setLandedCountry] = useState<CountryId | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  const spinTimeoutRef = useRef<number | null>(null);
  const closeTimeoutRef = useRef<number | null>(null);

  const eligiblePool = useMemo(() => {
    if (!homeCountry) return [];
    const reachable = Object.keys(FLIGHT_ROUTES[homeCountry] ?? {}) as CountryId[];
    const others = reachable.filter((code) => code !== homeCountry);

    if (!onlyUndiscovered) return others;

    const unvisited = others.filter((code) => !discoveredCountries.includes(code));
    return unvisited.length > 0 ? unvisited : others;
  }, [homeCountry, discoveredCountries, onlyUndiscovered]);

  const currentPoolKey = isOpen ? `${homeCountry ?? ''}:${onlyUndiscovered}` : '';
  if (currentPoolKey !== prevPoolKey) {
    setPrevPoolKey(currentPoolKey);
    if (isOpen) {
      setSlices(pickRandomCountries(eligiblePool, MAX_WHEEL_SLICES));
      setRotationDeg(0);
      setIsSpinning(false);
      setLandedCountry(null);
      setIsClosing(false);
    } else {
      setSlices([]);
    }
  }

  useEffect(() => {
    return () => {
      if (spinTimeoutRef.current) window.clearTimeout(spinTimeoutRef.current);
      if (closeTimeoutRef.current) window.clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  if (!isOpen || !homeCountry || slices.length === 0) return null;

  const sliceCount = slices.length;
  const sliceAngle = 360 / sliceCount;

  const handleSpin = () => {
    if (isSpinning || landedCountry) return;

    const winnerIndex = Math.floor(Math.random() * sliceCount);
    const winnerCode = slices[winnerIndex];

    const sliceCenterDeg = -90 + (winnerIndex + 0.5 + randomSliceOffset()) * sliceAngle;
    const targetMod = ((-90 - sliceCenterDeg) % 360 + 360) % 360;
    const currentMod = ((rotationDeg % 360) + 360) % 360;
    const deltaToTarget = ((targetMod - currentMod) % 360 + 360) % 360;

    const fullSpins = (5 + Math.floor(Math.random() * 3)) * 360;
    const nextRotation = rotationDeg + fullSpins + deltaToTarget;

    setIsSpinning(true);
    setRotationDeg(nextRotation);

    spinTimeoutRef.current = window.setTimeout(() => {
      setIsSpinning(false);
      setLandedCountry(winnerCode);

      closeTimeoutRef.current = window.setTimeout(() => {
        setIsClosing(true);
        closeTimeoutRef.current = window.setTimeout(() => {
          onDestinationSelected(winnerCode);
          onClose();
        }, 260);
      }, 1800);
    }, 4200);
  };

  const landedMinutes = landedCountry ? FLIGHT_ROUTES[homeCountry]?.[landedCountry] ?? 0 : 0;
  const landedHours = Math.floor(landedMinutes / 60);
  const landedMinsRemainder = landedMinutes % 60;

  return (
    <div className={`modal-backdrop ${isClosing ? 'closing' : ''}`}>
      <div className="spin-modal-card" role="dialog" aria-modal="true">
        <div className="spin-modal-header">
          <h2 className="home-modal-title">{t('SPIN_MODAL_TITLE')}</h2>
          <button
            type="button"
            className="back-btn"
            disabled={isSpinning || landedCountry !== null}
            onClick={onClose}
          >
            {t('SPIN_BACK_BUTTON')}
          </button>
        </div>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={onlyUndiscovered}
            disabled={isSpinning || landedCountry !== null}
            onChange={(e) => setOnlyUndiscovered(e.target.checked)}
          />
          <span>{t('ONLY_UNDISCOVERED_LABEL')}</span>
        </label>

        <div className="wheel-stage">
          <div className="wheel-pointer" aria-hidden="true" />

          <svg
            viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
            className="wheel-svg"
            style={{
              transform: `rotate(${rotationDeg}deg)`,
              transition: isSpinning ? 'transform 4.2s cubic-bezier(0.15, 0.85, 0.2, 1)' : 'none',
            }}
          >
            {slices.map((code, idx) => {
              const startDeg = -90 + idx * sliceAngle;
              const endDeg = startDeg + sliceAngle;
              const midDeg = startDeg + sliceAngle / 2;
              const normalizedMid = ((midDeg % 360) + 360) % 360;

              const isLeftHalf = normalizedMid > 90 && normalizedMid < 270;
              const textRotation = isLeftHalf ? midDeg + 180 : midDeg;
              const textX = isLeftHalf ? -(OUTER_RADIUS - 14) : OUTER_RADIUS - 14;
              const textAnchor = isLeftHalf ? 'start' : 'end';

              const label = formatRadialLabel(t(`countries.${code}`));

              if (sliceCount !== 1) {
                return (
                  <g key={code}>
                    <path
                      d={describeSlicePath(CENTER, CENTER, OUTER_RADIUS, startDeg, endDeg)}
                      fill={SLICE_COLORS[idx % SLICE_COLORS.length]}
                      stroke="#0f172a"
                      strokeWidth="2"
                    />
                    <g transform={`translate(${CENTER}, ${CENTER}) rotate(${textRotation})`}>
                      <text
                        x={textX}
                        y={0}
                        textAnchor={textAnchor}
                        dominantBaseline="central"
                        fill="#f8fafc"
                        fontSize={sliceCount > 14 ? '12.5' : '14'}
                        fontWeight="600"
                        style={{ userSelect: 'none' }}
                      >
                        {label}
                      </text>
                    </g>
                  </g>
                );
              }

              return (
                <g key={code}>
                  <circle
                    cx={CENTER}
                    cy={CENTER}
                    r={OUTER_RADIUS}
                    fill={SLICE_COLORS[idx % SLICE_COLORS.length]}
                    stroke="#0f172a"
                    strokeWidth="2"
                  />
                  <g transform={`translate(${CENTER}, ${CENTER})`}>
                    <text
                      x={0}
                      y={-OUTER_RADIUS * 0.55}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#f8fafc"
                      fontSize="14"
                      fontWeight="600"
                      style={{ userSelect: 'none' }}
                    >
                      {label}
                    </text>
                  </g>
                </g>
              );
            })}

            <circle
              cx={CENTER}
              cy={CENTER}
              r={HUB_RADIUS}
              fill="#0f172a"
              stroke="#38bdf8"
              strokeWidth="3"
            />
          </svg>
        </div>

        <button
          type="button"
          className="primary-submit-btn spin-submit-btn"
          disabled={isSpinning || landedCountry !== null}
          onClick={handleSpin}
        >
          {t('SPIN_ACTION_BUTTON')}
        </button>

        {landedCountry && (
          <div className="result-overlay-card">
            <div className="result-label">{t('PULLED_COUNTRY_LABEL')}</div>
            <div className="result-value">{t(`countries.${landedCountry}`)}</div>
            <div className="result-label">{t('FLIGHT_TIME_LABEL')}</div>
            <div className="result-time">
              {landedHours} {t('HOURS_UNIT')} {landedMinsRemainder} {t('MINUTES_UNIT')}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}