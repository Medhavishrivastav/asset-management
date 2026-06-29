import {
  Headphones,
  Server,
  MonitorCog,
  Brain,
  BarChart3,
  Shield,
  Activity,
  Cloud,
  Lock,
} from 'lucide-react';

const ORBIT_NODES = [
  { Icon: Server, label: 'Assets', color: '#22d3ee', angle: -90 },
  { Icon: MonitorCog, label: 'Service', color: '#4ade80', angle: -30 },
  { Icon: Brain, label: 'Knowledge', color: '#fbbf24', angle: 30 },
  { Icon: BarChart3, label: 'Analytics', color: '#38bdf8', angle: 90 },
  { Icon: Shield, label: 'Security', color: '#34d399', angle: 150 },
  { Icon: Activity, label: 'Monitoring', color: '#a78bfa', angle: 210 },
];

const BINARY_COLS = ['010110', '101001', '001101', '110010', '011100'];

export default function LoginAnimatedBackground() {
  return (
    <div className="login-noc" aria-hidden="true">
      <div className="login-noc__base" />
      <div className="login-noc__glow" />

      <div className="login-noc__map" />

      <div className="login-noc__binary">
        {BINARY_COLS.map((code, i) => (
          <span key={i} className="login-noc__binary-col" style={{ '--col-i': i }}>
            {code.repeat(12)}
          </span>
        ))}
      </div>

      <div className="login-noc__network">
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i} className="login-noc__node" style={{ '--n': i }} />
        ))}
      </div>

      <div className="login-noc__hub-wrap">
        <div className="login-noc__hub">
          <div className="login-noc__ring login-noc__ring--dashed login-noc__ring--1" />
          <div className="login-noc__ring login-noc__ring--dots login-noc__ring--2" />
          <div className="login-noc__ring login-noc__ring--solid login-noc__ring--3" />
          <div className="login-noc__ring login-noc__ring--dashed login-noc__ring--4" />
          <div className="login-noc__hub-core">
            <Headphones size={42} strokeWidth={1.5} />
          </div>
        </div>

        <div className="login-noc__orbit">
          {ORBIT_NODES.map(({ Icon, label, color, angle }) => (
            <div
              key={label}
              className="login-noc__orbit-node"
              style={{
                '--angle': `${angle}deg`,
                '--counter-angle': `${-angle}deg`,
                '--node-color': color,
              }}
            >
              <div className="login-noc__orbit-line" />
              <div className="login-noc__orbit-icon-wrap">
                <div className="login-noc__orbit-icon">
                  <Icon size={22} strokeWidth={1.75} />
                  <span>{label}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="login-noc__horizon">
        <div className="login-noc__rack" />
        <div className="login-noc__rack login-noc__rack--sm" />
        <div className="login-noc__screen">
          <div className="login-noc__chart-bars" />
        </div>
        <div className="login-noc__cloud-lock">
          <Cloud size={28} strokeWidth={1.5} />
          <Lock size={14} className="login-noc__lock-badge" />
        </div>
      </div>

      <div className="login-noc__scan" />
      <div className="login-noc__panel-fade" />
    </div>
  );
}
