import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { bundle } from "lightningcss";
import { minifySync } from "rolldown/utils";
import type { SiteConfig } from "vitepress";

export async function inlineLanding({ outDir }: SiteConfig) {
    const cssPath = resolve(outDir, "assets/landing.css");
    const jsPath = resolve(outDir, "assets/landing.js");
    const css = new TextDecoder().decode(bundle({ filename: cssPath, minify: true }).code);
    const { code: js, errors } = minifySync(jsPath, await readFile(jsPath, "utf8"), { module: true });
    if (errors.length) throw new Error(errors[0].codeframe ?? errors[0].message);
    for (const page of ["index.html", "ja/index.html", "zh/index.html"]) {
        const path = resolve(outDir, page);
        const html = (await readFile(path, "utf8"))
            .replace(/<link rel="stylesheet" href="\/?assets\/landing\.css">/, () => `<style>${css}</style>`)
            .replace(/<script type="module" src="\/?assets\/landing\.js"><\/script>/, () => `<script type="module">${js}</script>`);
        await writeFile(path, html);
    }
}
