import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES } from '../../i18n.ts';
import { useUserStore } from '../../store/useUserStore.ts';

interface LeftPanelProps {
  onOpenSpinWheel: () => void;
}

export function LeftPanel({ onOpenSpinWheel }: LeftPanelProps) {
  const { t, i18n } = useTranslation();
  const homeCountry = useUserStore((state) => state.homeCountry);
  const resetProgress = useUserStore((state) => state.resetProgress);

  const activeFlight = useUserStore((state) => state.activeFlight);

  const [isOpen, setIsOpen] = useState(true);
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [confirmErase, setConfirmErase] = useState(false);

  const handleTogglePanel = () => {
    if (isOpen && isOptionsOpen) {
      setIsOptionsOpen(false);
      setConfirmErase(false);
      setTimeout(() => {
        setIsOpen(false);
      }, 160);
      return;
    }

    setIsOpen((prev) => !prev);
  };

  const handleToggleOptions = () => {
    setIsOptionsOpen((prev) => {
      if (prev) setConfirmErase(false);
      return !prev;
    });
  };

  const handleEraseData = () => {
    if (!confirmErase) {
      setConfirmErase(true);
      return;
    }

    resetProgress();
  };

  return (
    <aside className={`left-panel ${isOpen ? '' : 'closed'}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{t('MAIN_TITLE')}</h2>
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

      <div style={{ color: '#94a3b8', fontSize: '0.875rem' }}>
        {t('MAIN_COUNTRY_INFO_LEFT_PANEL')}
        {homeCountry ? t(`countries.${homeCountry}`) : '-'}
      </div>

      <button
        type="button"
        className="primary-submit-btn"
        disabled={!homeCountry || activeFlight !== null}
        onClick={onOpenSpinWheel}
      >
        {t('SPIN_WHEEL_BUTTON')}
      </button>

      <button
        type="button"
        className={`left-panel-options-btn ${isOptionsOpen ? 'active' : ''}`}
        onClick={handleToggleOptions}
        aria-label={t('OPTIONS_TITLE')}
        title={t('OPTIONS_TITLE')}
      >
        *
      </button>

      <div className={`options-flyout ${isOptionsOpen ? 'open' : ''}`}>
        <h3 className="options-flyout-title">{t('OPTIONS_TITLE')}</h3>

        <button
          type="button"
          className="danger-btn"
          onClick={handleEraseData}
        >
          {confirmErase ? t('ERASE_DATA_CONFIRM') : t('ERASE_DATA_BUTTON')}
        </button>

        {confirmErase && (
          <button
            type="button"
            className="secondary-cancel-btn"
            onClick={() => setConfirmErase(false)}
          >
            {t('ERASE_DATA_CANCEL')}
          </button>
        )}
      </div>

      <button
        type="button"
        className="left-panel-toggle"
        onClick={handleTogglePanel}
        aria-label={isOpen ? 'Close left panel' : 'Open left panel'}
      >
        {isOpen ? '‹' : '›'}
      </button>
    </aside>
  );
}