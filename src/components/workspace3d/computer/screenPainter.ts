import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from "three";

/** Same look as the 2D screen (workspace.css `.crt`), drawn into a canvas. */
const SIZE = { w: 512, h: 384 };
const PHOSPHOR = "#b4f2bd";
const TITLE = "#e2ffe6";
const BOOT_MS = 700;
const FLICKER_MS = 280;

type Anim = { kind: "boot" | "flicker"; start: number } | null;

/**
 * The CRT image. A 2D canvas turned into a texture: the text comes from the
 * same screenContent and typing logic as the 2D version, this class only paints.
 * It never schedules anything itself; the 3D scene calls `paint` from its own
 * render loop, and only when something changed.
 */
export class ScreenPainter {
  readonly texture: CanvasTexture;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private lines: string[] = [];
  /** The complete text of the section: the size is fitted to it, so it never changes while typing. */
  private fitLines: string[] = [];
  private cursorOn = true;
  private anim: Anim = null;
  private dirty = true;
  readonly fontFamily: string;

  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = SIZE.w;
    this.canvas.height = SIZE.h;
    this.ctx = this.canvas.getContext("2d");
    this.fontFamily =
      getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() ||
      "ui-monospace, Menlo, monospace";

    this.texture = new CanvasTexture(this.canvas);
    this.texture.colorSpace = SRGBColorSpace;
    this.texture.anisotropy = 4;
    this.texture.minFilter = LinearMipmapLinearFilter;
    this.texture.magFilter = LinearFilter;
  }

  /** Current text, for tests (`?perf` hook). */
  getLines() {
    return this.lines;
  }

  get needsFrame() {
    return this.dirty || this.anim !== null;
  }

  setLines(lines: string[], fit: string[]) {
    this.lines = lines;
    this.fitLines = fit;
    this.dirty = true;
  }

  setCursor(on: boolean) {
    if (on !== this.cursorOn) {
      this.cursorOn = on;
      this.dirty = true;
    }
  }

  /** Called once the web font is ready, so glyph metrics are the final ones. */
  markDirty() {
    this.dirty = true;
  }

  trigger(kind: "boot" | "flicker", now: number) {
    this.anim = { kind, start: now };
    this.dirty = true;
  }

  /** Paints if needed. Returns true while an animation still wants more frames. */
  paint(now: number): boolean {
    if (!this.ctx || !this.needsFrame) return false;
    const { ctx } = this;
    const { w, h } = SIZE;

    let scaleY = 1;
    let brightness = 0; // 0..1 white overlay; negative values darken
    if (this.anim) {
      const age = now - this.anim.start;
      if (this.anim.kind === "boot") {
        const t = Math.min(1, age / BOOT_MS);
        // 0 -> 0.02 scale, 0.6 -> full, brightness 3 -> 1.8 -> 1 (as the CSS keyframes)
        scaleY = t < 0.6 ? 0.02 + (0.98 * t) / 0.6 : 1;
        brightness = t < 0.6 ? 0.5 - 0.1 * (t / 0.6) : 0.4 * (1 - (t - 0.6) / 0.4);
        if (t >= 1) this.anim = null;
      } else {
        const t = Math.min(1, age / FLICKER_MS);
        // brightness 1 -> 1.6 (30%) -> 0.8 (55%) -> 1
        if (t < 0.3) brightness = 0.25 * (t / 0.3);
        else if (t < 0.55) brightness = 0.25 - 0.45 * ((t - 0.3) / 0.25);
        else brightness = -0.2 * (1 - (t - 0.55) / 0.45);
        if (t >= 1) this.anim = null;
      }
    }

    ctx.save();
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#050907";
    ctx.fillRect(0, 0, w, h);

    // Vertical squash around the centre while the tube warms up.
    ctx.translate(0, h / 2);
    ctx.scale(1, scaleY);
    ctx.translate(0, -h / 2);

    const bg = ctx.createRadialGradient(w * 0.5, h * 0.4, 0, w * 0.5, h * 0.4, w * 0.75);
    bg.addColorStop(0, "#12201a");
    bg.addColorStop(0.7, "#0a120e");
    bg.addColorStop(1, "#050907");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    this.drawText(ctx);

    // Scanlines: 1px dark line every 3px, as in the CSS.
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    for (let y = 2; y < h; y += 3) ctx.fillRect(0, y, w, 1);

    // Tube edge darkening (inset shadow) and a faint diagonal sheen.
    const vignette = ctx.createRadialGradient(w / 2, h / 2, h * 0.38, w / 2, h / 2, w * 0.72);
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(0,0,0,0.6)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);
    const sheen = ctx.createLinearGradient(0, 0, w * 0.6, h * 0.9);
    sheen.addColorStop(0, "rgba(255,255,255,0.07)");
    sheen.addColorStop(0.38, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    if (brightness > 0) {
      ctx.fillStyle = `rgba(180,242,189,${Math.min(0.9, brightness)})`;
      ctx.globalCompositeOperation = "lighter";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
    } else if (brightness < 0) {
      ctx.fillStyle = `rgba(0,0,0,${Math.min(0.9, -brightness)})`;
      ctx.fillRect(0, 0, w, h);
    }

    this.texture.needsUpdate = true;
    this.dirty = false;
    return this.anim !== null;
  }

  private drawText(ctx: CanvasRenderingContext2D) {
    const { w, h } = SIZE;
    const pad = w * 0.066;

    // Largest size at which every line fits: long sections shrink a little, never overflow.
    let fontPx = w * 0.056;
    let advance = 0;
    let maxChars = 0;
    for (const scale of [0.056, 0.05, 0.045, 0.041, 0.037]) {
      fontPx = Math.max(9, w * scale);
      ctx.font = `500 ${fontPx}px ${this.fontFamily}`;
      advance = ctx.measureText("M").width + fontPx * 0.04;
      maxChars = Math.max(8, Math.floor((w - pad * 2) / advance));
      const rows = this.fitLines.reduce((sum, line) => sum + wrap(line, maxChars).length, 0);
      const needed = pad + fontPx * 1.1 + (rows - 1) * fontPx * 1.5 + fontPx * 0.5 + fontPx * 0.4;
      if (needed <= h - pad * 0.6) break;
    }
    const lineH = fontPx * 1.5;
    ctx.textBaseline = "alphabetic";

    let y = pad + fontPx * 1.1;
    let lastX = pad;
    let lastY = y;
    this.lines.forEach((line, index) => {
      const rows = wrap(line, maxChars);
      const isTitle = index === 0;
      ctx.fillStyle = isTitle ? TITLE : PHOSPHOR;
      ctx.globalAlpha = isTitle ? 1 : 0.88;
      ctx.shadowColor = "rgba(150,240,170,0.55)";
      ctx.shadowBlur = fontPx * 0.45;
      rows.forEach((row) => {
        for (let i = 0; i < row.length; i += 1) ctx.fillText(row[i], pad + i * advance, y);
        lastX = pad + row.length * advance;
        lastY = y;
        y += lineH;
      });
      if (isTitle) y += fontPx * 0.5;
    });
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;

    if (this.cursorOn) {
      ctx.fillStyle = PHOSPHOR;
      ctx.fillRect(lastX + fontPx * 0.2, lastY - fontPx * 0.8, fontPx * 0.55, fontPx);
    }
  }

  dispose() {
    this.texture.dispose();
  }
}

/** Greedy word wrap, falling back to a hard break for words longer than a row. */
function wrap(text: string, max: number): string[] {
  if (text.length <= max) return [text];
  const rows: string[] = [];
  let row = "";
  for (const word of text.split(/(?<= )/)) {
    if (row.length + word.length <= max) {
      row += word;
      continue;
    }
    if (row) rows.push(row.trimEnd());
    row = "";
    let rest = word;
    while (rest.length > max) {
      rows.push(rest.slice(0, max));
      rest = rest.slice(max);
    }
    row = rest;
  }
  if (row) rows.push(row.trimEnd());
  return rows;
}
