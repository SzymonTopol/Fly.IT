import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useUserStore } from '../../store/useUserStore.ts';

// A small popup when the flight is completed

const ARRIVAL_HOLD_MS = 2200;
const ARRIVAL_FADE_MS = 280;

export function FlightArrivalModal() {
  const { t } = useTranslation();
  const lastCompletedFlight = useUserStore((state) => state.lastCompletedFlight);
  const clearLastCompletedFlight = useUserStore((state) => state.clearLastCompletedFlight);

  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (!lastCompletedFlight) return;

    let closeTimer: ReturnType<typeof setTimeout> | undefined;

    const holdTimer = setTimeout(() => {
      setIsClosing(true);
      closeTimer = setTimeout(() => {
        setIsClosing(false);
        clearLastCompletedFlight();
      }, ARRIVAL_FADE_MS);
    }, ARRIVAL_HOLD_MS);

    return () => {
      clearTimeout(holdTimer);
      if (closeTimer !== undefined) clearTimeout(closeTimer);
    };
  }, [lastCompletedFlight, clearLastCompletedFlight]);

  if (!lastCompletedFlight) return null;

  const hours = Math.floor(lastCompletedFlight.durationMinutes / 60);
  const minutes = lastCompletedFlight.durationMinutes % 60;

  return (
    <div className={`modal-backdrop ${isClosing ? 'closing' : ''}`}>
      <div className="arrival-modal-card" role="status" aria-live="polite">
        <div className="arrival-badge">{t('ARRIVAL_TITLE')}</div>

        <div>
          <div className="result-label">{t('YOU_REACHED_LABEL')}</div>
          <div className="result-value">{t(`countries.${lastCompletedFlight.destination}`)}</div>
        </div>

        <div>
          <div className="result-label">{t('FLIGHT_TIME_LABEL')}</div>
          <div className="result-time">
            {hours} {t('HOURS_UNIT')} {minutes} {t('MINUTES_UNIT')}
          </div>
        </div>
      </div>
    </div>
  );
}