import { ImageResponse } from "next/og";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

const ICON_PATH = join(process.cwd(), "node_modules/lucide-static/icons/land-plot.svg");

export async function createAppIcon(size: number) {
  const logoSize = size * 0.72;
  const svg = (await readFile(ICON_PATH, "utf8")).replace("currentColor", "white");

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        background: "black",
      }}
    >
      {/* biome-ignore lint/performance/noImgElement: ImageResponse only supports plain img elements */}
      <img alt="" src={`data:image/svg+xml,${encodeURIComponent(svg)}`} width={logoSize} height={logoSize} />
    </div>,
    { width: size, height: size },
  );
}
