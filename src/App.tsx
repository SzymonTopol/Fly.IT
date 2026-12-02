import { useLayoutEffect, useRef, useState } from 'react';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';
import { DEBUG } from './config.ts';
import { useUserStore } from './store/useUserStore.ts';
import worldMapRaw from './assets/world-map.svg?raw';
import { DebugOverlay } from './components/debug/DebugOverlay.tsx';
import { FlightArrivalModal } from './components/hud/FlightArrivalModal.tsx';
import { FlightStatusBadge } from './components/hud/FlightStatusBadge.tsx';
import { HomeCountryModal } from './components/hud/HomeCountryModal.tsx';
import { LeftPanel } from './components/hud/LeftPanel.tsx';
import { SpinWheelModal } from './components/hud/SpinWheelModal.tsx';
import { TopPanel } from './components/hud/TopPanel.tsx';
import { DiscoveredMapHighlight } from './components/map/DiscoveredMapHighlight.tsx';
import { FlightPlaneOverlay } from './components/map/FlightPlaneOverlay.tsx';

function App() {
  const startFlight = useUserStore((state) => state.startFlight);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isSpinModalOpen, setIsSpinModalOpen] = useState(false);

  useLayoutEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    container.innerHTML = worldMapRaw;
    const svg = container.querySelector('svg');
    if (svg) {
      svg.style.width = '100%';
      svg.style.height = '100%';
      svg.style.userSelect = 'none';
      svgRef.current = svg;
    }

    return () => {
      svgRef.current = null;
    };
  }, []);

  return (
    <div className="app-viewport">
      <HomeCountryModal />
      <FlightArrivalModal />
      <SpinWheelModal
        isOpen={isSpinModalOpen}
        onClose={() => setIsSpinModalOpen(false)}
        onDestinationSelected={startFlight}
      />

      <LeftPanel onOpenSpinWheel={() => setIsSpinModalOpen(true)} />
      <TopPanel />
      <FlightStatusBadge />
      {DEBUG && <DebugOverlay svgRef={svgRef} />}

      <TransformWrapper
        initialScale={1.5}
        minScale={0.8}
        maxScale={15}
        centerOnInit={true}
        wheel={{ step: 0.008 }}
        zoomAnimation={{ animationTime: 350, animationType: 'easeOut' }}
        panning={{ velocityDisabled: false }}
      >
        <TransformComponent
          wrapperStyle={{ width: '100%', height: '100%' }}
          contentStyle={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div className="map-stage">
            <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />
            <FlightPlaneOverlay svgRef={svgRef} />
            <DiscoveredMapHighlight svgRef={svgRef} />
          </div>
        </TransformComponent>
      </TransformWrapper>
    </div>
  );
}

export default App;