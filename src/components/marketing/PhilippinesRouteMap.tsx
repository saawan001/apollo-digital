import React from 'react';
import { CheckCircle2, Info, MapPin, Truck } from 'lucide-react';

const HUB_NODES = [
  { id: 'clark', label: 'Clark', x: 142, y: 88, active: false },
  { id: 'manila', label: 'Manila / Makati', x: 158, y: 126, active: true },
  { id: 'iloilo', label: 'Iloilo', x: 192, y: 205, active: false },
  { id: 'cebu', label: 'Cebu / Mandaue', x: 235, y: 215, active: true },
  { id: 'davao', label: 'Davao', x: 274, y: 298, active: true },
];

const MILESTONES = [
  {
    status: 'In Transit',
    time: '06:45 AM',
    place: 'NAIA Domestic Cargo Terminal, Pasay',
    note: 'Departed Manila Air Hub bound for Mactan-Cebu',
    current: true,
  },
  {
    status: 'Picked Up',
    time: 'Yesterday, 4:30 PM',
    place: 'Ayala North Exchange, Makati',
    note: 'Collected by Joel Santos (L300 Van • NAA-9104)',
    current: false,
  },
  {
    status: 'Assigned',
    time: 'Yesterday, 2:35 PM',
    place: 'Manila Dispatch Center',
    note: 'Assigned to regional linehaul driver',
    current: false,
  },
];

export const PhilippinesRouteMap: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-8 rounded-2xl border border-white/10 bg-navy-950 p-6 text-white sm:p-8 lg:grid-cols-12">
      {/* Left: Stylized Philippine Hub Network Visualization */}
      <div className="lg:col-span-6 flex flex-col justify-between rounded-xl border border-white/10 bg-navy-800/50 p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-cobalt-400">
              Domestic Corridor Network
            </p>
            <h3 className="mt-1 text-sm font-semibold text-white">
              Makati → Cebu Linehaul (Sample)
            </h3>
          </div>
          <span className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] text-slate-300">
            Illustrative Map
          </span>
        </div>

        <div className="my-4 flex items-center justify-center">
          <svg
            viewBox="0 0 380 350"
            className="w-full max-w-[340px] h-auto"
            aria-label="Illustrative Philippine logistics hub route map"
          >
            {/* Subtle coordinate grid */}
            <g stroke="rgba(255,255,255,0.05)" strokeWidth="1">
              <line x1="0" y1="70" x2="380" y2="70" />
              <line x1="0" y1="140" x2="380" y2="140" />
              <line x1="0" y1="210" x2="380" y2="210" />
              <line x1="0" y1="280" x2="380" y2="280" />
              <line x1="95" y1="0" x2="95" y2="350" />
              <line x1="190" y1="0" x2="190" y2="350" />
              <line x1="285" y1="0" x2="285" y2="350" />
            </g>

            {/* Stylized Archipelago Landmass Silhouettes */}
            <path
              d="M125,45 L168,55 L176,120 L165,155 L138,145 L126,95 Z"
              fill="rgba(255,255,255,0.05)"
              stroke="rgba(255,255,255,0.12)"
            />
            <path
              d="M178,180 L255,185 L260,235 L182,230 Z"
              fill="rgba(255,255,255,0.05)"
              stroke="rgba(255,255,255,0.12)"
            />
            <path
              d="M225,260 L305,265 L312,322 L232,318 Z"
              fill="rgba(255,255,255,0.05)"
              stroke="rgba(255,255,255,0.12)"
            />

            {/* Secondary Routes */}
            <path
              d="M 142 88 L 158 126"
              fill="none"
              stroke="rgba(148,163,184,0.35)"
              strokeWidth="1.5"
            />
            <path
              d="M 158 126 Q 175 168, 192 205"
              fill="none"
              stroke="rgba(148,163,184,0.35)"
              strokeWidth="1.5"
            />
            <path
              d="M 235 215 Q 260 255, 274 298"
              fill="none"
              stroke="rgba(148,163,184,0.35)"
              strokeWidth="1.5"
            />

            {/* Highlighted Animated Route: Manila -> Cebu */}
            <path
              d="M 158 126 Q 212 152, 235 215"
              fill="none"
              stroke="#356DFF"
              strokeWidth="2.5"
              className="animate-route-dash"
            />

            {/* Hub Markers */}
            {HUB_NODES.map((hub) => (
              <g key={hub.id}>
                {hub.active && (
                  <circle cx={hub.x} cy={hub.y} r="10" fill="rgba(53,109,255,0.22)" />
                )}
                <circle
                  cx={hub.x}
                  cy={hub.y}
                  r={hub.active ? 5 : 3.5}
                  fill={hub.active ? '#5C91FF' : '#94A3B8'}
                />
                <text
                  x={hub.x + 10}
                  y={hub.y + 4}
                  className={`text-[11px] font-sans ${
                    hub.active ? 'fill-white font-semibold' : 'fill-slate-400'
                  }`}
                >
                  {hub.label}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="flex items-start gap-2 rounded-md border border-white/10 bg-white/5 px-3 py-2 text-[11px] text-slate-300">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cobalt-400" />
          <span>
            Illustrative sample tracking data. Live GPS and external telematics integrations are
            not connected.
          </span>
        </div>
      </div>

      {/* Right: Shipment Status & Delivery Milestones */}
      <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div>
              <span className="font-mono text-xs text-slate-400">TRACKING REFERENCE</span>
              <p className="mt-0.5 font-mono text-lg font-semibold text-white">
                APL-TRK-8841201
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-xs font-medium text-amber-300">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              In Transit
            </span>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-4 text-xs">
            <div className="rounded-lg border border-white/10 bg-white/5 p-3">
              <dt className="text-slate-400 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-cobalt-400" />
                Origin → Destination
              </dt>
              <dd className="mt-1 font-semibold text-white">Makati → Cebu City</dd>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-3">
              <dt className="text-slate-400 flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-cobalt-400" />
                Assigned Driver
              </dt>
              <dd className="mt-1 font-semibold text-white">Joel Santos (NAA-9104)</dd>
            </div>
          </dl>
        </div>

        {/* Milestones */}
        <div className="space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Delivery Milestones
          </p>
          <ol className="space-y-3 border-l border-white/15 ml-2 pl-4">
            {MILESTONES.map((m) => (
              <li key={m.status} className="relative">
                <span
                  className={`absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-navy-950 ${
                    m.current ? 'bg-cobalt-400' : 'bg-slate-500'
                  }`}
                />
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{m.status}</span>
                  <span className="font-mono text-[10px] text-slate-400">{m.time}</span>
                </div>
                <p className="mt-0.5 text-xs text-slate-300">{m.note}</p>
                <p className="text-[11px] text-slate-500">{m.place}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            Sample POD capture ready upon final delivery
          </span>
        </div>
      </div>
    </div>
  );
};

