import { Composition } from "remotion";
import { WinterPromo } from "./WinterPromo";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="WinterPromo"
    component={WinterPromo}
    durationInFrames={450}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{ shopName: "TÊN SHOP", action: "Nhắn tin chọn mẫu" }}
  />
);
