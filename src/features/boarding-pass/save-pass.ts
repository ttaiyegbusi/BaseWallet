import { PASS_HEIGHT, PASS_WIDTH } from "./pass-shape";

const MARGIN = 44;
const PIXELS_PER_UNIT = 3;

/** Draws everything but the text, which needs the page's own fonts. */
async function drawShapes(
  context: CanvasRenderingContext2D,
  layer: SVGElement,
) {
  const copy = layer.cloneNode(true) as SVGElement;
  copy.querySelectorAll("text").forEach((text) => text.remove());
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", String(PASS_WIDTH * PIXELS_PER_UNIT));
  copy.setAttribute("height", String(PASS_HEIGHT * PIXELS_PER_UNIT));
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(
    new XMLSerializer().serializeToString(copy),
  )}`;
  await image.decode();
  context.drawImage(image, 0, 0, PASS_WIDTH, PASS_HEIGHT);
}

function drawText(context: CanvasRenderingContext2D, text: SVGTextElement) {
  const read = (name: string) => text.getAttribute(name);
  const { fontFamily } = getComputedStyle(text);
  context.font = `${read("font-weight") ?? 400} ${read("font-size")}px ${fontFamily}`;
  context.fillStyle = read("fill") ?? "#000";
  context.globalAlpha = Number(read("fill-opacity") ?? 1);
  const anchor = read("text-anchor");
  context.textAlign =
    anchor === "middle" ? "center" : anchor === "end" ? "right" : "left";
  context.fillText(
    text.textContent ?? "",
    Number(read("x")),
    Number(read("y")),
  );
  context.globalAlpha = 1;
}

/** The pass on a blue background, as a picture. */
async function paintPass(layers: Iterable<SVGElement>): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = (PASS_WIDTH + MARGIN * 2) * PIXELS_PER_UNIT;
  canvas.height = (PASS_HEIGHT + MARGIN * 2) * PIXELS_PER_UNIT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser can't draw the pass");

  const sky = context.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, "#0b2a66");
  sky.addColorStop(0.6, "#1c5cc8");
  sky.addColorStop(1, "#5ba3fb");
  context.fillStyle = sky;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.scale(PIXELS_PER_UNIT, PIXELS_PER_UNIT);
  context.translate(MARGIN, MARGIN);
  await document.fonts.ready;
  // Only the paper, which comes first, has a shadow.
  context.shadowColor = "rgb(3 16 48 / 0.45)";
  context.shadowBlur = 40 * PIXELS_PER_UNIT;
  context.shadowOffsetY = 16 * PIXELS_PER_UNIT;
  for (const layer of layers) {
    await drawShapes(context, layer);
    context.shadowColor = "transparent";
    layer.querySelectorAll("text").forEach((text) => drawText(context, text));
  }

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No picture"))),
      "image/png",
    ),
  );
}

/**
 * Saves the pass as a picture. Phones open their own share sheet, which can put
 * it in the photos. Returns false when the user closes that sheet.
 */
export async function savePass(
  layers: Iterable<SVGElement>,
  name: string,
): Promise<boolean> {
  const file = new File([await paintPass(layers)], `${name}.png`, {
    type: "image/png",
  });
  const isPhone = matchMedia("(pointer: coarse)").matches;
  if (isPhone && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return false;
      // Anything else, such as waiting too long, still leaves the download.
    }
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  return true;
}
