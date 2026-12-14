import { useId } from "react";

const L = { pathLength: 1 };

function Block({ b }) {
  const [type, ...a] = b;
  switch (type) {
    case "nav": {
      const [w] = a;
      return (
        <g>
          <rect {...L} x="5" y="4" width="13" height="5" rx="1" />
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} {...L} x1={w * 0.3 + i * w * 0.08} y1="6.5" x2={w * 0.3 + i * w * 0.08 + w * 0.05} y2="6.5" />
          ))}
          <rect {...L} x={w - 24} y="3.5" width="18" height="6" rx="2" />
          <line {...L} x1="0" y1="13" x2={w} y2="13" className="sk-faint" />
        </g>
      );
    }
    case "img": {
      const [x, y, w, h] = a;
      return (
        <g>
          <rect {...L} x={x} y={y} width={w} height={h} />
          <line {...L} x1={x} y1={y} x2={x + w} y2={y + h} className="sk-faint" />
          <line {...L} x1={x + w} y1={y} x2={x} y2={y + h} className="sk-faint" />
        </g>
      );
    }
    case "oval": {
      const [cx, cy, rx, ry] = a;
      const k = 0.7;
      return (
        <g>
          <ellipse {...L} cx={cx} cy={cy} rx={rx} ry={ry} />
          <line {...L} x1={cx - rx * k} y1={cy - ry * k} x2={cx + rx * k} y2={cy + ry * k} className="sk-faint" />
          <line {...L} x1={cx + rx * k} y1={cy - ry * k} x2={cx - rx * k} y2={cy + ry * k} className="sk-faint" />
        </g>
      );
    }
    case "h":
    case "p": {
      const [x, y, w, n] = a;
      const gap = type === "h" ? 6 : 3.6;
      return (
        <g className={type === "h" ? "sk-thick" : "sk-thin"}>
          {Array.from({ length: n }, (_, i) => (
            <line key={i} {...L} x1={x} y1={y + i * gap} x2={x + w * (i === n - 1 && n > 1 ? 0.62 : 1 - (i % 3) * 0.1)} y2={y + i * gap} />
          ))}
        </g>
      );
    }
    case "btn": {
      const [x, y, w, h] = a;
      return (
        <g>
          <rect {...L} x={x} y={y} width={w} height={h} rx={h / 2.5} />
          <line {...L} x1={x + w * 0.25} y1={y + h / 2} x2={x + w * 0.75} y2={y + h / 2} className="sk-thin" />
        </g>
      );
    }
    case "box": {
      const [x, y, w, h, r = 0] = a;
      return <rect {...L} x={x} y={y} width={w} height={h} rx={r} />;
    }
    case "dot": {
      const [cx, cy, r] = a;
      return <circle {...L} cx={cx} cy={cy} r={r} />;
    }
    case "path":
      return <path {...L} d={a[0]} />;
    case "note": {
      const [x, y, text, angle = -4] = a;
      return (
        <text x={x} y={y} className="sk-note" transform={`rotate(${angle} ${x} ${y})`}>
          {text}
        </text>
      );
    }
    case "arrow": {
      const [x1, y1, x2, y2] = a;
      const ang = Math.atan2(y2 - y1, x2 - x1);
      const h = (s) => `${x2 - 3.5 * Math.cos(ang + s)},${y2 - 3.5 * Math.sin(ang + s)}`;
      return (
        <g className="sk-pen">
          <path {...L} d={`M${x1},${y1} Q${(x1 + x2) / 2 + 6},${(y1 + y2) / 2 - 6} ${x2},${y2}`} />
          <path {...L} d={`M${h(0.5)} L${x2},${y2} L${h(-0.5)}`} />
        </g>
      );
    }
    default:
      return null;
  }
}

export default function Sketch({ blocks, w = 160, h = 100, className = "" }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg className={`sketch ${className}`} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <filter id={`rough${id}`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="1.4" />
        </filter>
      </defs>
      <g filter={`url(#rough${id})`}>
        {blocks.map((b, i) => (
          <g key={i} className="sk-block" style={{ "--k": i }}>
            <Block b={b[0] === "nav" ? ["nav", w] : b} />
          </g>
        ))}
      </g>
    </svg>
  );
}
