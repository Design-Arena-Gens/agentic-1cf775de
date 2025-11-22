'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html, Loader } from '@react-three/drei';
import SolarTrackerScene from './SolarTrackerScene';

export default function SceneCanvas() {
  return (
    <>
      <Canvas
        dpr={[1, 1.8]}
        camera={{ position: [10, 7, 12], fov: 45, near: 0.1, far: 1000 }}
      >
        <color attach="background" args={['#030712']} />
        <Suspense
          fallback={
            <Html>
              <div className="rounded-lg border border-white/10 bg-black/80 px-4 py-3 text-sm text-white">
                Chargement du simulateur 3D...
              </div>
            </Html>
          }
        >
          <SolarTrackerScene />
        </Suspense>
      </Canvas>
      <Loader
        barStyles={{ background: 'rgba(253,230,138,0.4)', height: '4px' }}
        innerStyles={{ background: 'rgba(253,230,138,0.9)', height: '4px' }}
        dataInterpolation={(percentage) => `Chargement ${percentage.toFixed(0)}%`}
      />
    </>
  );
}
