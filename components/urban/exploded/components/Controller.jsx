import Layer from './Layer.jsx';
import { useMats } from '../utils/sceneContext.js';
import { Box, Cyl } from '../utils/primitives.jsx';
import { ESP32Board, ADCBoard, PowerBoard } from './ElectronicsModule.jsx';

const W = 0.9; // enclosure X
const D = 1.1; // enclosure Z
const T = 0.025; // wall thickness
const H = 0.66; // wall height

/**
 * Side-mounted controller. Group origin = centre of the tray floor top.
 * The shell stays together while the lid, ESP32, ADC and power boards lift out in stage 05.
 */
export default function Controller() {
  const m = useMats();
  return (
    <Layer id="controller">
      <Box p={[0, -0.0125, 0]} s={[W, 0.05, D]} m={m.polymer} cast />
      {/* transparent walls */}
      <Box p={[0, H / 2, D / 2 - T / 2]} s={[W, H, T]} m={m.glass} receive={false} />
      <Box p={[0, H / 2, -D / 2 + T / 2]} s={[W, H, T]} m={m.glass} receive={false} />
      <Box p={[W / 2 - T / 2, H / 2, 0]} s={[T, H, D - 2 * T]} m={m.glass} receive={false} />
      <Box p={[-W / 2 + T / 2, H / 2, 0]} s={[T, H, D - 2 * T]} m={m.glass} receive={false} />
      {/* corner posts */}
      {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => (
        <Cyl key={a + '_' + b} p={[a * (W / 2 - 0.03), H / 2, b * (D / 2 - 0.03)]} rad={0.03} h={H} m={m.steel} cast />
      ))}
      {/* cable ports on the -X wall */}
      {[-0.2, 0.2].map((z) => (
        <Cyl key={z} p={[-W / 2 - 0.015, 0.14 + 0.02, z]} rad={0.04} h={0.06} rot={[0, 0, Math.PI / 2]} m={m.gold} />
      ))}

      <Layer id="power"><PowerBoard /></Layer>
      <Layer id="adc"><ADCBoard /></Layer>
      <Layer id="esp32"><ESP32Board /></Layer>
      <Layer id="lid">
        <Box s={[W, 0.04, D]} m={m.glass} receive={false} />
        {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => (
          <Cyl key={a + '_' + b} p={[a * (W / 2 - 0.03), 0.022, b * (D / 2 - 0.03)]} rad={0.028} h={0.012} m={m.steel} />
        ))}
      </Layer>
    </Layer>
  );
}
