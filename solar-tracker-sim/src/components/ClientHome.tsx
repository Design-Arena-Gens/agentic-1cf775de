'use client';

import { useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Leva } from 'leva';
import { SolarControlsForm } from './SolarControlsForm';
import { useTrackerStore } from '@/store/trackerStore';
import { formatSunStats } from '@/lib/solarMath';

const SceneCanvas = dynamic(() => import('./SceneCanvas'), { ssr: false });

export function ClientHome() {
  const { sunVector, panelNormal, recalculate } = useTrackerStore((state) => ({
    sunVector: state.sunVector,
    panelNormal: state.panelNormal,
    recalculate: state.recalculate,
  }));

  const stats = useMemo(() => formatSunStats(sunVector, panelNormal), [sunVector, panelNormal]);

  useEffect(() => {
    const interval = setInterval(() => recalculate(), 2000);
    return () => clearInterval(interval);
  }, [recalculate]);

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-slate-950 via-slate-900 to-slate-800 text-slate-100">
      <header className="border-b border-white/10 bg-black/40 px-6 py-5 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-amber-300">
              Suivi Solaire Bi-Axial
            </p>
            <h1 className="text-3xl font-semibold text-white md:text-4xl">
              Simulateur 3D de Pilotage de Panneaux Solaires
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Explorez l&apos;impact du suivi solaire automatique biaxial en ajustant les paramètres géographiques, mécaniques
              et météorologiques, puis visualisez la scène 3D en temps réel.
            </p>
          </div>
          <div className="flex gap-4 text-xs text-slate-300">
            <div>
              <div className="font-semibold text-amber-200">Azimut Soleil</div>
              <div className="text-lg font-mono text-white">{stats.sunAzimuth}</div>
            </div>
            <div>
              <div className="font-semibold text-amber-200">Altitude Soleil</div>
              <div className="text-lg font-mono text-white">{stats.sunAltitude}</div>
            </div>
            <div>
              <div className="font-semibold text-amber-200">Déviation Panneau</div>
              <div className="text-lg font-mono text-white">{stats.panelDelta}</div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center gap-6 px-6 py-6 md:px-10 md:py-10">
        <div className="grid w-full max-w-6xl gap-6 lg:grid-cols-[420px_1fr]">
          <section className="rounded-2xl border border-white/10 bg-black/30 p-5 shadow-2xl shadow-amber-500/5 backdrop-blur">
            <SolarControlsForm />
          </section>
          <section className="relative h-[540px] overflow-hidden rounded-2xl border border-white/10 bg-black/50 shadow-2xl shadow-slate-900/80 backdrop-blur">
            <SceneCanvas />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(253,230,138,0.14),transparent_55%)]" />
          </section>
        </div>
      </main>

      <Leva collapsed hidden />
    </div>
  );
}

export default ClientHome;
