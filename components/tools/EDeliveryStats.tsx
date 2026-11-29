import { toolBodyClass, toolSectionTitleClass, toolShellClass } from "@/components/layout/toolPrimitives";
import { GMINY_IN_POLAND, PUBLIC_DEADLINE, eDeliveryStatsAnchor, eDeliveryStatsContent as content, eDeliveryStatsCsvPath } from "@/content/pl/tools/e-delivery-stats";
import { NO_VOIVODESHIP, STAT_CATEGORIES } from "@/lib/tools/e-delivery-stats";
import type { StatsPoint } from "@/lib/tools/e-delivery-stats-data";

const linkClass = "text-[var(--color-blue)] underline underline-offset-4 hover:text-[var(--color-blue-deep)]";
const subTitleClass = "m-0 text-[1.3rem] leading-[1.25] tracking-[-0.02em] text-[var(--color-ink)]";
const summaryClass = `${linkClass} cursor-pointer text-[0.98rem]`;
const thClass = "border-b border-[rgba(11,17,22,0.16)] py-2.5 pr-4 font-semibold";
const tdClass = "border-b border-[rgba(11,17,22,0.08)] py-2.5 pr-4";
const numClass = `${tdClass} text-right tabular-nums`;

const number = new Intl.NumberFormat("pl-PL");
const percent = new Intl.NumberFormat("pl-PL", { style: "percent", maximumFractionDigits: 0 });
const signed = new Intl.NumberFormat("pl-PL", { signDisplay: "exceptZero" });

function formatListDate(iso: string, style: "long" | "short" = "long") {
  const options: Intl.DateTimeFormatOptions = style === "long" ? { day: "numeric", month: "long", year: "numeric" } : { day: "2-digit", month: "2-digit", year: "numeric" };
  return new Intl.DateTimeFormat("pl-PL", options).format(new Date(`${iso}T12:00:00`));
}

function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

/** Every number the copy refers to, worked out from the series. */
function statsFacts(points: StatsPoint[]) {
  const first = points[0];
  const last = points[points.length - 1];
  const afterDeadline = points.find((point) => point.listDate >= PUBLIC_DEADLINE) ?? last;
  const beforeDeadline = [...points].reverse().find((point) => point.listDate < PUBLIC_DEADLINE) ?? first;
  const year = last.listDate.slice(0, 4);
  // The last list of the previous year is the baseline for "this year".
  const yearStart = [...points].reverse().find((point) => point.listDate < `${year}-01-01`) ?? first;
  const months = Math.max(1, Number(last.listDate.slice(5, 7)) - 1 + Number(last.listDate.slice(8, 10)) / 30);
  const thisYear = last.total - yearStart.total;

  return {
    first,
    last,
    yearStart,
    values: {
      first: number.format(first.total),
      firstDate: formatListDate(first.listDate),
      last: number.format(last.total),
      lastDate: formatListDate(last.listDate),
      growthPct: percent.format(last.total / first.total - 1),
      afterDeadlineDate: formatListDate(afterDeadline.listDate),
      deadlineJump: number.format(afterDeadline.total - first.total),
      taxBefore: number.format(first.byCategory.tax),
      taxAfter: number.format(beforeDeadline.byCategory.tax),
      gmina: number.format(last.byCategory.gmina),
      gminaFirst: number.format(first.byCategory.gmina),
      gminy: number.format(GMINY_IN_POLAND),
      school: number.format(last.byCategory.school),
      schoolShare: percent.format(last.byCategory.school / last.total),
      court: number.format(last.byCategory.court),
      prosecutor: number.format(last.byCategory.prosecutor),
      year,
      thisYear: number.format(thisYear),
      perMonth: number.format(Math.round(thisYear / months)),
      yearStartDate: formatListDate(yearStart.listDate),
    },
  };
}

function Tile({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-[rgba(11,17,22,0.1)] bg-[var(--color-paper)] p-4 sm:p-6">
      <p className="m-0 text-[clamp(1.6rem,4vw,2.6rem)] leading-none tracking-[-0.03em] text-[var(--color-ink)] tabular-nums">{value}</p>
      <p className="m-0 mt-3 text-[0.98rem] leading-[1.5] text-[var(--color-muted)]">{label}</p>
    </div>
  );
}

/** One series over time: a 2px line, 8px points with a native tooltip, the deadline marked, the last value labelled. */
function GrowthChart({ points }: { points: StatsPoint[] }) {
  const width = 720;
  const height = 300;
  const pad = { top: 24, right: 72, bottom: 36, left: 56 };
  const time = (iso: string) => new Date(`${iso}T12:00:00Z`).getTime();
  const x0 = time(points[0].listDate);
  const x1 = time(points[points.length - 1].listDate);
  const max = Math.ceil(Math.max(...points.map((point) => point.total)) / 10_000) * 10_000;
  const x = (iso: string) => pad.left + ((time(iso) - x0) / (x1 - x0)) * (width - pad.left - pad.right);
  const y = (value: number) => height - pad.bottom - (value / max) * (height - pad.top - pad.bottom);
  const ticks = Array.from({ length: max / 10_000 + 1 }, (_, index) => index * 10_000);
  const years = Array.from(new Set(points.map((point) => point.listDate.slice(0, 4)))).filter((year) => time(`${year}-01-01`) >= x0);
  const path = points.map((point, index) => `${index ? "L" : "M"}${x(point.listDate).toFixed(1)},${y(point.total).toFixed(1)}`).join(" ");
  const last = points[points.length - 1];

  return (
    <figure className="m-0 mt-6">
      {/* On a phone the chart keeps a readable size and scrolls sideways instead of shrinking its labels. */}
      <div className="overflow-x-auto">
        <svg aria-labelledby="e-delivery-chart-title e-delivery-chart-desc" className="h-auto w-full min-w-[34rem]" role="img" viewBox={`0 0 ${width} ${height}`}>
          <title id="e-delivery-chart-title">{content.chart.title}</title>
          <desc id="e-delivery-chart-desc">{points.map((point) => `${formatListDate(point.listDate)}: ${number.format(point.total)}`).join("; ")}</desc>
          {ticks.map((tick) => (
            <g key={tick}>
              <line stroke="rgba(11,17,22,0.08)" x1={pad.left} x2={width - pad.right} y1={y(tick)} y2={y(tick)} />
              <text className="fill-[var(--color-muted)] text-[12px] tabular-nums" textAnchor="end" x={pad.left - 8} y={y(tick) + 4}>
                {number.format(tick)}
              </text>
            </g>
          ))}
          {years.map((year) => (
            <text className="fill-[var(--color-muted)] text-[12px]" key={year} textAnchor="middle" x={x(`${year}-01-01`)} y={height - pad.bottom + 22}>
              {year}
            </text>
          ))}
          <line stroke="rgba(11,17,22,0.4)" strokeDasharray="4 4" x1={x(PUBLIC_DEADLINE)} x2={x(PUBLIC_DEADLINE)} y1={pad.top - 8} y2={height - pad.bottom} />
          <text className="fill-[var(--color-muted)] text-[12px]" x={x(PUBLIC_DEADLINE) + 6} y={pad.top + 2}>
            {content.chart.deadline}
          </text>
          <path d={path} fill="none" stroke="var(--color-blue)" strokeLinejoin="round" strokeWidth={2} />
          {points.map((point) => (
            <g key={point.listDate}>
              <circle cx={x(point.listDate)} cy={y(point.total)} fill="var(--color-blue)" r={4} stroke="var(--color-paper)" strokeWidth={2} />
              {/* A wider transparent target so the tooltip is easy to hit. */}
              <circle cx={x(point.listDate)} cy={y(point.total)} fill="transparent" r={12}>
                <title>{`${formatListDate(point.listDate)}: ${number.format(point.total)}`}</title>
              </circle>
            </g>
          ))}
          <text className="fill-[var(--color-ink)] text-[13px] font-semibold tabular-nums" x={x(last.listDate) + 10} y={y(last.total) + 4}>
            {number.format(last.total)}
          </text>
        </svg>
      </div>
      <figcaption className={`${toolBodyClass} mt-3 text-[0.95rem]`}>{content.chart.description}</figcaption>
      <details className="mt-4">
        <summary className={summaryClass}>{content.chart.tableToggle}</summary>
        <table className="mt-4 w-full max-w-[28rem] border-collapse text-[0.98rem] text-[var(--color-ink)]">
          <thead>
            <tr className="text-left text-[0.92rem] text-[var(--color-muted)]">
              <th className={thClass} scope="col">
                {content.chart.columns[0]}
              </th>
              <th className={`${thClass} text-right`} scope="col">
                {content.chart.columns[1]}
              </th>
            </tr>
          </thead>
          <tbody>
            {points.map((point) => (
              <tr key={point.listDate}>
                <td className={tdClass}>{formatListDate(point.listDate)}</td>
                <td className={numClass}>{number.format(point.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

/**
 * The "e-Doręczenia w liczbach" section of the Polish tool page: how many public entities are on
 * the gov.pl list, over time, by type and by voivodeship. The long tables sit behind toggles so
 * the section does not push the questions and sources far down the page.
 */
export function EDeliveryStats({ points }: { points: StatsPoint[] }) {
  const { first, last, yearStart, values } = statsFacts(points);
  const voivodeships = Object.entries(last.byVoivodeship).sort(([a, countA], [b, countB]) => (a === NO_VOIVODESHIP ? 1 : b === NO_VOIVODESHIP ? -1 : countB - countA));
  const archived = points.filter((point) => point.source.startsWith("https://web.archive.org/"));

  return (
    <section aria-labelledby={eDeliveryStatsAnchor} className={`${toolShellClass} border-t border-[var(--color-border-light)] py-[clamp(3rem,6vw,4rem)]`}>
      <h2 className={toolSectionTitleClass} id={eDeliveryStatsAnchor}>
        {content.title}
      </h2>
      <p className={`${toolBodyClass} mt-4 max-w-[46rem]`}>{fill(content.intro, { date: values.lastDate })}</p>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Tile label={content.tiles.total} value={values.last} />
        <Tile label={fill(content.tiles.gmina, values)} value={values.gmina} />
        <Tile label={fill(content.tiles.growth, { date: values.firstDate })} value={values.growthPct} />
        <Tile label={fill(content.tiles.thisYear, values)} value={values.thisYear} />
      </div>

      <h3 className={`${subTitleClass} mt-12`}>{content.chart.title}</h3>
      <GrowthChart points={points} />

      <h3 className={`${subTitleClass} mt-12`}>{content.findings.title}</h3>
      <ul className={`${toolBodyClass} m-0 mt-5 grid max-w-[46rem] list-disc gap-3 pl-6`}>
        {content.findings.items.map((item) => (
          <li key={item}>{fill(item, values)}</li>
        ))}
      </ul>

      <details className="mt-10">
        <summary className={summaryClass}>{content.byType.toggle}</summary>
        <h3 className={`${subTitleClass} mt-6`}>{content.byType.title}</h3>
        <p className={`${toolBodyClass} mt-3 max-w-[46rem]`}>{content.byType.intro}</p>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-[0.98rem] text-[var(--color-ink)]">
            <thead>
              <tr className="text-left text-[0.92rem] text-[var(--color-muted)]">
                {content.byType.columns.map((column, index) => (
                  <th className={`${thClass} ${index ? "text-right" : ""}`} key={column} scope="col">
                    {fill(column, values)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {STAT_CATEGORIES.map((category) => (
                <tr key={category.key}>
                  <th className={`${tdClass} text-left font-normal`} scope="row">
                    {category.label}
                  </th>
                  <td className={numClass}>{number.format(first.byCategory[category.key])}</td>
                  <td className={numClass}>{number.format(yearStart.byCategory[category.key])}</td>
                  <td className={`${numClass} font-semibold`}>{number.format(last.byCategory[category.key])}</td>
                  <td className={numClass}>{signed.format(last.byCategory[category.key] - first.byCategory[category.key])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <details className="mt-4">
        <summary className={summaryClass}>{content.byVoivodeship.toggle}</summary>
        <h3 className={`${subTitleClass} mt-6`}>{content.byVoivodeship.title}</h3>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full max-w-[40rem] border-collapse text-[0.98rem] text-[var(--color-ink)]">
            <thead>
              <tr className="text-left text-[0.92rem] text-[var(--color-muted)]">
                {content.byVoivodeship.columns.map((column, index) => (
                  <th className={`${thClass} ${index ? "text-right" : ""}`} key={column} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {voivodeships.map(([name, count]) => (
                <tr key={name || "none"}>
                  <th className={`${tdClass} text-left font-normal`} scope="row">
                    {name ? name.toLocaleLowerCase("pl-PL") : content.byVoivodeship.none}
                  </th>
                  <td className={numClass}>{number.format(count)}</td>
                  <td className={numClass}>{percent.format(count / last.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <details className="mt-4">
        <summary className={summaryClass}>{content.method.title}</summary>
        <div className="mt-5 grid max-w-[46rem] gap-4">
          {content.method.paragraphs.map((paragraph) => (
            <p className={toolBodyClass} key={paragraph}>
              {paragraph}
            </p>
          ))}
          {content.method.sources.map((source) => (
            <p className={toolBodyClass} key={source.href}>
              <a className={linkClass} href={source.href} rel="noopener noreferrer" target="_blank">
                {source.label}
              </a>
            </p>
          ))}
          <p className={toolBodyClass}>{content.method.archiveTitle}</p>
          <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-2 p-0 text-[0.95rem]">
            {archived.map((point) => (
              <li key={point.listDate}>
                <a className={linkClass} href={point.source} rel="noopener noreferrer" target="_blank">
                  {formatListDate(point.listDate, "short")}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </details>

      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
        <a className="action action-ink" download href={eDeliveryStatsCsvPath}>
          {content.reuse.csv}
        </a>
        <p className={`${toolBodyClass} max-w-[40rem] text-[0.95rem]`}>{content.reuse.body}</p>
      </div>
    </section>
  );
}
