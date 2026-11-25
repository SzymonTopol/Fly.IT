import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CAPITAL_COORDS, type CountryId } from '../../data/worldData.ts';
import { useUserStore } from '../../store/useUserStore.ts';

const AVAILABLE_COUNTRIES = Object.keys(CAPITAL_COORDS) as CountryId[];

export function HomeCountryModal() {
    const { t } = useTranslation();
    const homeCountry = useUserStore((state) => state.homeCountry);
    const setHomeCountry = useUserStore((state) => state.setHomeCountry);

    const [selected, setSelected] = useState<CountryId | ''>('');
    const [isClosing, setIsClosing] = useState(false);

    if(homeCountry !== null) return null;

    const handleConfirm = () => {
        if (!selected || isClosing) return;
        setIsClosing(true);

        setTimeout(() => {
            setHomeCountry(selected);
        }, 280);
    };

    return (
        <div className={`modal-backdrop ${isClosing ? 'closing' : ''}`}>
      <div className="home-modal-card" role="dialog" aria-modal="true">
        <div>
          <h2 className="home-modal-title">{t('SELECT_HOME_TITLE')}</h2>
          <p className="home-modal-subtitle" style={{ marginTop: 6 }}>
            {t('SELECT_HOME_SUBTITLE')}
          </p>
        </div>

        <select
          className="modern-select"
          value={selected}
          onChange={(e) => setSelected(e.target.value as CountryId)}
        >
          <option value="" disabled>
            {t('SELECT_HOME_PLACEHOLDER')}
          </option>
          {AVAILABLE_COUNTRIES.map((code) => (
            <option key={code} value={code}>
              {t(`countries.${code}`)} ({code})
            </option>
          ))}
        </select>

        <button
          type="button"
          className="primary-submit-btn"
          disabled={!selected || isClosing}
          onClick={handleConfirm}
        >
          {t('CONFIRM_HOME_BUTTON')}
        </button>
      </div>
    </div>
  );
}

