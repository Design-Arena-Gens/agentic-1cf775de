'use client';

import { useMemo, useRef } from 'react';
import { Color, Mesh, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { Float, Html, OrbitControls, Sky, ContactShadows, Environment } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useTrackerStore } from '@/store/trackerStore';
import { vectorToHeading } from '@/lib/solarMath';

const baseNormal = new Vector3(0, 0, 1);

const PanelSurface = () => {
  const panelRef = useRef<Mesh>(null);
  const {
    panelWidth,
    panelHeight,
    panelNormal,
    sunVector,
    cloudCover,
  } = useTrackerStore((state) => ({
    panelWidth: state.panelWidth,
    panelHeight: state.panelHeight,
    panelNormal: state.panelNormal,
    sunVector: state.sunVector,
    cloudCover: state.cloudCover,
  }));

  const baseColor = useMemo(() => new Color('#111827'), []);
  const litColor = useMemo(() => new Color('#38bdf8'), []);

  const sunDirection = useMemo(
    () => new Vector3(sunVector.x, sunVector.y, sunVector.z).normalize(),
    [sunVector],
  );

  const normalVector = useMemo(
    () => new Vector3(panelNormal.x, panelNormal.y, panelNormal.z).normalize(),
    [panelNormal],
  );

  const sunIntensity = useMemo(() => {
    const heading = vectorToHeading(normalVector);
    const sunHeading = vectorToHeading(sunDirection);
    const alignment =
      Math.max(0, normalVector.clone().dot(sunDirection)) *
      Math.max(0, Math.sin((sunHeading.altitude * Math.PI) / 180));
    return alignment * (1 - cloudCover * 0.75);
  }, [cloudCover, normalVector, sunDirection]);

  useFrame(() => {
    if (!panelRef.current) return;
    const material = panelRef.current.material as MeshStandardMaterial;
    const quaternion = new Quaternion().setFromUnitVectors(baseNormal, normalVector);
    panelRef.current.quaternion.slerp(quaternion, 0.12);

    const blend = Math.min(1, sunIntensity * 1.4);

    const dynamicColor = baseColor.clone().lerp(litColor, blend);
    material.color.copy(dynamicColor);
    material.emissiveIntensity = 0.25 + sunIntensity * 1.6;
    material.emissive.set('#1e3a8a');
  });

  return (
    <mesh ref={panelRef} castShadow receiveShadow>
      <planeGeometry args={[panelWidth, panelHeight, 20, 20]} />
      <meshStandardMaterial
        metalness={0.6}
        roughness={0.35}
        color="#2563eb"
        emissive="#1e40af"
        emissiveIntensity={0.5}
      />
    </mesh>
  );
};

const MountStructure = () => (
  <group>
    <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.25, 0.35, 2.5, 20]} />
      <meshStandardMaterial color="#475569" roughness={0.8} metalness={0.2} />
    </mesh>
    <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
      <sphereGeometry args={[0.4, 32, 32]} />
      <meshStandardMaterial color="#1f2937" metalness={0.3} roughness={0.4} />
    </mesh>
    <mesh position={[0, 0, 0]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.1, 0.1, 5, 16]} />
      <meshStandardMaterial color="#334155" metalness={0.2} roughness={0.6} />
    </mesh>
  </group>
);

const SunLight = () => {
  const { sunVector, cloudCover } = useTrackerStore((state) => ({
    sunVector: state.sunVector,
    cloudCover: state.cloudCover,
  }));

  const position = useMemo(() => {
    const vector = new Vector3(sunVector.x, sunVector.y, sunVector.z);
    return vector.multiplyScalar(70);
  }, [sunVector]);

  const intensity = useMemo(() => {
    const altitude = vectorToHeading(new Vector3(sunVector.x, sunVector.y, sunVector.z)).altitude;
    const base = Math.max(0, Math.sin((altitude * Math.PI) / 180));
    return 2.2 * base * (1 - cloudCover * 0.75);
  }, [cloudCover, sunVector]);

  if (Number.isNaN(intensity) || intensity <= 0) {
    return <hemisphereLight args={['#1f2937', '#0f172a', 0.45]} />;
  }

  return (
    <group>
      <directionalLight
        position={[position.x, position.y, position.z]}
        intensity={intensity}
        castShadow
        color="#fde68a"
      />
      <mesh position={[position.x, position.y, position.z]}>
        <sphereGeometry args={[1.2, 32, 32]} />
        <meshBasicMaterial color="#fbbf24" toneMapped={false} />
      </mesh>
    </group>
  );
};

const Atmosphere = () => {
  const { sunVector, cloudCover } = useTrackerStore((state) => ({
    sunVector: state.sunVector,
    cloudCover: state.cloudCover,
  }));

  return (
    <>
      <Sky
        turbidity={8}
        rayleigh={3}
        mieCoefficient={0.005 + cloudCover * 0.002}
        mieDirectionalG={0.8}
        sunPosition={[sunVector.x * 400, sunVector.y * 400, sunVector.z * 400]}
      />
      <Environment preset="sunset" />
    </>
  );
};

const Ground = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[180, 180, 1, 1]} />
      <meshStandardMaterial color="#0f172a" />
    </mesh>
    <ContactShadows position={[0, 0, 0]} opacity={0.45} scale={28} blur={2} far={15} />
  </group>
);

const Instrumentation = () => {
  const { panelNormal, sunVector } = useTrackerStore((state) => ({
    panelNormal: state.panelNormal,
    sunVector: state.sunVector,
  }));

  const panelHeading = vectorToHeading(new Vector3(panelNormal.x, panelNormal.y, panelNormal.z));
  const sunHeading = vectorToHeading(new Vector3(sunVector.x, sunVector.y, sunVector.z));

  return (
    <Float floatIntensity={1} speed={2.5}>
      <Html position={[6, 5, -4]} transform occlude>
        <div className="rounded-xl border border-white/10 bg-black/70 p-4 text-xs text-white shadow-lg">
          <div className="font-semibold text-amber-300">Télémétrie instantanée</div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <span>Soleil alt: {sunHeading.altitude.toFixed(1)}°</span>
            <span>Soleil az: {sunHeading.azimuth.toFixed(1)}°</span>
            <span>Panneau alt: {panelHeading.altitude.toFixed(1)}°</span>
            <span>Panneau az: {panelHeading.azimuth.toFixed(1)}°</span>
            <span>
              Alignement:&nbsp;
              {Math.round(
                Math.max(
                  0,
                  new Vector3(panelNormal.x, panelNormal.y, panelNormal.z)
                    .normalize()
                    .dot(new Vector3(sunVector.x, sunVector.y, sunVector.z).normalize()),
                ) * 100,
              )}
              %
            </span>
          </div>
        </div>
      </Html>
    </Float>
  );
};

const TrackerAssembly = () => (
  <group position={[0, 1.3, 0]}>
    <PanelSurface />
    <MountStructure />
  </group>
);

const AxisHelper = () => (
  <gridHelper args={[120, 120, '#1e293b', '#1e293b']} position={[0, 0.01, 0]} />
);

const SolarTrackerScene = () => {
  return (
    <>
      <group position={[0, 1.5, 0]}>
        <TrackerAssembly />
      </group>
      <SunLight />
      <Atmosphere />
      <Ground />
      <AxisHelper />
      <Instrumentation />
      <OrbitControls
        enableDamping
        dampingFactor={0.15}
        maxPolarAngle={Math.PI * 0.49}
        minDistance={8}
        maxDistance={35}
      />
      <fog attach="fog" args={['#020617', 15, 120]} />
      <hemisphereLight args={['#334155', '#0f172a', 0.35]} />
    </>
  );
};

export default SolarTrackerScene;
