import { useRef, useState } from 'react';
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
// import { useTranslation } from 'react-i18next';
import WorldMap from './assets/world-map.svg?react';
// import { SUPPORTED_LANGUAGES } from './i18n.ts';
import { DEBUG } from './config.ts';
import { DebugOverlay } from './components/debug/DebugOverlay.tsx';
import { LeftPanel } from './components/hud/LeftPanel.tsx';
import { TopPanel } from './components/hud/TopPanel.tsx';
import { HomeCountryModal } from './components/hud/HomeCountryModal.tsx';
import type { CountryId } from './data/worldData.ts';
import { SpinWheelModal } from './components/hud/SpinWheelModal.tsx';

// function LanguageSwitcher() {
//   const { t, i18n } = useTranslation();

//   return (
//     <div style={{ position: 'absolute', top: 16, right: 16, zIndex: 10 }}>
//       <h1>{t('MAIN_TITLE')}</h1>
//       <select
//         value={i18n.resolvedLanguage}
//         onChange={(e) => i18n.changeLanguage(e.target.value)}
//       >
//         {SUPPORTED_LANGUAGES.map((lang) => (
//           <option key={lang.code} value={lang.code}>
//             {lang.name}
//           </option>
//         ))}
//       </select>
//     </div>
//   );
// }

function App() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isSpinModalOpen, setIsSpinModalOpen] = useState(false);

  const handleDestinationSelected = (destination: CountryId) => {
    console.log('Destination selected:', destination);
    // Tu doda się potem dodanie tego jako kraju w pamięci i odliczaniu
  };

  return (
    <div style={{ width: '100vw', height: '100vh', backgroundColor: '#0b132b', position: 'relative' }}>
      {/* <LanguageSwitcher /> */}
      <HomeCountryModal />
      <SpinWheelModal
        isOpen={isSpinModalOpen}
        onClose={() => setIsSpinModalOpen(false)}
        onDestinationSelected={handleDestinationSelected}
      />
      <LeftPanel onOpenSpinWheel={() => setIsSpinModalOpen(true)} />
      <TopPanel />
      {DEBUG && <DebugOverlay svgRef={svgRef} />}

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