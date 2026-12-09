/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/** Coloca o CSS (≈5 KB gzip) direto no HTML para não bloquear a primeira pintura no 4G. */
function cssInline(): Plugin {
  return {
    name: "css-inline",
    apply: "build",
    enforce: "post",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        return html.replace(/<link rel="stylesheet"[^>]*href="\/([^"]+\.css)"[^>]*>/g, (tag, arquivo: string) => {
          const asset = ctx.bundle![arquivo];
          if (!asset || asset.type !== "asset") return tag;
          delete ctx.bundle![arquivo];
          return `<style>${String(asset.source)}</style>`;
        });
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), cssInline()],
  build: { target: "es2020" },
  test: { environment: "node", include: ["tests/**/*.test.ts"] },
});
