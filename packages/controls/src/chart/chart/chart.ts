import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { JIG_CONFIG } from '@awdlab/jig/api/ng';
import { JigBase, JigPt, provideSelf } from '@awdlab/jig/base';
import { CHART_SERIES_COUNT, chartControlTemplate } from '@awdlab/jig-themes/templates/chart';

import { colorString, readChartTokens, type ChartTokens } from '../theme';

import type { Chart, ChartData, ChartOptions, ChartType } from 'chart.js';

/** A data point the user clicked. */
export interface ChartElementEvent {
  datasetIndex: number;
  index: number;
  /** The label of the point, from `data.labels`. */
  label: string | undefined;
  value: unknown;
}

const CARTESIAN: ReadonlySet<string> = new Set(['bar', 'line', 'scatter', 'bubble']);
const RADIAL: ReadonlySet<string> = new Set(['radar', 'polarArea']);
const PER_POINT: ReadonlySet<string> = new Set(['pie', 'doughnut', 'polarArea']);
const FILLED: ReadonlySet<string> = new Set(['line', 'radar']);

/**
 * A chart built on Chart.js that takes its colours and fonts from the jig theme. Datasets without
 * colours get the theme's series palette; `options` are Chart.js options merged over themed
 * defaults. Chart.js loads on first use, so apps without a chart don't ship it.
 *
 * @example
 * <jig-chart type="bar" label="Revenue" [data]="{ labels: ['Q1', 'Q2'], datasets: [{ label: '2026', data: [12, 19] }] }" />
 *
 * @category control
 */
@Component({
  selector: 'jig-chart',
  templateUrl: './chart.html',
  imports: [JigPt],
  providers: [provideSelf(JigChart)],
})
export class JigChart extends JigBase<'chart'> {
  /** The Chart.js chart type. @default bar */
  public readonly type = input<ChartType>('bar');
  /** The chart data. Datasets without colours get the theme's series palette. */
  public readonly data = input.required<ChartData>();
  /** Chart.js options (`ChartOptions`), merged over the themed defaults. */
  public readonly options = input<Record<string, unknown>>({});
  /** Accessible name of the chart; pair it with a short summary of what it shows. */
  public readonly label = input<string | null>(null);
  /** Emits when the user clicks a data point. */
  public readonly elementClicked = output<ChartElementEvent>();

  protected readonly theme = this.injectThemeTemplate(chartControlTemplate, 'root');

  private readonly _canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly _host = inject(ElementRef<HTMLElement>);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _config = inject(JIG_CONFIG);
  private readonly _chart = signal<Chart | null>(null);
  private _current: Chart | null = null;
  private readonly _tokens = signal<ChartTokens | null>(null);
  private _chartType: ChartType | null = null;
  private _mergeOptions: ((target: object, ...sources: object[]) => object) | null = null;
  private _ChartCtor: typeof Chart | null = null;

  /** The Chart.js chart once it has loaded, for anything the inputs don't cover. */
  public readonly instance = this._chart.asReadonly();

  /** The data as a table for screen readers. */
  protected readonly table = computed(() => {
    const { labels = [], datasets } = this.data();
    const cell = (value: unknown): string =>
      typeof value === 'object' && value !== null && 'x' in value && 'y' in value
        ? `${String(value.x)}, ${String(value.y)}`
        : String(value ?? '');
    const length = Math.max(labels.length, ...datasets.map(dataset => dataset.data.length));
    return {
      headings: datasets.map((dataset, i) => dataset.label ?? String(i + 1)),
      rows: Array.from({ length }, (_, row) => ({
        label: String(labels[row] ?? row + 1),
        cells: datasets.map(dataset => cell(dataset.data[row])),
      })),
    };
  });

  constructor() {
    super();
    afterNextRender(() => void this.create());
    this._destroyRef.onDestroy(() => this._current?.destroy());
    effect(() => this.sync());
  }

  protected onClick(event: MouseEvent): void {
    const chart = this._current;
    if (!chart) return;
    const [hit] = chart.getElementsAtEventForMode(event, 'nearest', { intersect: true }, true);
    if (!hit) return;
    const labels = chart.data.labels as unknown[] | undefined;
    this.elementClicked.emit({
      datasetIndex: hit.datasetIndex,
      index: hit.index,
      label: labels?.[hit.index] === undefined ? undefined : String(labels[hit.index]),
      value: chart.data.datasets[hit.datasetIndex]?.data[hit.index],
    });
  }

  private async create(): Promise<void> {
    let modules;
    try {
      modules = await Promise.all([import('chart.js'), import('chart.js/helpers')]);
    } catch (error) {
      console.error('jig-chart: could not load chart.js, install the `chart.js` package.', error);
      return;
    }
    if (this._destroyRef.destroyed || !this._host.nativeElement.isConnected) return;
    const [{ Chart, registerables }, { merge }] = modules;
    Chart.register(...registerables);
    this._ChartCtor = Chart;
    this._mergeOptions = merge as typeof this._mergeOptions;
    this._tokens.set(readChartTokens(this._host.nativeElement, CHART_SERIES_COUNT));
    this.watchTheme();
  }

  /** Re-reads the theme when its variables can have changed: dark mode, a new colour, a new theme. */
  private watchTheme(): void {
    let frame = 0;
    const refresh = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const next = readChartTokens(this._host.nativeElement, CHART_SERIES_COUNT);
        if (JSON.stringify(next) !== JSON.stringify(this._tokens())) this._tokens.set(next);
      });
    };
    const observer = new MutationObserver(refresh);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style', 'data-theme'],
    });
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    const media = matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', refresh);
    this._destroyRef.onDestroy(() => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      media.removeEventListener('change', refresh);
    });
  }

  private sync(): void {
    const tokens = this._tokens();
    const ChartCtor = this._ChartCtor;
    const merge = this._mergeOptions;
    if (!tokens || !ChartCtor || !merge) return;
    const type = this.type();
    const data = this.themedData(type, tokens);
    const options = merge(this.themedOptions(type, tokens), this.options()) as ChartOptions;

    if (this._current && this._chartType !== type) {
      this._current.destroy();
      this._current = null;
    }
    if (this._current) {
      this._current.data = data;
      this._current.options = options;
      this._current.update();
    } else {
      this._chartType = type;
      this._current = new ChartCtor(this._canvas().nativeElement, { type, data, options } as never);
      this._chart.set(this._current);
    }
  }

  private themedData(type: ChartType, tokens: ChartTokens): ChartData {
    const data = this.data();
    const color = (i: number) => tokens.palette[i % tokens.palette.length] ?? tokens.palette[0]!;
    return {
      ...data,
      datasets: data.datasets.map((dataset, i) => {
        const kind = (dataset as { type?: string }).type ?? type;
        const base = color(i);
        const perPoint = PER_POINT.has(kind);
        return {
          backgroundColor: perPoint
            ? dataset.data.map((_, j) => colorString(color(j)))
            : colorString(base, FILLED.has(kind) ? 0.14 : base[3]),
          borderColor: perPoint ? tokens.surface : colorString(base),
          pointBackgroundColor: colorString(base),
          pointBorderColor: tokens.surface,
          pointHoverBackgroundColor: colorString(base),
          ...dataset,
        };
      }),
    } as ChartData;
  }

  private themedOptions(type: ChartType, tokens: ChartTokens): ChartOptions {
    const ticks = { color: tokens.muted, padding: 8 };
    const x = { ticks, grid: { display: false }, border: { display: false } };
    const y = { ticks, grid: { color: tokens.grid }, border: { display: false } };
    const r = {
      ticks: { ...ticks, backdropColor: 'transparent' },
      grid: { color: tokens.grid },
      angleLines: { color: tokens.grid },
      pointLabels: { color: tokens.muted },
      border: { display: false },
    };
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation:
        this._config.disableAnimations || matchMedia('(prefers-reduced-motion: reduce)').matches
          ? false
          : undefined,
      color: tokens.text,
      font: { family: tokens.font, size: tokens.fontSize },
      layout: { padding: 4 },
      elements: {
        bar: { borderRadius: tokens.radius, borderSkipped: 'middle', borderWidth: 0 },
        line: { tension: 0.35, borderWidth: 2, borderJoinStyle: 'round' },
        point: { radius: 3, hoverRadius: 5, borderWidth: 2, hoverBorderWidth: 2 },
        arc: { borderWidth: 2, hoverOffset: 6, borderRadius: tokens.radius },
      },
      datasets: { bar: { maxBarThickness: 44, barPercentage: 0.8, categoryPercentage: 0.7 } },
      cutout: type === 'doughnut' ? '68%' : undefined,
      plugins: {
        legend: {
          align: 'end',
          labels: {
            color: tokens.text,
            usePointStyle: true,
            pointStyle: 'circle',
            boxWidth: 8,
            boxHeight: 8,
            padding: 16,
          },
        },
        title: { color: tokens.text },
        tooltip: {
          backgroundColor: tokens.surface,
          titleColor: tokens.text,
          bodyColor: tokens.muted,
          borderColor: tokens.border,
          borderWidth: 1,
          cornerRadius: tokens.radius + 2,
          padding: 10,
          boxPadding: 4,
          usePointStyle: true,
          caretSize: 0,
          titleFont: { weight: 600 },
        },
      },
      scales: CARTESIAN.has(type) ? { x, y } : RADIAL.has(type) ? { r } : undefined,
    } as ChartOptions;
  }
}
