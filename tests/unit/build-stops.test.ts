import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

// The real thing, not only the schema: run Astro's content sync on broken content and expect
// it to stop with the editor-facing message.
const syncWith = (fixture: string) =>
  spawnSync("npx", ["astro", "sync"], {
    env: { ...process.env, CONTENT_ROOT: `tests/fixtures/${fixture}`, FORCE_COLOR: "0" },
    encoding: "utf-8",
  });

describe("content that must stop the build", () => {
  it("stops on a figure without alt text", () => {
    const run = syncWith("missing-alt");
    expect(run.status).not.toBe(0);
    expect(`${run.stdout}${run.stderr}`).toMatch(/Every figure needs alt text/);
  });

  it("stops on a PDF without its file size", () => {
    const run = syncWith("missing-pdf-size");
    expect(run.status).not.toBe(0);
    expect(`${run.stdout}${run.stderr}`).toMatch(/PDF needs its file size/);
  });
});
