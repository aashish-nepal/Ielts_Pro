import { describe, expect, it } from "vitest";
import { renderChartSvg } from "@/lib/chart-svg";

const baseInput = {
  title: "Coffee & Tea Consumption",
  unit: "%",
  categories: ["2010", "2015", "2020"],
  series: [
    { name: "Coffee", values: [20, 35, 50] },
    { name: "Tea", values: [45, 40, 30] },
  ],
};

describe("renderChartSvg", () => {
  it("renders a well-formed bar chart", () => {
    const svg = renderChartSvg({ ...baseInput, chartType: "bar" });
    expect(svg).toContain("<svg");
    expect(svg).toContain("</svg>");
    expect(svg).toContain("<rect");
  });

  it("renders a well-formed line chart", () => {
    const svg = renderChartSvg({ ...baseInput, chartType: "line" });
    expect(svg).toContain("<polyline");
  });

  it("renders a well-formed pie chart", () => {
    const svg = renderChartSvg({ ...baseInput, chartType: "pie" });
    expect(svg).toContain("<path");
  });

  it("renders a well-formed table", () => {
    const svg = renderChartSvg({ ...baseInput, chartType: "table" });
    expect(svg).toContain("<text");
  });

  it("escapes special characters in labels so the SVG stays valid XML", () => {
    const svg = renderChartSvg({
      ...baseInput,
      chartType: "bar",
      title: "A & B <test> \"quoted\"",
    });
    expect(svg).not.toContain("A & B <test>");
    expect(svg).toContain("A &amp; B &lt;test&gt;");
  });
});
