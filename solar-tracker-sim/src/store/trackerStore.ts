'use client';

import { create } from 'zustand';
import {
  approach,
  approachAngle,
  calculateSunPosition,
  clamp,
  clampAngle,
  normalizeAngle,
  panelNormalFromOrientation,
  toFixedAngle,
  vectorFromAzAlt,
} from '@/lib/solarMath';

export type Vector3Tuple = { x: number; y: number; z: number };

type MechanicalLimits = {
  tiltMin: number;
  tiltMax: number;
  azimuthMin: number;
  azimuthMax: number;
};

type TrackerState = {
  latitude: number;
  longitude: number;
  date: string;
  time: string;
  panelWidth: number;
  panelHeight: number;
  panelElevation: number;
  panelAzimuth: number;
  maxActuatorSpeed: number;
  trackingEnabled: boolean;
  mechanicalLimits: MechanicalLimits;
  cloudCover: number;
  sunVector: Vector3Tuple;
  panelNormal: Vector3Tuple;
  sunAngles: {
    altitude: number;
    azimuth: number;
    declination: number;
    hourAngle: number;
  };
  updateField: <K extends keyof Omit<TrackerState, 'updateField' | 'recalculate' | 'toggleTracking'>>(
    field: K,
    value: TrackerState[K],
  ) => void;
  toggleTracking: (enabled: boolean) => void;
  recalculate: () => void;
};

const now = new Date();
const isoDate = now.toISOString();
const defaultDate = isoDate.slice(0, 10);
const defaultTime = isoDate.slice(11, 16);

const initialSunAngles = calculateSunPosition({
  latitude: 48.8566,
  longitude: 2.3522,
  date: defaultDate,
  time: defaultTime,
});

const initialSunVector = vectorFromAzAlt(initialSunAngles.azimuth, initialSunAngles.altitude);
const initialPanelNormal = panelNormalFromOrientation(initialSunAngles.azimuth, initialSunAngles.altitude);

export const useTrackerStore = create<TrackerState>((set, get) => ({
  latitude: 48.8566,
  longitude: 2.3522,
  date: defaultDate,
  time: defaultTime,
  panelWidth: 2.4,
  panelHeight: 1.4,
  panelElevation: toFixedAngle(clamp(initialSunAngles.altitude, 0, 90)),
  panelAzimuth: toFixedAngle(normalizeAngle(initialSunAngles.azimuth)),
  maxActuatorSpeed: 4,
  trackingEnabled: true,
  mechanicalLimits: {
    tiltMin: 0,
    tiltMax: 90,
    azimuthMin: -135,
    azimuthMax: 135,
  },
  cloudCover: 0.15,
  sunVector: initialSunVector,
  panelNormal: initialPanelNormal,
  sunAngles: initialSunAngles,
  updateField: (field, value) => {
    set({ [field]: value } as Partial<TrackerState>);
    get().recalculate();
  },
  toggleTracking: (enabled) => {
    set({ trackingEnabled: enabled });
    get().recalculate();
  },
  recalculate: () => {
    const state = get();

    const sunAngles = calculateSunPosition({
      latitude: state.latitude,
      longitude: state.longitude,
      date: state.date,
      time: state.time,
    });

    const sunVector = vectorFromAzAlt(sunAngles.azimuth, sunAngles.altitude);
    const { tiltMin, tiltMax, azimuthMin, azimuthMax } = state.mechanicalLimits;

    let desiredElevation = sunAngles.altitude;
    let desiredAzimuth = sunAngles.azimuth;

    if (!state.trackingEnabled || sunAngles.altitude < 0) {
      desiredElevation = state.panelElevation;
      desiredAzimuth = state.panelAzimuth;
    }

    desiredElevation = clamp(desiredElevation, tiltMin, tiltMax);
    desiredAzimuth = clampAngle(desiredAzimuth, azimuthMin, azimuthMax);

    const nextElevation = approach(state.panelElevation, desiredElevation, state.maxActuatorSpeed);
    const nextAzimuth = approachAngle(state.panelAzimuth, desiredAzimuth, state.maxActuatorSpeed);

    const panelNormal = panelNormalFromOrientation(nextAzimuth, nextElevation);

    set({
      sunVector,
      sunAngles,
      panelElevation: toFixedAngle(nextElevation),
      panelAzimuth: toFixedAngle(normalizeAngle(nextAzimuth)),
      panelNormal,
    });
  },
}));
