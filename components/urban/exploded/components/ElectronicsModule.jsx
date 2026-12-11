import { useMats } from '../utils/sceneContext.js';
import { Box, Cyl } from '../utils/primitives.jsx';

/** ESP32 development board: dark PCB, RF shield can, meander antenna, USB port, pin headers, status LED. */
export function ESP32Board() {
  const m = useMats();
  return (
    <group>
      <Box s={[0.55, 0.03, 0.9]} m={m.pcbBlack} cast />
      <Box p={[0, 0.0375, -0.1]} s={[0.3, 0.045, 0.36]} m={m.steel} cast />
      <Box p={[0, 0.062, -0.1]} s={[0.16, 0.003, 0.08]} m={m.chip} />
      {[-0.38, -0.34, -0.3, -0.26].map((z, i) => (
        <Box key={z} p={[i % 2 ? 0.1 : -0.1, 0.018, z - 0.01]} s={[0.22, 0.004, 0.018]} m={m.copper} receive={false} />
      ))}
      <Box p={[0, 0.045, 0.4]} s={[0.15, 0.06, 0.16]} m={m.steel} cast />
      {[-0.22, 0.22].map((x) => (
        <group key={x}>
          <Box p={[x, 0.035, 0.05]} s={[0.04, 0.04, 0.76]} m={m.chip} />
          {Array.from({ length: 10 }, (_, i) => (
            <Box key={i} p={[x, 0.065, -0.3 + i * 0.07]} s={[0.012, 0.03, 0.012]} m={m.gold} />
          ))}
        </group>
      ))}
      <Box p={[0.12, 0.028, 0.28]} s={[0.05, 0.02, 0.05]} m={m.chip} />
      <Box p={[-0.12, 0.022, 0.3]} s={[0.025, 0.012, 0.025]} m={m.cyanGlow} receive={false} />
    </group>
  );
}

/** ADC / signal-conditioning board: green PCB, converter IC with pins, blue screw terminals, header, passives. */
export function ADCBoard() {
  const m = useMats();
  return (
    <group>
      <Box s={[0.62, 0.03, 0.62]} m={m.pcbGreen} cast />
      <Box p={[0, 0.0375, 0]} s={[0.18, 0.045, 0.18]} m={m.chip} cast />
      {[-1, 1].map((s) => (
        <Box key={s} p={[0, 0.03, s * 0.1]} s={[0.2, 0.012, 0.02]} m={m.steel} />
      ))}
      {[-0.14, 0.14].map((z) => (
        <group key={z} position={[-0.25, 0.065, z]}>
          <Box s={[0.12, 0.1, 0.12]} m={m.terminal} cast />
          <Cyl p={[0, 0.052, 0]} rad={0.03} h={0.01} m={m.gold} />
        </group>
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <Box key={i} p={[0.27, 0.05, -0.2 + i * 0.08]} s={[0.014, 0.05, 0.014]} m={m.gold} />
      ))}
      {[[0.15, 0.2], [0.2, 0.2], [-0.1, -0.22], [0.1, -0.22]].map(([x, z], i) => (
        <Box key={i} p={[x, 0.025, z]} s={[0.05, 0.02, 0.03]} m={m.ceramic} />
      ))}
      <Box p={[0, 0.0155, 0.12]} s={[0.4, 0.003, 0.012]} m={m.cyanGlow} receive={false} />
    </group>
  );
}

/** Power-management board: DC-DC section with inductor, electrolytic capacitors, controller IC, terminal block. */
export function PowerBoard() {
  const m = useMats();
  return (
    <group>
      <Box s={[0.74, 0.03, 0.74]} m={m.pcbBlue} cast />
      <mesh position={[-0.15, 0.075, -0.1]} rotation={[Math.PI / 2, 0, 0]} material={m.copper} castShadow dispose={null}>
        <torusGeometry args={[0.1, 0.045, 12, 28]} />
      </mesh>
      {[[0.15, 0.2], [0.27, 0.2]].map(([x, z]) => (
        <group key={x} position={[x, 0.09, z]}>
          <Cyl rad={0.06} h={0.12} m={m.chip} cast />
          <Cyl p={[0, 0.062, 0]} rad={0.045} h={0.005} m={m.steel} />
        </group>
      ))}
      <Box p={[0.2, 0.0375, -0.2]} s={[0.15, 0.045, 0.15]} m={m.chip} cast />
      <group position={[-0.28, 0.06, 0.25]}>
        <Box s={[0.14, 0.09, 0.2]} m={m.terminal} cast />
      </group>
      <Box p={[-0.1, 0.0155, 0.1]} s={[0.5, 0.003, 0.014]} m={m.cyanGlow} receive={false} />
      <Box p={[0.37, 0.025, 0]} s={[0.04, 0.02, 0.1]} m={m.gold} />
    </group>
  );
}
