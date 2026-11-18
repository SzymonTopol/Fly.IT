import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import WorldMap from './assets/world-map.svg?react';

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', backgroundColor: '#0b132b' }}>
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