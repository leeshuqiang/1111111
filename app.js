const colorData = window.ZHONGGUOSE_DATA;

const elements = {
  name: document.getElementById("colorName"),
  pinyin: document.getElementById("colorPinyin"),
  description: document.getElementById("colorDescription"),
  story: document.getElementById("colorStory"),
  tags: document.getElementById("tagList"),
  hex: document.getElementById("hexValue"),
  r: document.getElementById("rValue"),
  g: document.getElementById("gValue"),
  b: document.getElementById("bValue"),
  c: document.getElementById("cValue"),
  m: document.getElementById("mValue"),
  y: document.getElementById("yValue"),
  k: document.getElementById("kValue"),
  hue: document.getElementById("hueValue"),
  saturation: document.getElementById("saturationValue"),
  lightness: document.getElementById("lightnessValue"),
  family: document.getElementById("familyValue"),
  palette: document.getElementById("paletteGrid"),
  seasonGroups: document.getElementById("seasonGroups"),
  moodGroups: document.getElementById("moodGroups"),
  neighborGrid: document.getElementById("neighborGrid"),
  schemeGrid: document.getElementById("schemeGrid"),
  search: document.getElementById("searchInput"),
  copyButton: document.getElementById("copyHexButton"),
  randomButton: document.getElementById("randomButton"),
};

const bySlug = new Map(colorData.map((color) => [color.slug, color]));
const seasonGroups = [
  { name: "春", description: "轻、嫩、带风与花气的颜色", slugs: ["ehuang", "yahuang", "yingcaose", "liuhuang", "liulv", "taohong", "haitanghong", "hexian"] },
  { name: "夏", description: "浓、亮、带水气与盛放感的颜色", slugs: ["xionghuang", "chenghong", "bishe", "bilv", "qingse", "youlv", "tiankonglan", "huohong"] },
  { name: "秋", description: "成熟、收敛、像果实与旧器", slugs: ["xinghuang", "qiuxiang", "jinse", "qianhong", "zonghong", "zhehong", "meiguihui", "ziyuan"] },
  { name: "冬", description: "冷静、留白、深色更有分量", slugs: ["yuebai", "yinbai", "lanhuise", "mose", "cangqing", "xuanqing", "wuhei", "qihei"] },
];
const moodGroups = [
  { name: "宫廷", description: "金、朱、绸缎与仪式感", slugs: ["chijin", "jinse", "zhuhong", "dahong", "yanzhi", "baolan"] },
  { name: "山水", description: "远山、烟水、绢本设色", slugs: ["qingbi", "bishan", "shiqing", "huaqing", "mose", "yunfeng"] },
  { name: "草木", description: "芽叶、花事、节气与生长", slugs: ["songhua", "liuhuang", "liulv", "caolv", "zhuqing", "hexian"] },
  { name: "器物", description: "瓷、木、金石与旧作表面", slugs: ["douqing", "yase", "xiangyahuang", "zitan", "kafei", "jinse"] },
];
const colorProfiles = {
  xionghuang: {
    neighbors: ["foshouhuang", "jianghuang", "chijin"],
    schemes: [
      { name: "端午门楣", mood: "浓烈节令感", usage: "主视觉 / 标题 / 节庆氛围", slugs: ["xionghuang", "zhuhong", "qihei"] },
      { name: "旧器金光", mood: "古朴而有贵气", usage: "品牌页 / 包装 / 展陈", slugs: ["xionghuang", "jinse", "zitan"] },
    ],
  },
  conghuang: {
    neighbors: ["liuhuang", "conglv", "caolv"],
    schemes: [
      { name: "新蔬晨市", mood: "清新、有穿透力", usage: "食品 / 新消费 / 轻快活动页", slugs: ["conghuang", "xiangyahuang", "zhuqing"] },
      { name: "春芽山路", mood: "鲜嫩又有地气", usage: "海报 / 插画 / 自然主题", slugs: ["conghuang", "liulv", "zongse"] },
    ],
  },
};

function fallbackProfile(color) {
  const colors = colorData.filter((item) => item.slug !== color.slug && item.family === color.family);
  const neighbors = colors.slice(0, 3).map((item) => item.slug);
  const accent = colorData.find((item) => item.family !== color.family && item.slug !== color.slug);
  const dark = colorData.find((item) => ["黑", "灰蓝", "棕", "蓝"].includes(item.family) && item.slug !== color.slug);
  return {
    neighbors,
    schemes: [
      {
        name: "同类渐变",
        mood: "让主色自然铺开",
        usage: "背景 / Banner / 封面",
        slugs: [color.slug, ...(neighbors.slice(0, 2))],
      },
      {
        name: "主色对照",
        mood: "用一亮一稳拉开层次",
        usage: "卡片 / 品牌辅助 / UI 重点",
        slugs: [color.slug, accent?.slug || neighbors[0], dark?.slug || neighbors[1] || color.slug],
      },
    ],
  };
}

function hexToRgb(hex) {
  const cleaned = hex.replace("#", "");
  const bigint = Number.parseInt(cleaned, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
}

function rgbToHsl({ r, g, b }) {
  const nr = r / 255;
  const ng = g / 255;
  const nb = b / 255;
  const max = Math.max(nr, ng, nb);
  const min = Math.min(nr, ng, nb);
  const delta = max - min;
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case nr:
        h = 60 * (((ng - nb) / delta) % 6);
        break;
      case ng:
        h = 60 * ((nb - nr) / delta + 2);
        break;
      default:
        h = 60 * ((nr - ng) / delta + 4);
    }
  }

  return {
    h: Math.round(h < 0 ? h + 360 : h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function rgbToCmyk({ r, g, b }) {
  if (r === 0 && g === 0 && b === 0) {
    return { c: 0, m: 0, y: 0, k: 100 };
  }

  const c = 1 - r / 255;
  const m = 1 - g / 255;
  const y = 1 - b / 255;
  const k = Math.min(c, m, y);

  return {
    c: Math.round(((c - k) / (1 - k)) * 100),
    m: Math.round(((m - k) / (1 - k)) * 100),
    y: Math.round(((y - k) / (1 - k)) * 100),
    k: Math.round(k * 100),
  };
}

function getContrastColor({ r, g, b }) {
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? "#151515" : "#f8f4ec";
}

function setTheme(color) {
  const rgb = hexToRgb(color.hex);
  const hsl = rgbToHsl(rgb);
  const cmyk = rgbToCmyk(rgb);
  const contrast = getContrastColor(rgb);

  document.documentElement.style.setProperty("--page-bg", color.hex);
  document.documentElement.style.setProperty("--text-color", contrast);
  document.documentElement.style.setProperty(
    "--panel-bg",
    contrast === "#151515" ? "rgba(255, 250, 244, 0.68)" : "rgba(13, 10, 8, 0.26)"
  );
  document.documentElement.style.setProperty(
    "--panel-border",
    contrast === "#151515" ? "rgba(21, 21, 21, 0.14)" : "rgba(255, 248, 238, 0.18)"
  );

  elements.name.textContent = color.name;
  elements.pinyin.textContent = color.slug;
  elements.description.textContent = color.description;
  elements.story.textContent = color.story || "";
  elements.hex.textContent = color.hex;
  elements.r.textContent = rgb.r;
  elements.g.textContent = rgb.g;
  elements.b.textContent = rgb.b;
  elements.c.textContent = cmyk.c;
  elements.m.textContent = cmyk.m;
  elements.y.textContent = cmyk.y;
  elements.k.textContent = cmyk.k;
  elements.hue.textContent = `${hsl.h}\u00b0`;
  elements.saturation.textContent = `${hsl.s}%`;
  elements.lightness.textContent = `${hsl.l}%`;
  elements.family.textContent = color.family;
  elements.tags.innerHTML = "";
  (color.tags || []).forEach((tag) => {
    const tagElement = document.createElement("span");
    tagElement.className = "tag";
    tagElement.textContent = tag;
    elements.tags.appendChild(tagElement);
  });

  document.title = `中国色 | ${color.name}`;
  renderInspiration(color);

  for (const swatch of elements.palette.querySelectorAll(".swatch")) {
    swatch.classList.toggle("active", swatch.dataset.slug === color.slug);
  }
}

function renderGroupCards(target, groups) {
  target.innerHTML = "";
  groups.forEach((group) => {
    const card = document.createElement("article");
    card.className = "group-card";
    const chips = group.slugs
      .map((slug) => bySlug.get(slug))
      .filter(Boolean)
      .map((color) => {
        return `
          <button type="button" class="mini-swatch" data-slug="${color.slug}" title="${color.name}">
            <span class="mini-chip" style="--mini-color:${color.hex}"></span>
            <span>${color.name}</span>
          </button>
        `;
      })
      .join("");
    card.innerHTML = `
      <div class="group-card-head">
        <div>
          <h4>${group.name}</h4>
          <p>${group.description}</p>
        </div>
      </div>
      <div class="mini-swatch-row">${chips}</div>
    `;
    target.appendChild(card);
  });

  target.querySelectorAll(".mini-swatch").forEach((button) => {
    button.addEventListener("click", () => {
      window.location.hash = button.dataset.slug;
    });
  });
}

function renderInspiration(color) {
  const profile = colorProfiles[color.slug] || fallbackProfile(color);
  const neighbors = profile.neighbors.map((slug) => bySlug.get(slug)).filter(Boolean);
  const schemes = profile.schemes || [];

  elements.neighborGrid.innerHTML = neighbors
    .map((item) => {
      return `
        <button type="button" class="neighbor-card" data-slug="${item.slug}">
          <span class="neighbor-chip" style="--neighbor-color:${item.hex}"></span>
          <span class="neighbor-name">${item.name}</span>
          <span class="neighbor-meta">${item.hex} · ${item.family}</span>
        </button>
      `;
    })
    .join("");

  elements.schemeGrid.innerHTML = schemes
    .map((scheme) => {
      const strips = scheme.slugs
        .map((slug) => bySlug.get(slug))
        .filter(Boolean)
        .map((item) => `<span class="scheme-strip" style="--scheme-color:${item.hex}" title="${item.name} ${item.hex}"></span>`)
        .join("");
      const names = scheme.slugs
        .map((slug) => bySlug.get(slug))
        .filter(Boolean)
        .map((item) => item.name)
        .join(" / ");
      return `
        <article class="scheme-card">
          <div class="scheme-bars">${strips}</div>
          <h4>${scheme.name}</h4>
          <p>${scheme.mood}</p>
          <div class="scheme-usage">${scheme.usage}</div>
          <div class="scheme-names">${names}</div>
        </article>
      `;
    })
    .join("");

  elements.neighborGrid.querySelectorAll(".neighbor-card").forEach((button) => {
    button.addEventListener("click", () => {
      window.location.hash = button.dataset.slug;
    });
  });
}

function renderPalette(colors) {
  elements.palette.innerHTML = "";

  colors.forEach((color) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "swatch";
    button.dataset.slug = color.slug;
    button.style.setProperty("--swatch-color", color.hex);
    button.innerHTML = `
      <span class="swatch-chip" aria-hidden="true"></span>
      <span class="swatch-name">${color.name}</span>
      <span class="swatch-meta">${color.hex} · ${color.family}</span>
    `;

    button.addEventListener("click", () => {
      window.location.hash = color.slug;
    });

    elements.palette.appendChild(button);
  });
}

function resolveColor() {
  const slug = window.location.hash.replace("#", "").trim().toLowerCase() || "xionghuang";
  return bySlug.get(slug) || bySlug.get("xionghuang");
}

function applyCurrentHash() {
  setTheme(resolveColor());
}

elements.search.addEventListener("input", (event) => {
  const keyword = event.target.value.trim().toLowerCase();
  const filtered = colorData.filter((color) => {
    return (
      color.name.includes(keyword) ||
      color.slug.includes(keyword) ||
      color.family.toLowerCase().includes(keyword)
    );
  });
  renderPalette(filtered.length ? filtered : colorData);
  setTheme(resolveColor());
});

elements.copyButton.addEventListener("click", async () => {
  const active = resolveColor();
  try {
    await navigator.clipboard.writeText(active.hex);
    elements.copyButton.textContent = "已复制";
    window.setTimeout(() => {
      elements.copyButton.textContent = "复制 HEX";
    }, 1200);
  } catch {
    elements.copyButton.textContent = active.hex;
    window.setTimeout(() => {
      elements.copyButton.textContent = "复制 HEX";
    }, 1200);
  }
});

elements.randomButton.addEventListener("click", () => {
  const next = colorData[Math.floor(Math.random() * colorData.length)];
  window.location.hash = next.slug;
});

window.addEventListener("hashchange", applyCurrentHash);

renderPalette(colorData);
renderGroupCards(elements.seasonGroups, seasonGroups);
renderGroupCards(elements.moodGroups, moodGroups);
applyCurrentHash();
