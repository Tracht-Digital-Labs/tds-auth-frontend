import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(process.cwd(), "src");
const read = (...parts: string[]) => readFileSync(join(SRC, ...parts), "utf8").replace(/\r\n/g, "\n");

describe("holiday seasons (tds-shared seasons)", () => {
  const layout = read("layouts", "Layout.astro");

  it("decides the season in the browser, before the first paint", () => {
    expect(layout).toContain("<script is:inline set:html={seasonBootScript()} />");
    expect(layout.indexOf("seasonBootScript()")).toBeLessThan(layout.indexOf("</head>"));
  });

  it("keeps the whole season in the decorative artwork panel, never over the form", () => {
    const art = layout.slice(layout.indexOf('<div class="auth-art" aria-hidden="true">'));
    const panel = layout.slice(layout.indexOf('<div class="auth-panel'), layout.indexOf('<div class="auth-art"'));
    expect(art).toContain("seasonSceneMarkup({ local: true, sky: true })");
    expect(art).toContain('seasonGreetingMarkup("de", "p")');
    expect(panel).not.toMatch(/seasonSceneMarkup|seasonGreetingMarkup/);
    expect(read("styles", "global", "seasons.css")).toMatch(/\.auth-season\s*\{[^}]*pointer-events:\s*none/);
  });

  it("has the wordmark wish the season beside it, inside the brand header", () => {
    const header = layout.slice(layout.indexOf('<header class="auth-brand">'), layout.indexOf("</header>"));
    expect(header.indexOf('seasonWishMarkup("de")')).toBeGreaterThan(header.indexOf("</strong"));
    expect(header.indexOf('seasonWishMarkup("de")')).toBeLessThan(header.indexOf('<div class="auth-brand__toolbar">'));
  });

  it("listens for no magic word on a page with a password field", () => {
    expect(layout).not.toContain("mountSeasonEggs");
  });

  it("answers a button press with the season, which reads no keys", () => {
    expect(layout).toMatch(/<script>\s*import \{ mountSeasonPress \} from "@tracht-digital-labs\/tds-shared\/seasons";\s*mountSeasonPress\(\);/);
  });

  it("takes the decoration from tds-shared, never a local copy", () => {
    expect(read("styles", "global.css")).toContain('@import "@tracht-digital-labs/tds-shared/styles/seasons.css";');
    expect(read("styles", "global", "seasons.css")).not.toMatch(/@keyframes|animation:/);
  });
});
