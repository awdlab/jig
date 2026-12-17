/** The theme values a chart passes to Chart.js, resolved to colours the canvas understands. */
export type ChartTokens = {
  text: string;
  muted: string;
  grid: string;
  surface: string;
  border: string;
  font: string;
  fontSize: number;
  /** Corner radius in pixels. */
  radius: number;
  palette: readonly RgbaColor[];
};

type RgbaColor = readonly [r: number, g: number, b: number, a: number];

let probe: CanvasRenderingContext2D | null | undefined;

/** Rasterises any CSS colour (`color-mix()`, `oklch()`, …) to sRGB, which Chart.js can parse. */
export function resolveColor(css: string, fallback: RgbaColor = [128, 128, 128, 1]): RgbaColor {
  probe ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!probe || !css) return fallback;
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = '#000';
  probe.fillStyle = css;
  probe.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0, a = 255] = probe.getImageData(0, 0, 1, 1).data;
  return [r, g, b, a / 255];
}

/** A colour as a CSS string, optionally with a different opacity. */
export function colorString(color: RgbaColor, alpha = color[3]): string {
  return `rgb(${color[0]} ${color[1]} ${color[2]} / ${Math.round(alpha * 100) / 100})`;
}

/** Reads the chart's `--jig-chart-*` custom properties from `element`. */
export function readChartTokens(element: HTMLElement, seriesCount: number): ChartTokens {
  const style = getComputedStyle(element);
  const read = (name: string) => style.getPropertyValue(name).trim();
  const color = (name: string) => colorString(resolveColor(read(name)));
  const ruler = document.createElement('div');
  ruler.style.cssText = `position:absolute;visibility:hidden;width:${read('--jig-chart-radius') || '0px'}`;
  element.append(ruler);
  const radius = ruler.getBoundingClientRect().width;
  ruler.remove();
  return {
    radius,
    fontSize: parseFloat(style.fontSize) || 12,
    text: color('--jig-chart-text'),
    muted: color('--jig-chart-muted'),
    grid: color('--jig-chart-grid'),
    surface: color('--jig-chart-surface'),
    border: color('--jig-chart-border'),
    font: style.fontFamily,
    palette: Array.from({ length: seriesCount }, (_, i) =>
      resolveColor(read(`--jig-chart-series-${i + 1}`))
    ),
  };
}
