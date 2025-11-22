'use client';

import { FormEvent, useMemo } from 'react';
import { useTrackerStore } from '@/store/trackerStore';

const labelStyle =
  'text-xs font-semibold uppercase tracking-[0.2em] text-slate-300';
const inputStyle =
  'mt-1 w-full rounded-lg border border-white/10 bg-black/60 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-amber-300 focus:ring-2 focus:ring-amber-400/40';
const groupStyle = 'flex flex-col gap-2';

export function SolarControlsForm() {
  const {
    latitude,
    longitude,
    date,
    time,
    panelWidth,
    panelHeight,
    panelAzimuth,
    panelElevation,
    maxActuatorSpeed,
    trackingEnabled,
    cloudCover,
    mechanicalLimits,
    sunAngles,
    updateField,
    toggleTracking,
  } = useTrackerStore((state) => ({
    latitude: state.latitude,
    longitude: state.longitude,
    date: state.date,
    time: state.time,
    panelWidth: state.panelWidth,
    panelHeight: state.panelHeight,
    panelAzimuth: state.panelAzimuth,
    panelElevation: state.panelElevation,
    maxActuatorSpeed: state.maxActuatorSpeed,
    trackingEnabled: state.trackingEnabled,
    cloudCover: state.cloudCover,
    mechanicalLimits: state.mechanicalLimits,
    sunAngles: state.sunAngles,
    updateField: state.updateField,
    toggleTracking: state.toggleTracking,
  }));

  const normalizedSunAngles = useMemo(
    () => ({
      altitude: sunAngles.altitude.toFixed(2),
      azimuth: sunAngles.azimuth.toFixed(2),
      declination: sunAngles.declination.toFixed(2),
      hourAngle: sunAngles.hourAngle.toFixed(2),
    }),
    [sunAngles],
  );

  type NumericField =
    | 'latitude'
    | 'longitude'
    | 'panelWidth'
    | 'panelHeight'
    | 'panelAzimuth'
    | 'panelElevation'
    | 'maxActuatorSpeed';

  const handleFloatChange =
    (field: NumericField) => (event: FormEvent<HTMLInputElement>) => {
      const value = Number.parseFloat(event.currentTarget.value);
      if (!Number.isNaN(value)) {
        updateField(field as never, value as never);
      }
    };

  return (
    <form className="flex flex-col gap-5 text-slate-100" action="#">
      <h2 className="text-lg font-semibold text-white">Paramètres de Simulation</h2>

      <div className="grid gap-4 md:grid-cols-2">
        <div className={groupStyle}>
          <label className={labelStyle} htmlFor="latitude">
            Latitude (°)
          </label>
          <input
            id="latitude"
            type="number"
            step="0.01"
            className={inputStyle}
            value={latitude}
            onChange={handleFloatChange('latitude')}
          />
        </div>
        <div className={groupStyle}>
          <label className={labelStyle} htmlFor="longitude">
            Longitude (°)
          </label>
          <input
            id="longitude"
            type="number"
            step="0.01"
            className={inputStyle}
            value={longitude}
            onChange={handleFloatChange('longitude')}
          />
        </div>
        <div className={groupStyle}>
          <label className={labelStyle} htmlFor="date">
            Date d&apos;analyse
          </label>
          <input
            id="date"
            type="date"
            className={inputStyle}
            value={date}
            onChange={(event) => updateField('date', event.currentTarget.value)}
          />
        </div>
        <div className={groupStyle}>
          <label className={labelStyle} htmlFor="time">
            Heure locale
          </label>
          <input
            id="time"
            type="time"
            className={inputStyle}
            value={time}
            onChange={(event) => updateField('time', event.currentTarget.value)}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className={groupStyle}>
          <label className={labelStyle} htmlFor="panelWidth">
            Largeur du panneau (m)
          </label>
          <input
            id="panelWidth"
            type="number"
            step="0.1"
            className={inputStyle}
            value={panelWidth}
            onChange={handleFloatChange('panelWidth')}
          />
        </div>
        <div className={groupStyle}>
          <label className={labelStyle} htmlFor="panelHeight">
            Hauteur du panneau (m)
          </label>
          <input
            id="panelHeight"
            type="number"
            step="0.1"
            className={inputStyle}
            value={panelHeight}
            onChange={handleFloatChange('panelHeight')}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className={groupStyle}>
          <label className={labelStyle} htmlFor="panelAzimuth">
            Azimut panneau (°)
          </label>
          <input
            id="panelAzimuth"
            type="number"
            step="1"
            className={inputStyle}
            value={panelAzimuth}
            onChange={handleFloatChange('panelAzimuth')}
            disabled={trackingEnabled}
          />
        </div>
        <div className={groupStyle}>
          <label className={labelStyle} htmlFor="panelElevation">
            Inclinaison panneau (°)
          </label>
          <input
            id="panelElevation"
            type="number"
            step="1"
            className={inputStyle}
            value={panelElevation}
            onChange={handleFloatChange('panelElevation')}
            disabled={trackingEnabled}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className={groupStyle}>
          <label className={labelStyle} htmlFor="cloudCover">
            Couverture nuageuse (%)
          </label>
          <input
            id="cloudCover"
            type="range"
            min={0}
            max={100}
            value={Math.round(cloudCover * 100)}
            onChange={(event) => updateField('cloudCover', Number(event.currentTarget.value) / 100)}
            className="accent-amber-400"
          />
          <span className="text-[0.7rem] text-slate-300">{Math.round(cloudCover * 100)}%</span>
        </div>
        <div className={groupStyle}>
          <label className={labelStyle} htmlFor="maxActuatorSpeed">
            vitesse max des actionneurs (°/cycle)
          </label>
          <input
            id="maxActuatorSpeed"
            type="number"
            step="0.5"
            min="0.5"
            className={inputStyle}
            value={maxActuatorSpeed}
            onChange={handleFloatChange('maxActuatorSpeed')}
          />
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-white/10 bg-black/40 px-3 py-3">
        <div>
          <div className="text-sm font-semibold text-white">Pilotage automatique</div>
          <div className="text-xs text-slate-300">
            Aligne le panneau sur la position actuelle du soleil dans la limite mécanique définie.
          </div>
        </div>
        <label className="relative inline-flex cursor-pointer items-center">
          <input
            type="checkbox"
            className="peer sr-only"
            checked={trackingEnabled}
            onChange={(event) => toggleTracking(event.currentTarget.checked)}
          />
          <div className="h-6 w-11 rounded-full bg-slate-600 transition peer-checked:bg-amber-500" />
          <span className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition peer-checked:translate-x-5" />
        </label>
      </div>

      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-3 text-xs text-amber-100">
        <div className="font-semibold uppercase tracking-[0.3em] text-amber-300">Analyse Instantanée</div>
        <div className="mt-2 grid gap-x-4 gap-y-1 md:grid-cols-2">
          <span>Altitude soleil: {normalizedSunAngles.altitude}°</span>
          <span>Azimut soleil: {normalizedSunAngles.azimuth}°</span>
          <span>Declinaison: {normalizedSunAngles.declination}°</span>
          <span>Angle horaire: {normalizedSunAngles.hourAngle}°</span>
        </div>
        <p className="mt-2 text-[0.7rem] text-amber-200/80">
          0° d&apos;azimut correspond au sud, positif vers l&apos;ouest; l&apos;altitude négative signifie que le soleil est sous l&apos;horizon.
        </p>
      </div>

      <div className="rounded-lg border border-white/10 bg-black/30 px-3 py-3 text-[0.7rem] text-slate-300">
        <div className="font-semibold text-slate-100">Limites mécaniques (Tilt {mechanicalLimits.tiltMin}° à {mechanicalLimits.tiltMax}°, Azimut {mechanicalLimits.azimuthMin}° à {mechanicalLimits.azimuthMax}°)</div>
        <p className="mt-1">
          Ajustez votre configuration pour rester dans ces limites. L&apos;algorithme de pilotage applique une vitesse
          maximale de {maxActuatorSpeed}° par cycle pour simuler les actionneurs physiques.
        </p>
      </div>
    </form>
  );
}
