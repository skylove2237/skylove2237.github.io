import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, Easing, Interactive, interpolate, staticFile, useCurrentFrame } from "remotion";
import { HatScarf, Puffer, Sweater } from "./Art";
import { Snow } from "./Snow";
import { C, FONT } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);

/** Dòng chữ trượt lên từ sau một mép che. */
const Line: React.FC<{ children: React.ReactNode; at: number; size: number; color: string; weight?: number }> = ({ children, at, size, color, weight = 900 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ overflow: "hidden", paddingTop: size * 0.12, paddingBottom: size * 0.1 }}>
      <Interactive.Div
        name="Text"
        style={{
          fontFamily: FONT,
          fontWeight: weight,
          fontSize: size,
          lineHeight: 1.14,
          letterSpacing: weight === 900 ? "-0.03em" : "-0.01em",
          color,
          translate: interpolate(frame, [at, at + 16], ["0px 135%", "0px 0%"], { ...clamp, easing: out }),
        }}
      >
        {children}
      </Interactive.Div>
    </div>
  );
};

const Hook: React.FC<{ line1: string; line2: string }> = ({ line1, line2 }) => (
  <AbsoluteFill style={{ backgroundColor: C.pine }}>
    <Snow color={C.snow} count={90} />
    <AbsoluteFill style={{ padding: "0 80px", justifyContent: "center", paddingBottom: 200 }}>
      <Line at={0} size={178} color={C.snow}>{line1}</Line>
      <Line at={30} size={178} color={C.mustard}>{line2}</Line>
    </AbsoluteFill>
  </AbsoluteFill>
);

const Product: React.FC<{ title: string; note: string; bg: string; ink: string; children: React.ReactNode }> = ({ title, note, bg, ink, children }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <div style={{ position: "absolute", left: 80, right: 80, top: 190 }}>
        <Line at={6} size={172} color={ink}>{title}</Line>
        <Line at={14} size={60} weight={700} color={ink}>{note}</Line>
      </div>
      <Interactive.Div
        name="Product"
        style={{
          position: "absolute",
          left: 90,
          top: 620,
          width: 900,
          height: 900,
          scale: interpolate(frame, [0, 100], [0.96, 1.06], clamp),
          rotate: interpolate(frame, [0, 100], ["-2deg", "2deg"], clamp),
        }}
      >
        {children}
      </Interactive.Div>
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ line1: string; line2: string; shop: string; action: string }> = ({ line1, line2, shop, action }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.red }}>
      <Snow color={C.snow} count={45} />
      <AbsoluteFill style={{ padding: "0 80px", justifyContent: "center", paddingBottom: 220 }}>
        <Line at={6} size={184} color={C.snow}>{line1}</Line>
        <Line at={12} size={184} color={C.snow}>{line2}</Line>
        <div style={{ height: 70 }} />
        <Line at={24} size={112} color={C.mustard}>{shop}</Line>
        <Interactive.Div
          name="Button"
          style={{
            alignSelf: "flex-start",
            marginTop: 34,
            padding: "30px 52px 34px",
            borderRadius: 28,
            backgroundColor: C.snow,
            color: C.pine,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 58,
            transformOrigin: "0% 50%",
            scale:
              interpolate(frame, [32, 50], [0, 1], { ...clamp, easing: Easing.spring({ damping: 12 }) }) *
              (frame > 55 ? 1 + 0.025 * Math.sin((frame - 55) / 4.8) : 1),
          }}
        >
          {action}
        </Interactive.Div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export type Props = { readonly shopName: string; readonly action: string };

const T = 10;
export const WinterPromo: React.FC<Props> = ({ shopName, action }) => (
  <AbsoluteFill style={{ backgroundColor: C.pine }}>
    <Audio src={staticFile("nhac_nen.wav")} />
    <TransitionSeries>
      <TransitionSeries.Sequence name="Mở đầu" durationInFrames={100}>
        <Hook line1="Trời lạnh rồi." line2="Mặc gì đây?" />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={linearTiming({ durationInFrames: T, easing: out })} />
      <TransitionSeries.Sequence name="Áo phao" durationInFrames={100}>
        <Product title="Áo phao" note="Phồng, nhẹ, ấm người" bg={C.red} ink={C.snow}><Puffer /></Product>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: T, easing: out })} />
      <TransitionSeries.Sequence name="Mũ và khăn" durationInFrames={100}>
        <Product title="Mũ & khăn" note="Quàng vào là hết run" bg={C.mustard} ink={C.pine}><HatScarf /></Product>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: T, easing: out })} />
      <TransitionSeries.Sequence name="Áo len" durationInFrames={100}>
        <Product title="Áo len" note="Mềm từng mũi đan" bg={C.ice} ink={C.pine}><Sweater /></Product>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: "from-bottom" })} timing={linearTiming({ durationInFrames: T, easing: out })} />
      <TransitionSeries.Sequence name="Kêu gọi" durationInFrames={90}>
        <Cta line1="Ấm cả" line2="mùa đông" shop={shopName} action={action} />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
