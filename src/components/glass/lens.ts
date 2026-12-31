/** How far in from its edge the glass is curved, as a part of its radius. */
const CURVED = 0.875;
/** Less up and down, or the edge repeats the tops of the letters. */
const UPRIGHT = 0.35;
const DETAIL = 4;

export interface LensMaps {
  leftEnd: string;
  middle: string;
  rightEnd: string;
}

const mapsByHeight = new Map<number, LensMaps>();

/**
 * Pictures for feDisplacementMap, where red and green say how far each pixel
 * looks to the side and up or down. Curved glass looks towards its middle, the
 * more so at its edge. The ends keep their shape while the middle stretches.
 */
export function lensMaps(height: number): LensMaps {
  let maps = mapsByHeight.get(height);
  if (!maps) {
    const radius = height / 2;
    maps = {
      leftEnd: drawMap(radius, radius, (x) => x - radius),
      middle: drawMap(radius, 1, () => 0),
      rightEnd: drawMap(radius, radius, (x) => x),
    };
    mapsByHeight.set(height, maps);
  }
  return maps;
}

/** `fromCentre` is how far a pixel is to the right of the round end's centre. */
function drawMap(
  radius: number,
  width: number,
  fromCentre: (x: number) => number,
): string {
  const canvas = document.createElement("canvas");
  canvas.width = width * DETAIL;
  canvas.height = radius * 2 * DETAIL;
  const context = canvas.getContext("2d");
  if (!context) return "";
  const image = context.createImageData(canvas.width, canvas.height);
  for (let row = 0; row < canvas.height; row++) {
    for (let column = 0; column < canvas.width; column++) {
      const x = fromCentre((column + 0.5) / DETAIL);
      const y = (row + 0.5) / DETAIL - radius;
      const distance = Math.hypot(x, y) || 1;
      const inwards = Math.min(
        1,
        Math.max(0, (radius - distance) / (radius * CURVED)),
      );
      // Steep at the edge and flat towards the middle.
      const bend = (1 - inwards) ** 2;
      const at = (row * canvas.width + column) * 4;
      image.data[at] = 127.5 - (x / distance) * bend * 127.5;
      image.data[at + 1] = 127.5 - (y / distance) * bend * UPRIGHT * 127.5;
      image.data[at + 2] = 0;
      image.data[at + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}
