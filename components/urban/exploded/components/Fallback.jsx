/** Static, accessible fallback shown when WebGL is unavailable or the 3D scene throws. */
export default function Fallback({ cfg, title, subtitle }) {
  const order = ['plate', 'topfilm', 'springs', 'support', 'acrylic', 'tribo', 'pcb', 'base'];
  const names = {
    plate: 'Structural pavement surface',
    topfilm: 'Upper mesh film',
    springs: 'Mechanical compression assembly',
    support: 'Support plate',
    acrylic: 'Acrylic spacer plate',
    tribo: 'Electrical interconnection network',
    pcb: 'Piezoelectric energy-harvesting layer',
    base: 'Structural base',
  };
  return (
    <div className="up-fallback" role="group" aria-label={`${title} layer stack`}>
      <h2>{title}</h2>
      <p>{subtitle}</p>
      <ol>
        {order.filter((id) => cfg.layers[id]).map((id) => (
          <li key={id}>{names[id]}</li>
        ))}
      </ol>
      <p className="up-fallback__note">Interactive 3D view needs WebGL. Controller electronics: signal conditioning, ESP32 processing unit, energy storage and power management.</p>
    </div>
  );
}
