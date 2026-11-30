import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import { renderChart } from "../../lib/charts.ts";

// Each figure as a standalone SVG file: the "Open full screen" target without JavaScript,
// the preview image for "Figure 1.2" links and the SVG download.
export const getStaticPaths = (async () => {
  const figures = await getCollection("figures");
  return figures.map((figure) => ({ params: { id: figure.id }, props: { figure } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const { figure } = props as { figure: { data: { chart: Parameters<typeof renderChart>[0]; title: string; number: string; credit: string } } };
  const svg = renderChart(figure.data.chart, "file", `Figure ${figure.data.number}. ${figure.data.title}`, figure.data.credit);
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml; charset=utf-8" } });
};
