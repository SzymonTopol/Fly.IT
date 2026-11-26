import { useRef, useState } from 'react';
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import WorldMap from './assets/world-map.svg?react';
import { DEBUG } from './config.ts';
import { DebugOverlay } from './components/debug/DebugOverlay.tsx';
import { LeftPanel } from './components/hud/LeftPanel.tsx';
import { TopPanel } from './components/hud/TopPanel.tsx';
import { HomeCountryModal } from './components/hud/HomeCountryModal.tsx';
import { SpinWheelModal } from './components/hud/SpinWheelModal.tsx';
import { FlightPlaneOverlay } from './components/map/FlightPlaneOverlay.tsx';
import { useUserStore } from './store/useUserStore.ts';

function App() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isSpinModalOpen, setIsSpinModalOpen] = useState(false);
  const [zoomTick, setZoomTick] = useState(0);

  const startFlight = useUserStore((state) => state.startFlight);

  return (
    <div className="app-viewport">
      <HomeCountryModal />
      <SpinWheelModal
        isOpen={isSpinModalOpen}
        onClose={() => setIsSpinModalOpen(false)}
        onDestinationSelected={startFlight}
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
        onTransform={() => setZoomTick((t) => t + 1)}
      >
        <TransformComponent
          wrapperStyle={{ width: '100%', height: '100%' }}
          contentStyle={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <div className="map-stage">
            <WorldMap
              ref={svgRef}
              style={{
                width: '100%',
                height: '100%',
                userSelect: 'none',
              }}
            />
            <FlightPlaneOverlay svgRef={svgRef} zoomTick={zoomTick} />
          </div>
        </TransformComponent>
      </TransformWrapper>
    </div>
  );
}

export default App;