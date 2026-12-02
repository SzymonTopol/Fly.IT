import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_RADIO_STREAM_URL } from '../../audio/soundEngine.ts';
import { CAPITAL_COORDS, type CountryId } from '../../data/worldData.ts';
import { SUPPORTED_LANGUAGES } from '../../i18n.ts';
import { useUserStore } from '../../store/useUserStore.ts';
import gearIcon from '../../assets/Gear_icon.png';

// Panel responsible for most of the navigation of the site
/* 
 it has changing the language,
 showing home countrym
 showing discovered and undiscovered countries,
 toggling radio and cabin hum
 and of course the settings pannel is hidden here (master gain of radio and cabin hum, setting radio url and ofc the clear data button)
*/

interface LeftPanelProps {
  onOpenSpinWheel: () => void;
}

const ALL_COUNTRIES = Object.keys(CAPITAL_COORDS) as CountryId[];

export function LeftPanel({ onOpenSpinWheel }: LeftPanelProps) {
  const { t, i18n } = useTranslation();

  const homeCountry = useUserStore((state) => state.homeCountry);
  const discoveredCountries = useUserStore((state) => state.discoveredCountries);
  const flightsTaken = useUserStore((state) => state.flightsTaken);
  const hasActiveFlight = useUserStore((state) => state.activeFlight !== null);
  const radioEnabled = useUserStore((state) => state.radioEnabled);
  const cabinEnabled = useUserStore((state) => state.cabinEnabled);
  const radioVolume = useUserStore((state) => state.radioVolume);
  const cabinVolume = useUserStore((state) => state.cabinVolume);
  const radioStreamUrl = useUserStore((state) => state.radioStreamUrl);

  const resetProgress = useUserStore((state) => state.resetProgress);
  const toggleRadio = useUserStore((state) => state.toggleRadio);
  const toggleCabin = useUserStore((state) => state.toggleCabin);
  const setRadioVolume = useUserStore((state) => state.setRadioVolume);
  const setCabinVolume = useUserStore((state) => state.setCabinVolume);
  const setRadioStreamUrl = useUserStore((state) => state.setRadioStreamUrl);

  const [isOpen, setIsOpen] = useState(true);
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [confirmErase, setConfirmErase] = useState(false);

  const locale = i18n.resolvedLanguage || i18n.language;

  const discoveredList = useMemo(() => {
    return [...discoveredCountries].sort((a, b) =>
      t(`countries.${a}`).localeCompare(t(`countries.${b}`), locale, { sensitivity: 'base' })
    );
  }, [discoveredCountries, t, locale]);

  const undiscoveredList = useMemo(() => {
    return ALL_COUNTRIES.filter(
      (code) => code !== homeCountry && !discoveredCountries.includes(code)
    ).sort((a, b) =>
      t(`countries.${a}`).localeCompare(t(`countries.${b}`), locale, { sensitivity: 'base' })
    );
  }, [homeCountry, discoveredCountries, t, locale]);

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
      <div className="left-panel-header">
        <h2 className="left-panel-title">{t('MAIN_TITLE')}</h2>
        <select
          className="modern-select compact"
          aria-label={t('LANGUAGE_SELECT_LABEL')}
          value={i18n.resolvedLanguage ?? 'en'}
          onChange={(e) => i18n.changeLanguage(e.target.value)}
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.name}
            </option>
          ))}
        </select>
      </div>

      {/* Base & Flight Counter Summary */}
      <div className="left-panel-stats">
        <div className="left-panel-stat-row">
          <span>{t('MAIN_COUNTRY_INFO_LEFT_PANEL')}</span>
          <span className="left-panel-stat-value">
            {homeCountry ? t(`countries.${homeCountry}`) : '—'}
          </span>
        </div>
        <div className="left-panel-stat-row">
          <span>{t('FLIGHTS_TAKEN_LABEL')}:</span>
          <span className="left-panel-stat-value">{flightsTaken}</span>
        </div>
      </div>

      <button
        type="button"
        className="primary-submit-btn"
        disabled={!homeCountry || hasActiveFlight}
        onClick={onOpenSpinWheel}
      >
        {t('SPIN_OPEN_BUTTON')}
      </button>

      {/* Discovered Countries Listbox */}
      <div className="country-listbox">
        <div className="country-listbox-header">
          <span>{t('DISCOVERED_LIST_TITLE')}</span>
          <span className="country-listbox-count">{discoveredList.length}</span>
        </div>
        <div className="country-listbox-body">
          {discoveredList.length === 0 ? (
            <div className="country-listbox-empty">{t('EMPTY_LIST_PLACEHOLDER')}</div>
          ) : (
            discoveredList.map((code) => (
              <div key={code} className="country-listbox-item">
                {t(`countries.${code}`)}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Undiscovered Countries Listbox */}
      <div className="country-listbox">
        <div className="country-listbox-header">
          <span>{t('UNDISCOVERED_LIST_TITLE')}</span>
          <span className="country-listbox-count">{undiscoveredList.length}</span>
        </div>
        <div className="country-listbox-body">
          {undiscoveredList.length === 0 ? (
            <div className="country-listbox-empty">{t('EMPTY_LIST_PLACEHOLDER')}</div>
          ) : (
            undiscoveredList.map((code) => (
              <div key={code} className="country-listbox-item">
                {t(`countries.${code}`)}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="left-panel-footer">
        <div className="audio-toggle-row">
          <button
            type="button"
            className={`audio-toggle-btn ${radioEnabled ? 'active' : ''}`}
            onClick={toggleRadio}
          >
            <span className="audio-dot" />
            <span>{t('RADIO_TOGGLE_LABEL')}</span>
          </button>

          <button
            type="button"
            className={`audio-toggle-btn ${cabinEnabled ? 'active' : ''}`}
            onClick={toggleCabin}
          >
            <span className="audio-dot" />
            <span>{t('CABIN_TOGGLE_LABEL')}</span>
          </button>
        </div>

        <button
          type="button"
          className={`left-panel-options-btn ${isOptionsOpen ? 'active' : ''}`}
          onClick={handleToggleOptions}
          aria-label={t('OPTIONS_TITLE')}
          title={t('OPTIONS_TITLE')}
        >
          <img src={gearIcon} alt={t('OPTIONS_TITLE')} />
        </button>
      </div>

      <div className={`options-flyout ${isOptionsOpen ? 'open' : ''}`}>
        <h3 className="options-flyout-title">{t('OPTIONS_TITLE')}</h3>

        <div className="options-control-group">
          <div className="options-control-label">
            <span>{t('RADIO_VOLUME_LABEL')}</span>
            <span>{Math.round(radioVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={radioVolume}
            onChange={(e) => setRadioVolume(Number(e.target.value))}
            className="options-slider"
          />
        </div>

        <div className="options-control-group">
          <div className="options-control-label">
            <span>{t('CABIN_VOLUME_LABEL')}</span>
            <span>{Math.round(cabinVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={cabinVolume}
            onChange={(e) => setCabinVolume(Number(e.target.value))}
            className="options-slider"
          />
        </div>

        <div className="options-control-group">
          <label htmlFor="radio-stream-url" className="options-control-label">
            <span>{t('RADIO_STREAM_URL_LABEL')}</span>
          </label>
          <input
            id="radio-stream-url"
            type="url"
            value={radioStreamUrl}
            onChange={(e) => setRadioStreamUrl(e.target.value)}
            placeholder={DEFAULT_RADIO_STREAM_URL}
            className="options-url-input"
          />
        </div>

        <hr className="options-divider" />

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
        aria-label={isOpen ? t('CLOSE_LEFT_PANEL_BUTTON') : t('OPEN_LEFT_PANEL_BUTTON')}
      >
        {isOpen ? '‹' : '›'}
      </button>
    </aside>
  );
}