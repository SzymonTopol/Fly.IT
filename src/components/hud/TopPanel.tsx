import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useUserStore } from '../../store/useUserStore.ts';

// Main, top panel that has timer, countries (from and where to) and does the calculation of how much time is left for the flight

const TIMER_TICK_MS = 200;

function formatFlightClock(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return `${hours}:${mm}:${ss}`;
}

export function TopPanel() {
  const { t } = useTranslation();

  const activeFlight = useUserStore((state) => state.activeFlight);
  const debugSpeedMultiplier = useUserStore((state) => state.debugSpeedMultiplier);
  const tickFlight = useUserStore((state) => state.tickFlight);
  const toggleFlightPause = useUserStore((state) => state.toggleFlightPause);

  const [isOpen, setIsOpen] = useState(true);
  const [prevHasFlight, setPrevHasFlight] = useState(false);

  const hasActiveFlight = activeFlight !== null;
  const isFlightPaused = activeFlight?.isPaused ?? true;

  if (hasActiveFlight !== prevHasFlight) {
    setPrevHasFlight(hasActiveFlight);
    if (hasActiveFlight) {
      setIsOpen(true);
    }
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;

      const target = e.target as HTMLElement | null;
      if (target?.closest('input, select, textarea, button') || document.querySelector('[role="dialog"]')) {
        return;
      }

      if (useUserStore.getState().activeFlight) {
        e.preventDefault();
        toggleFlightPause();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleFlightPause]);

  useEffect(() => {
    if (!hasActiveFlight || isFlightPaused) return;

    let lastFrameTime = performance.now();

    const intervalId = window.setInterval(() => {
      const now = performance.now();
      const deltaMs = (now - lastFrameTime) * debugSpeedMultiplier;
      lastFrameTime = now;
      tickFlight(deltaMs);
    }, TIMER_TICK_MS);

    return () => clearInterval(intervalId);
  }, [hasActiveFlight, isFlightPaused, debugSpeedMultiplier, tickFlight]);

  return (
    <header className={`top-panel ${isOpen ? '' : 'closed'}`}>
      {activeFlight ? (
        <div className="flight-hud">
          <div className="flight-route-row">
            <span className="flight-origin">{t(`countries.${activeFlight.origin}`)}</span>
            <span className="flight-arrow">---&gt;</span>
            <span className="flight-destination">{t(`countries.${activeFlight.destination}`)}</span>
          </div>
          <div className="flight-timer-row">
            {formatFlightClock(activeFlight.elapsedMs)}/
            {formatFlightClock(activeFlight.totalDurationMs)}
          </div>
        </div>
      ) : (
        <div className="top-panel-empty">
          {t('NO_DESTINATION_SELECTED')}
        </div>
      )}

      <button
        type="button"
        className="top-panel-toggle"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? t('CLOSE_TOP_PANEL_BUTTON') : t('OPEN_TOP_PANEL_BUTTON')}
      >
        {isOpen ? '▴' : '▾'}
      </button>
    </header>
  );
}