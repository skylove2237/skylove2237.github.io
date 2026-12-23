import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";

export const Snow: React.FC<{ color: string; count?: number }> = ({
  color,
  count = 60,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    // Tuyết mờ hẳn ở vùng chữ để không bị nhìn nhầm thành dấu tiếng Việt.
    <AbsoluteFill
      style={{
        maskImage:
          "linear-gradient(to bottom, #000 14%, transparent 21%, transparent 68%, #000 76%)",
      }}
    >
      <svg width={width} height={height}>
        {Array.from({ length: count }, (_, i) => {
          const depth = random(`d${i}`);
          const span = height + 80;
          const y =
            ((random(`y${i}`) * span + frame * (4 + depth * 9)) % span) - 40;
          const x =
            random(`x${i}`) * width + Math.sin(frame / 22 + i) * (12 + depth * 26);
          return (
            <circle key={i} cx={x} cy={y} r={4 + depth * 11} fill={color} opacity={0.35 + depth * 0.6} />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
