/**
 * Renders IELTS Academic Writing Task 1 chart data as a standalone SVG
 * string — no image-generation model, no native canvas dependency (fragile
 * on serverless). A hand-drawn chart is also more reliable than an
 * AI-generated image for this: image models routinely garble axis numbers
 * and labels, which is fatal for a task that's specifically about reading
 * exact data. Pure SVG primitives only (no foreignObject) since this gets
 * embedded via a plain <img> tag, which browsers render sandboxed.
 */

export type ChartInput = {
  chartType: "bar" | "line" | "pie" | "table";
  title: string;
  unit?: string;
  categories: string[];
  series: { name: string; values: number[] }[];
};

const PALETTE = ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4"];
const WIDTH = 680;
const HEIGHT = 440;

function escapeXml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function svgHeader(title: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" font-family="Arial, sans-serif">
<rect width="${WIDTH}" height="${HEIGHT}" fill="#ffffff" />
<text x="${WIDTH / 2}" y="32" text-anchor="middle" font-size="17" font-weight="700" fill="#1a1a1a">${escapeXml(title)}</text>`;
}

function legend(series: { name: string }[], x: number, y: number) {
  return series
    .map(
      (s, i) =>
        `<rect x="${x}" y="${y + i * 20}" width="12" height="12" fill="${PALETTE[i % PALETTE.length]}" rx="2" />
<text x="${x + 18}" y="${y + i * 20 + 10}" font-size="12" fill="#333333">${escapeXml(s.name)}</text>`,
    )
    .join("\n");
}

function renderBarOrLine(input: ChartInput, kind: "bar" | "line") {
  const { categories, series, unit } = input;
  const chartX = 60;
  const chartY = 60;
  const chartW = 460;
  const chartH = 300;
  const maxValue = Math.max(1, ...series.flatMap((s) => s.values));
  const niceMax = Math.ceil(maxValue / 10) * 10 || maxValue;
  const gridLines = 5;

  const axisAndGrid: string[] = [];
  for (let i = 0; i <= gridLines; i++) {
    const y = chartY + chartH - (chartH / gridLines) * i;
    const value = Math.round((niceMax / gridLines) * i);
    axisAndGrid.push(
      `<line x1="${chartX}" y1="${y}" x2="${chartX + chartW}" y2="${y}" stroke="#e5e5e5" stroke-width="1" />`,
      `<text x="${chartX - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#666666">${value}</text>`,
    );
  }
  axisAndGrid.push(
    `<line x1="${chartX}" y1="${chartY}" x2="${chartX}" y2="${chartY + chartH}" stroke="#999999" stroke-width="1" />`,
    `<line x1="${chartX}" y1="${chartY + chartH}" x2="${chartX + chartW}" y2="${chartY + chartH}" stroke="#999999" stroke-width="1" />`,
  );

  const categoryLabels = categories
    .map((c, i) => {
      const x = chartX + (chartW / categories.length) * (i + 0.5);
      return `<text x="${x}" y="${chartY + chartH + 18}" text-anchor="middle" font-size="11" fill="#333333">${escapeXml(c)}</text>`;
    })
    .join("\n");

  let marks: string;
  if (kind === "bar") {
    const groupW = chartW / categories.length;
    const barW = Math.min(28, (groupW * 0.7) / series.length);
    marks = categories
      .map((_, ci) =>
        series
          .map((s, si) => {
            const val = s.values[ci] ?? 0;
            const barH = (val / niceMax) * chartH;
            const x =
              chartX + groupW * ci + groupW / 2 - (series.length * barW) / 2 + si * barW;
            const y = chartY + chartH - barH;
            return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" fill="${PALETTE[si % PALETTE.length]}" />`;
          })
          .join("\n"),
      )
      .join("\n");
  } else {
    marks = series
      .map((s, si) => {
        const points = s.values
          .map((val, ci) => {
            const x = chartX + (chartW / categories.length) * (ci + 0.5);
            const y = chartY + chartH - (val / niceMax) * chartH;
            return `${x.toFixed(1)},${y.toFixed(1)}`;
          })
          .join(" ");
        const dots = s.values
          .map((val, ci) => {
            const x = chartX + (chartW / categories.length) * (ci + 0.5);
            const y = chartY + chartH - (val / niceMax) * chartH;
            return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="${PALETTE[si % PALETTE.length]}" />`;
          })
          .join("\n");
        return `<polyline points="${points}" fill="none" stroke="${PALETTE[si % PALETTE.length]}" stroke-width="2.5" />\n${dots}`;
      })
      .join("\n");
  }

  const unitLabel = unit
    ? `<text x="${chartX}" y="${chartY - 10}" font-size="11" fill="#666666">Unit: ${escapeXml(unit)}</text>`
    : "";

  return `${axisAndGrid.join("\n")}
${unitLabel}
${marks}
${categoryLabels}
${legend(series, chartX + chartW + 20, chartY + 10)}`;
}

function renderPie(input: ChartInput) {
  const { categories, series } = input;
  const values = series[0]?.values ?? [];
  const total = values.reduce((a, b) => a + b, 0) || 1;
  const cx = 230;
  const cy = 220;
  const r = 130;

  let angle = -Math.PI / 2;
  const slices = values.map((val, i) => {
    const slice = (val / total) * Math.PI * 2;
    const x1 = cx + r * Math.cos(angle);
    const y1 = cy + r * Math.sin(angle);
    angle += slice;
    const x2 = cx + r * Math.cos(angle);
    const y2 = cy + r * Math.sin(angle);
    const largeArc = slice > Math.PI ? 1 : 0;
    return `<path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${PALETTE[i % PALETTE.length]}" stroke="#ffffff" stroke-width="1.5" />`;
  });

  const legendEntries = categories
    .map((c, i) => {
      const pct = ((values[i] ?? 0) / total) * 100;
      return { name: `${c} (${pct.toFixed(0)}%)` };
    })
    .slice(0, 8);

  return `${slices.join("\n")}
${legend(legendEntries, 400, 90)}`;
}

function renderTable(input: ChartInput) {
  const { categories, series } = input;
  const startX = 60;
  const startY = 70;
  const colW = Math.min(120, 540 / (series.length + 1));
  const rowH = 30;

  const rows: string[] = [];
  // Header row
  rows.push(
    `<rect x="${startX}" y="${startY}" width="${colW}" height="${rowH}" fill="#f2f2f2" stroke="#cccccc" />`,
    `<text x="${startX + colW / 2}" y="${startY + rowH / 2 + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#333333"></text>`,
  );
  series.forEach((s, si) => {
    const x = startX + colW * (si + 1);
    rows.push(
      `<rect x="${x}" y="${startY}" width="${colW}" height="${rowH}" fill="#f2f2f2" stroke="#cccccc" />`,
      `<text x="${x + colW / 2}" y="${startY + rowH / 2 + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#333333">${escapeXml(s.name)}</text>`,
    );
  });

  categories.forEach((cat, ci) => {
    const y = startY + rowH * (ci + 1);
    rows.push(
      `<rect x="${startX}" y="${y}" width="${colW}" height="${rowH}" fill="#ffffff" stroke="#cccccc" />`,
      `<text x="${startX + colW / 2}" y="${y + rowH / 2 + 4}" text-anchor="middle" font-size="11" fill="#333333">${escapeXml(cat)}</text>`,
    );
    series.forEach((s, si) => {
      const x = startX + colW * (si + 1);
      rows.push(
        `<rect x="${x}" y="${y}" width="${colW}" height="${rowH}" fill="#ffffff" stroke="#cccccc" />`,
        `<text x="${x + colW / 2}" y="${y + rowH / 2 + 4}" text-anchor="middle" font-size="11" fill="#333333">${s.values[ci] ?? ""}</text>`,
      );
    });
  });

  return rows.join("\n");
}

export function renderChartSvg(input: ChartInput): string {
  const body =
    input.chartType === "bar"
      ? renderBarOrLine(input, "bar")
      : input.chartType === "line"
        ? renderBarOrLine(input, "line")
        : input.chartType === "pie"
          ? renderPie(input)
          : renderTable(input);

  return `${svgHeader(input.title)}\n${body}\n</svg>`;
}
