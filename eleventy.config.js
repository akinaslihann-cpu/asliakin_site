// Site ayarları. İçerik için bu dosyaya dokunman gerekmez.
const fs = require("node:fs");
const path = require("node:path");
const sizeOf = require("image-size");
const { eleventyImageTransformPlugin } = require("@11ty/eleventy-img");

module.exports = async function (cfg) {
  const { HtmlBasePlugin } = await import("@11ty/eleventy");
  cfg.addPlugin(HtmlBasePlugin);
  cfg.addPlugin(eleventyImageTransformPlugin, {
    formats: ["webp", "jpeg"],
    widths: [480, 960, 1600],
    sharpJpegOptions: { quality: 84 },
    sharpWebpOptions: { quality: 84 },
    htmlOptions: { imgAttributes: { loading: "lazy", decoding: "async", sizes: "auto, 100vw" } },
  });

  cfg.addPassthroughCopy("src/assets");
  cfg.addPassthroughCopy("src/fonts");
  cfg.addPassthroughCopy("src/video");
  cfg.addPassthroughCopy({ "src/images": "images" });

  // Genişlik / yükseklik oranı: galeriler kendi kendine hizalanır.
  const ratios = {};
  cfg.addFilter("ratio", (src) => {
    if (!src) return 1.5;
    if (!ratios[src]) {
      const file = path.join("src", src);
      if (!fs.existsSync(file)) throw new Error("Görsel bulunamadı: " + file);
      const s = sizeOf(file);
      const turned = s.orientation >= 5;
      ratios[src] = +((turned ? s.height / s.width : s.width / s.height).toFixed(4));
    }
    return ratios[src];
  });

  const years = (p) => (String(p || "").match(/20\d\d/g) || []).map(Number);
  cfg.addFilter("shortPeriod", (p) => {
    const y = years(p);
    return y.length ? [...new Set(y)].join("–") : p || "";
  });

  cfg.addFilter("pad", (n) => String(n).padStart(2, "0"));
  cfg.addFilter("lines", (t) => String(t || "").split("\n"));
  cfg.addFilter("isExternal", (u) => /^(https?:|mailto:)/.test(u || ""));

  // Video bağlantısını gömülebilir adrese çevirir (YouTube, Vimeo, Google Drive).
  cfg.addFilter("embed", (u) => {
    let m;
    if ((m = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/))) {
      const t = u.match(/[?&]t=(\d+)/);
      return `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0${t ? "&start=" + t[1] : ""}`;
    }
    if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return `https://player.vimeo.com/video/${m[1]}?autoplay=1`;
    if ((m = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/))) return `https://drive.google.com/file/d/${m[1]}/preview`;
    return "";
  });

  // Ana projeler (alt sayfalar hariç), sıraya göre.
  cfg.addCollection("work", (api) =>
    api.getFilteredByTag("project").filter((p) => !p.data.parent).sort((a, b) => a.data.order - b.data.order));
  cfg.addFilter("childrenOf", (all, slug) =>
    all.filter((p) => p.data.parent === slug).sort((a, b) => a.data.order - b.data.order));
  cfg.addFilter("bySlug", (all, slug) => all.find((p) => p.fileSlug === slug));
  cfg.addFilter("number", (work, slug) => work.findIndex((p) => p.fileSlug === slug) + 1);

  // Önceki / sonraki proje.
  cfg.addFilter("neighbours", (work, all, slug) => {
    const page = all.find((p) => p.fileSlug === slug);
    const top = page.data.parent || slug;
    const i = work.findIndex((p) => p.fileSlug === top);
    const prevTop = work[(i - 1 + work.length) % work.length];
    const nextTop = work[(i + 1) % work.length];
    if (!page.data.parent) return { prev: prevTop, next: nextTop };
    const kids = all.filter((p) => p.data.parent === top).sort((a, b) => a.data.order - b.data.order);
    const k = kids.indexOf(page);
    return { prev: kids[k - 1] || work[i], next: kids[k + 1] || nextTop };
  });

  // CV: en yeni işten başlar, tarihi olmayanlar ayrı grupta.
  cfg.addFilter("cv", (work) => {
    const dated = work.filter((p) => years(p.data.period).length);
    const key = (p) => { const y = years(p.data.period); return [Math.max(...y), Math.min(...y)]; };
    dated.sort((a, b) => key(b)[0] - key(a)[0] || key(b)[1] - key(a)[1] || a.data.order - b.data.order);
    return { dated, rest: work.filter((p) => !years(p.data.period).length) };
  });

  // Harita: konumlar map.json'da. Orada olmayan yeni proje alta eklenir.
  cfg.addFilter("mapLayout", (work, map) => {
    const W = 132, H = 98, pos = {};
    let extra = 0;
    for (const p of work) {
      const s = p.fileSlug;
      if (map.positions[s]) pos[s] = map.positions[s];
      else { pos[s] = [64 + (extra % 4) * 324, 1080 + Math.floor(extra / 4) * 150]; extra++; }
    }
    const height = extra ? 1130 + Math.ceil(extra / 4) * 150 : 1130;
    const paths = map.chains.map((c) => {
      const pts = c.filter((s) => pos[s] && work.some((p) => p.fileSlug === s)).map((s) => [pos[s][0] + W / 2, pos[s][1] + H / 2]);
      let d = "";
      pts.forEach((p, i) => {
        if (!i) { d = `M${p}`; return; }
        const a = pts[i - 2] || pts[i - 1], b = pts[i - 1], n = pts[i + 1] || p, t = 0.22;
        d += `C${(b[0] + (p[0] - a[0]) * t).toFixed(0)} ${(b[1] + (p[1] - a[1]) * t).toFixed(0)} ${(p[0] - (n[0] - b[0]) * t).toFixed(0)} ${(p[1] - (n[1] - b[1]) * t).toFixed(0)} ${p[0]} ${p[1]}`;
      });
      return d;
    });
    return { pos, height, paths };
  });

  return {
    dir: { input: "src", output: "_site" },
    pathPrefix: process.env.PATH_PREFIX || "/",
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
};
