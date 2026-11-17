import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import debugMap from './assets/DEBUG_DEMO_PNG_MAP.png'

function App() {

  return (
    <>
      <div style={{ width: '100vw', height: '100vh' }}>
        <TransformWrapper
  initialScale={1}
  minScale={0.5}
  maxScale={8}
  centerOnInit={true}
  wheel={{
    step: 0.08, // Lower = gentler, smaller zoom increments per scroll tick (default is ~0.2)
  }}
  zoomAnimation={{
    animationTime: 250, // Duration in ms for the zoom transition to settle
    animationType: 'easeOut', // Smooth deceleration instead of a hard stop
  }}
  panning={{
    velocityDisabled: false, // Keeps that nice glide/inertia when you flick-drag the map
  }}
>
          <TransformComponent
          wrapperStyle={{ width: '100%', height: '100%' }}>
            <img
              src={debugMap}
              alt="Debug Map"
              style={
                {
                  maxWidth: '100%',
                  maxHeight: '100%',
                  display: 'block',
                  userSelect: 'none',
                }
              }
              />
          </TransformComponent>
          </TransformWrapper>
      </div>
    </>
  );
}

export default App
