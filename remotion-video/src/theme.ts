import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const FONT = "Be Vietnam Pro";
export const C = {
  pine: "#12382F",
  red: "#D8402B",
  mustard: "#F0AE2E",
  ice: "#CBE3EA",
  snow: "#F7FAFA",
};

const ranges = {
  latin:
    "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122",
  "latin-ext": "U+0100-0101, U+0104-0127, U+012A-0130, U+0132-0151, U+0154-0167, U+016A-019F",
  vietnamese:
    "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB",
};

for (const [subset, unicodeRange] of Object.entries(ranges)) {
  for (const weight of ["700", "900"]) {
    loadFont({
      family: FONT,
      url: staticFile(`fonts/be-vietnam-pro-${subset}-${weight}-normal.woff2`),
      weight,
      unicodeRange,
    });
  }
}
