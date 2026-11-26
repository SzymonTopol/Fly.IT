import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CAPITAL_COORDS, FLIGHT_ROUTES, type CountryId } from '../../data/worldData.ts';
import { useUserStore } from '../../store/useUserStore.ts';

interface SpinWheelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDestinationSelected: (destination: CountryId) => void;
}

const ALL_COUNTRIES = Object.keys(CAPITAL_COORDS) as CountryId[];
const SLICE_COLORS = ['#1e3a8a', '#0f766e', '#1d4ed8', '#0369a1', '#312e81', '#0e7490'];
const MAX_WHEEL_SLICES = 20;

const FULL_WHEEL_ROTATIONS = 6;
const SIGMA_SPREAD_PER_SLICE = 6;
const SAFE_EDGE_MARGIN_RATIO = 0.42;
const MIN_RANDOM_EPSILON = 1e-7;

// Animation & modal timing (ms)
const SPIN_DURATION_SEC = 4.4;
const RESULT_HOLD_MS = 1800;
const MODAL_FADE_MS = 280;

function createSlicePath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const startRad = (startDeg * Math.PI) / 180;
  const endRad = (endDeg * Math.PI) / 180;

  const x1 = cx + r * Math.sin(startRad);
  const y1 = cy - r * Math.cos(startRad);
  const x2 = cx + r * Math.sin(endRad);
  const y2 = cy - r * Math.cos(endRad);

  const largeArcFlag = endDeg - startDeg > 180 ? 1 : 0;

  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
}

function randomNormalSliceOffset(sliceAngle: number): number {
  const u1 = Math.max(MIN_RANDOM_EPSILON, Math.random());
  const u2 = Math.random();
  const z = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);

  const stdDev = sliceAngle / SIGMA_SPREAD_PER_SLICE;
  const maxOffset = sliceAngle * SAFE_EDGE_MARGIN_RATIO;
  return Math.max(-maxOffset, Math.min(maxOffset, z * stdDev));
}

export function SpinWheelModal({ isOpen, onClose, onDestinationSelected }: SpinWheelModalProps) {
  const { t } = useTranslation();
  const homeCountry = useUserStore((state) => state.homeCountry);
  const discoveredCountries = useUserStore((state) => state.discoveredCountries);
  const onlyUndiscovered = useUserStore((state) => state.onlyUndiscovered);
  const setOnlyUndiscovered = useUserStore((state) => state.setOnlyUndiscovered);

  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [pendingWinner, setPendingWinner] = useState<CountryId | null>(null);
  const [revealedWinner, setRevealedWinner] = useState<CountryId | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  const candidates = useMemo(() => {
    if (!homeCountry) return [];

    const filtered = ALL_COUNTRIES.filter((code) => {
      if (code === homeCountry) return false;
      if (onlyUndiscovered && discoveredCountries.includes(code)) return false;
      return FLIGHT_ROUTES[homeCountry]?.[code] !== undefined;
    });

    return filtered.slice(0, MAX_WHEEL_SLICES);
  }, [homeCountry, discoveredCountries, onlyUndiscovered]);

  if (!isOpen || !homeCountry) return null;

  const sliceCount = candidates.length;
  const sliceAngle = sliceCount > 0 ? 360 / sliceCount : 360;

  const handleSpin = () => {
    if (isSpinning || sliceCount === 0 || revealedWinner) return;

    const winningIndex = Math.floor(Math.random() * sliceCount);
    const winnerCode = candidates[winningIndex];

    const sliceCenterDeg = (winningIndex + 0.5) * sliceAngle;
    const landingDeg = sliceCenterDeg + randomNormalSliceOffset(sliceAngle);

    const targetOffset = (360 - landingDeg + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (targetOffset - currentMod + 360) % 360;

    const fullSpins = FULL_WHEEL_ROTATIONS * 360;
    setPendingWinner(winnerCode);
    setIsSpinning(true);
    setRotation((prev) => prev + fullSpins + delta);
  };

  const handleTransitionEnd = () => {
    if (!isSpinning || !pendingWinner) return;

    setIsSpinning(false);
    setRevealedWinner(pendingWinner);

    setTimeout(() => {
      setIsClosing(true);
      setTimeout(() => {
        const chosen = pendingWinner;
        setPendingWinner(null);
        setRevealedWinner(null);
        setIsClosing(false);
        onDestinationSelected(chosen);
        onClose();
      }, MODAL_FADE_MS);
    }, RESULT_HOLD_MS);
  };

  const handleBackdropClose = () => {
    if (isSpinning || revealedWinner || isClosing) return;
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 280);
  };

  const flightDuration = revealedWinner && homeCountry ? FLIGHT_ROUTES[homeCountry]?.[revealedWinner] : null;
  const flightDurationMinutes = flightDuration ? flightDuration % 60 : null;
  const flightDurationHours = flightDuration ? Math.floor(flightDuration / 60) : null;

  return (
    <div className={`modal-backdrop ${isClosing ? 'closing' : ''}`}>
      <div className="spin-modal-card" role="dialog" aria-modal="true">
        <div className="spin-modal-header">
          <h2 className="home-modal-title">{t('SPIN_MODAL_TITLE')}</h2>
          <button
            type="button"
            className="back-btn"
            disabled={isSpinning || Boolean(revealedWinner)}
            onClick={handleBackdropClose}
          >
            {t('BACK_BUTTON')}
          </button>
        </div>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={onlyUndiscovered}
            disabled={isSpinning || Boolean(revealedWinner)}
            onChange={(e) => setOnlyUndiscovered(e.target.checked)}
          />
          <span>{t('ONLY_UNDISCOVERED_LABEL')}</span>
        </label>

        {sliceCount === 0 ? (
          <div style={{ padding: '48px 16px', textAlign: 'center', color: '#94a3b8' }}>
            {t('NO_COUNTRIES_AVAILABLE')}
          </div>
        ) : (
          <div className="wheel-stage">
            <div className="wheel-pointer" />

            <svg
              viewBox="0 0 300 300"
              className="wheel-svg"
              onTransitionEnd={handleTransitionEnd}
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: isSpinning
                  ? `transform ${SPIN_DURATION_SEC}s cubic-bezier(0.35, 0.02, 0.12, 1)`
                  : 'none',
              }}
            >
              {sliceCount === 1 ? (
                <g>
                  <circle cx="150" cy="150" r="146" fill={SLICE_COLORS[0]} />
                  <text
                    x="150"
                    y="75"
                    fill="#f8fafc"
                    fontSize="14"
                    fontWeight="600"
                    textAnchor="middle"
                  >
                    {t(`countries.${candidates[0]}`)}
                  </text>
                </g>
              ) : (
                candidates.map((code, index) => {
                  const startDeg = index * sliceAngle;
                  const endDeg = (index + 1) * sliceAngle;
                  const midDeg = startDeg + sliceAngle / 2;
                  const path = createSlicePath(150, 150, 146, startDeg, endDeg);

                  return (
                    <g key={code}>
                      <path
                        d={path}
                        fill={SLICE_COLORS[index % SLICE_COLORS.length]}
                        stroke="#0f172a"
                        strokeWidth="1.5"
                      />
                      <g transform={`translate(150, 150) rotate(${midDeg})`}>
                        <text
                          x="0"
                          y="-92"
                          fill="#f8fafc"
                          fontSize={sliceCount > 12 ? '9.5' : '12'}
                          fontWeight="600"
                          textAnchor="middle"
                          dominantBaseline="middle"
                        >
                          {t(`countries.${code}`)}
                        </text>
                      </g>
                    </g>
                  );
                })
              )}

              <circle cx="150" cy="150" r="20" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
            </svg>

            {revealedWinner && (
              <div className="result-overlay-card">
                <div>
                  <div className="result-label">{t('PULLED_COUNTRY_LABEL')}</div>
                  <div className="result-value">{t(`countries.${revealedWinner}`)}</div>
                </div>
                <div>
                  <div className="result-label">{t('FLIGHT_TIME_LABEL')}</div>
                  <div className="result-time">
                    {flightDurationHours} {t('HOURS_UNIT')} {flightDurationMinutes} {t('MINUTES_UNIT')}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          className="primary-submit-btn"
          disabled={isSpinning || sliceCount === 0 || Boolean(revealedWinner)}
          onClick={handleSpin}
        >
          {t('SPIN_ACTION_BUTTON')}
        </button>
      </div>
    </div>
  );
}