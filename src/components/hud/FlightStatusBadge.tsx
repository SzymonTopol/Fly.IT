import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useUserStore } from '../../store/useUserStore.ts';

// Shows up in the top right of the screen (informs user that flight is paused mostly),
// If the flight is resumed it shows for a bit and then dissapears

type BadgeStatus = 'hidden' | 'paused' | 'resumed';

const RESUMED_VISIBLE_MS = 1600;

export function FlightStatusBadge() {
  const { t } = useTranslation();
  const hasFlight = useUserStore((state) => state.activeFlight !== null);
  const isPaused = useUserStore((state) => state.activeFlight?.isPaused ?? false);

  const [status, setStatus] = useState<BadgeStatus>(() => (hasFlight && isPaused ? 'paused' : 'hidden'));
  const [prevHasFlight, setPrevHasFlight] = useState(hasFlight);
  const [prevIsPaused, setPrevIsPaused] = useState(isPaused);

  if (hasFlight !== prevHasFlight || isPaused !== prevIsPaused) {
    setPrevHasFlight(hasFlight);
    setPrevIsPaused(isPaused);

    if (!hasFlight) {
      setStatus('hidden');
    } else if (isPaused) {
      setStatus('paused');
    } else if (prevHasFlight && prevIsPaused) {
      setStatus('resumed');
    }
  }

  useEffect(() => {
    if (status !== 'resumed') return;

    const timer = setTimeout(() => {
      setStatus('hidden');
    }, RESUMED_VISIBLE_MS);

    return () => clearTimeout(timer);
  }, [status]);

  const isVisible = status !== 'hidden';
  const toneClass = status === 'paused' ? 'paused' : 'resumed';

  return (
    <div
      className={`flight-status-badge ${isVisible ? 'visible' : ''} ${toneClass}`}
      aria-live="polite"
    >
      {status === 'paused' ? t('FLIGHT_PAUSED') : status === 'resumed' ? t('FLIGHT_RESUMED') : ''}
    </div>
  );
}