import { Easing, interpolate, useCurrentFrame } from "remotion";
import { C } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = Easing.spring({ damping: 11 });

/** Một múi áo phao, tự "phồng" lên tại khung hình `at`. */
const Tube: React.FC<{ x: number; y: number; w: number; h: number; at: number; fill: string }> = ({ x, y, w, h, at, fill }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [at, at + 18], [0.12, 1], { ...clamp, easing: pop });
  return (
    <g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${0.9 + 0.1 * s} ${s})`}>
      <rect x={-w / 2} y={-h / 2 - 3} width={w} height={h + 6} rx={h * 0.46} fill={fill} />
      <rect x={-w / 2 + 34} y={-h / 2 + 15} width={w * 0.34} height={13} rx={6.5} fill="#fff" opacity={0.38} />
      <path d={`M ${-w / 2 + 40} ${h / 2 - 7} H ${w / 2 - 40}`} stroke="#000" strokeOpacity={0.16} strokeWidth={9} strokeLinecap="round" />
    </g>
  );
};

export const Puffer: React.FC = () => (
  <svg viewBox="0 0 900 900" width="100%" height="100%" overflow="visible">
    {[1, -1].map((side) => (
      <g key={side} transform={side === 1 ? undefined : "translate(900 0) scale(-1 1)"}>
        <g transform="translate(262 205) rotate(17)">
          {[0, 1, 2, 3, 4].map((i) => (
            <Tube key={i} x={-92 + i * 3} y={i * 104} w={184 - i * 6} h={104} at={8 + i * 3} fill={i % 2 ? "#EBA31F" : C.mustard} />
          ))}
          <rect x={-66} y={522} width={132} height={44} rx={16} fill={C.pine} />
        </g>
      </g>
    ))}
    <path d="M320 190 C320 40 580 40 580 190 L560 235 H340 Z" fill="#D48E12" />
    <path d="M365 200 C365 95 535 95 535 200 Z" fill={C.pine} />
    {[0, 1, 2, 3, 4].map((i) => (
      <Tube key={i} x={232 - i * 4} y={180 + i * 118} w={436 + i * 8} h={118} at={4 + i * 3} fill={i % 2 ? "#EBA31F" : C.mustard} />
    ))}
    <path d="M450 186 V768" stroke={C.pine} strokeWidth={13} strokeLinecap="round" />
    <rect x={439} y={222} width={22} height={58} rx={9} fill={C.snow} />
  </svg>
);

export const HatScarf: React.FC = () => {
  const frame = useCurrentFrame();
  const drop = interpolate(frame, [4, 28], [-900, 0], { ...clamp, easing: Easing.spring({ damping: 13 }) });
  const unroll = interpolate(frame, [18, 42], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const sway = Math.sin(frame / 11) * 3;
  const tail = (x: number, len: number, rot: number) => (
    <g transform={`translate(${x} 640) rotate(${rot + sway})`}>
      <g transform={`scale(1 ${unroll})`}>
        <rect x={-62} y={-20} width={124} height={len} fill={C.red} />
        {[0.42, 0.62, 0.82].map((p) => (
          <rect key={p} x={-62} y={len * p - 20} width={124} height={24} fill={C.snow} />
        ))}
        {[-50, -25, 0, 25, 50].map((f) => (
          <rect key={f} x={f - 6} y={len - 22} width={12} height={46} rx={6} fill={C.red} />
        ))}
      </g>
    </g>
  );
  return (
    <svg viewBox="0 0 900 1000" width="100%" height="100%" overflow="visible">
      <g opacity={unroll > 0 ? 1 : 0}>
        {tail(400, 330, 7)}
        {tail(515, 260, -9)}
        <g transform={`translate(450 610) scale(${unroll} 1)`}>
          <rect x={-255} y={-66} width={510} height={132} rx={66} fill="#B93320" />
          <rect x={-275} y={-96} width={550} height={122} rx={61} fill={C.red} />
          {[-190, -90, 70, 170].map((x) => (
            <rect key={x} x={x} y={-96} width={26} height={122} fill={C.snow} transform={`skewX(-8)`} />
          ))}
        </g>
      </g>
      <g transform={`translate(0 ${drop})`}>
        <circle cx={450} cy={62} r={72} fill={C.snow} />
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2;
          return <circle key={i} cx={450 + Math.cos(a) * 62} cy={62 + Math.sin(a) * 62} r={22} fill={C.snow} />;
        })}
        <path d="M214 372 C214 40 686 40 686 372 Z" fill={C.pine} />
        <path d="M218 300 L277 252 L335 300 L393 252 L450 300 L508 252 L566 300 L624 252 L682 300" fill="none" stroke={C.ice} strokeWidth={22} strokeLinejoin="round" />
        <rect x={186} y={338} width={528} height={124} rx={38} fill="#1D5145" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M${228 + i * 40.4} 358 V442`} stroke={C.pine} strokeWidth={11} strokeLinecap="round" />
        ))}
      </g>
    </svg>
  );
};

/** Áo len được "đan" dần từng hàng từ dưới lên. */
export const Sweater: React.FC = () => {
  const frame = useCurrentFrame();
  const rows = 24;
  const row = Math.floor(interpolate(frame, [4, 46], [0, rows], clamp));
  const top = 800 - row * (720 / rows);
  const needle = interpolate(frame % 6, [0, 3, 6], [-70, 70, -70]);
  const zig = (y: number, amp: number) =>
    `M100 ${y} ` + Array.from({ length: 28 }, (_, i) => `L${125 + i * 25} ${y + (i % 2 ? 0 : -amp)}`).join(" ");
  const shape =
    "M330 110 Q450 175 570 110 L668 150 Q712 172 730 220 L842 640 L722 676 L654 420 V760 H246 V420 L178 676 L58 640 L170 220 Q188 172 232 150 Z";
  return (
    <svg viewBox="0 0 900 850" width="100%" height="100%" overflow="visible">
      <defs>
        <clipPath id="shape"><path d={shape} /></clipPath>
        <clipPath id="knit"><rect x={0} y={top} width={900} height={900} /></clipPath>
        <pattern id="stitch" width={20} height={18} patternUnits="userSpaceOnUse">
          <path d="M2 2 L10 14 L18 2" fill="none" stroke="#000" strokeOpacity={0.13} strokeWidth={4} strokeLinecap="round" />
        </pattern>
      </defs>
      <path d={shape} fill="none" stroke={C.red} strokeOpacity={0.35} strokeWidth={5} strokeDasharray="4 16" strokeLinecap="round" />
      <g clipPath="url(#knit)">
        <g clipPath="url(#shape)">
          <rect width={900} height={850} fill={C.red} />
          <rect y={262} width={900} height={132} fill={C.pine} />
          <path d={zig(300, 24)} fill="none" stroke={C.snow} strokeWidth={13} />
          <path d={zig(384, 24)} fill="none" stroke={C.snow} strokeWidth={13} />
          {Array.from({ length: 17 }, (_, i) => (
            <rect key={i} x={-11} y={-11} width={22} height={22} fill={C.mustard} transform={`translate(${50 + i * 50} 329) rotate(45)`} />
          ))}
          <path d={zig(486, 20)} fill="none" stroke={C.mustard} strokeWidth={11} />
          <path d={zig(566, 20)} fill="none" stroke={C.snow} strokeWidth={11} />
          <rect width={900} height={850} fill="url(#stitch)" />
          <rect x={246} y={700} width={408} height={64} fill={C.pine} />
          <path d="M178 676 L58 640 L72 588 L192 624 Z M722 676 L842 640 L828 588 L708 624 Z" fill={C.pine} />
        </g>
        <path d="M330 110 Q450 175 570 110" fill="none" stroke={C.pine} strokeWidth={36} strokeLinecap="round" />
      </g>
      {row < rows ? (
        <g transform={`translate(${450 + needle} ${top})`} strokeLinecap="round" strokeWidth={14}>
          <path d="M0 0 L190 -150" stroke={C.pine} />
          <path d="M0 0 L-190 -150" stroke={C.pine} />
          <circle cx={190} cy={-150} r={17} fill={C.mustard} />
          <circle cx={-190} cy={-150} r={17} fill={C.mustard} />
        </g>
      ) : null}
    </svg>
  );
};
