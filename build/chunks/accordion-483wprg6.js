import {
  cn
} from "./accordion-81fr4sax.js";

// src/registry/thornberry/components/product-mark.tsx
import { useState } from "react";

// src/registry/thornberry/lib/product-marks.ts
var PRODUCT_MARKS = {
  arbor: {
    name: "Arbor",
    mark: "https://catalog-assets.fractalusercontent.com/logos/arbor/83107c20adc4/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/arbor/83107c20adc4/mark-mono.svg"
  },
  aspen: {
    name: "Aspen",
    mark: "https://catalog-assets.fractalusercontent.com/logos/aspen/848863b2e1fb/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/aspen/848863b2e1fb/mark-mono.svg"
  },
  backfeed: {
    name: "Backfeed",
    mark: "https://catalog-assets.fractalusercontent.com/logos/backfeed/3748490338c6/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/backfeed/3748490338c6/mark-mono.svg"
  },
  beacon: {
    name: "Beacon",
    mark: "https://catalog-assets.fractalusercontent.com/logos/beacon/063984e95b4c/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/beacon/063984e95b4c/mark-mono.svg"
  },
  blink: {
    name: "Blink",
    mark: "https://catalog-assets.fractalusercontent.com/logos/blink/fc3dff483c03/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/blink/fc3dff483c03/mark-mono.svg"
  },
  charm: {
    name: "Charm",
    mark: "https://catalog-assets.fractalusercontent.com/logos/charm/670244201792/mark-128.png",
    mono: "https://catalog-assets.fractalusercontent.com/logos/charm/670244201792/mark-mono.svg"
  },
  crystal: {
    name: "Crystal",
    mark: "https://catalog-assets.fractalusercontent.com/logos/crystal/9ee805b115e6/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/crystal/9ee805b115e6/mark-mono.svg"
  },
  eden: {
    name: "Eden",
    mark: "https://catalog-assets.fractalusercontent.com/logos/eden/9ec41083b21f/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/eden/9ec41083b21f/mark-mono.svg"
  },
  facet: {
    name: "Facet",
    mark: "https://catalog-assets.fractalusercontent.com/logos/facet/908fd84989bd/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/facet/908fd84989bd/mark-mono.svg"
  },
  fractal: {
    name: "Fractal",
    mark: "https://catalog-assets.fractalusercontent.com/logos/fractal/6a67013d7d2a/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/fractal/6a67013d7d2a/mark-mono.svg"
  },
  garden: {
    name: "Garden",
    mark: "https://catalog-assets.fractalusercontent.com/logos/garden/e6e6ff3f8570/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/garden/e6e6ff3f8570/mark-mono.svg"
  },
  halo: {
    name: "Halo",
    mark: "https://catalog-assets.fractalusercontent.com/logos/halo/1e8275e461d1/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/halo/1e8275e461d1/mark-mono.svg"
  },
  harmony: {
    name: "Harmony",
    mark: "https://catalog-assets.fractalusercontent.com/logos/harmony/77d3ad5213cb/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/harmony/77d3ad5213cb/mark-mono.svg"
  },
  "hear-less": {
    name: "Hear Less"
  },
  heartbeat: {
    name: "Heartbeat",
    mark: "https://catalog-assets.fractalusercontent.com/logos/heartbeat/b1131fc6f0c1/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/heartbeat/b1131fc6f0c1/mark-mono.svg"
  },
  herald: {
    name: "Herald",
    mark: "https://catalog-assets.fractalusercontent.com/logos/herald/32e20196b4da/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/herald/32e20196b4da/mark-mono.svg"
  },
  keystone: {
    name: "Keystone",
    mark: "https://catalog-assets.fractalusercontent.com/logos/keystone/5f53db63cf95/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/keystone/5f53db63cf95/mark-mono.svg"
  },
  kiln: {
    name: "Kiln",
    mark: "https://catalog-assets.fractalusercontent.com/logos/kiln/bb7e1708be96/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/kiln/bb7e1708be96/mark-mono.svg"
  },
  lattice: {
    name: "Lattice",
    mark: "https://catalog-assets.fractalusercontent.com/logos/lattice/0fe895870fa8/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/lattice/0fe895870fa8/mark-mono.svg"
  },
  "life-json": {
    name: "life.json",
    mark: "https://catalog-assets.fractalusercontent.com/logos/life-json/d799233cdad4/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/life-json/d799233cdad4/mark-mono.svg"
  },
  manifold: {
    name: "Manifold",
    mark: "https://catalog-assets.fractalusercontent.com/logos/manifold/590528871179/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/manifold/590528871179/mark-mono.svg"
  },
  mantle: {
    name: "Mantle",
    mark: "https://catalog-assets.fractalusercontent.com/logos/mantle/4f86d37178b0/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/mantle/4f86d37178b0/mark-mono.svg"
  },
  mimic: {
    name: "Mimic"
  },
  nectar: {
    name: "Nectar",
    mark: "https://catalog-assets.fractalusercontent.com/logos/nectar/1227a8470409/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/nectar/1227a8470409/mark-mono.svg"
  },
  odk: {
    name: "ODK",
    mark: "https://catalog-assets.fractalusercontent.com/logos/odk/13ffd31ac810/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/odk/13ffd31ac810/mark-mono.svg"
  },
  "omni-cli": {
    name: "Omni CLI",
    mark: "https://catalog-assets.fractalusercontent.com/logos/omni-cli/292111ecc764/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/omni-cli/292111ecc764/mark-mono.svg"
  },
  "omni-terminal": {
    name: "Omni Terminal",
    mark: "https://catalog-assets.fractalusercontent.com/logos/omni-terminal/201a22b439d7/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/omni-terminal/201a22b439d7/mark-mono.svg"
  },
  orin: {
    name: "Orin",
    mark: "https://catalog-assets.fractalusercontent.com/logos/orin/50bf43759078/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/orin/50bf43759078/mark-mono.svg"
  },
  "persona-json": {
    name: "persona.json",
    mark: "https://catalog-assets.fractalusercontent.com/logos/persona-json/6426053144f0/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/persona-json/6426053144f0/mark-mono.svg"
  },
  prism: {
    name: "Prism",
    mark: "https://catalog-assets.fractalusercontent.com/logos/prism/76223751c94d/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/prism/76223751c94d/mark-mono.svg"
  },
  quilt: {
    name: "Quilt"
  },
  rdk: {
    name: "RDK",
    mark: "https://catalog-assets.fractalusercontent.com/logos/rdk/260c530bdad3/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/rdk/260c530bdad3/mark-mono.svg"
  },
  run: {
    name: "Run",
    mark: "https://catalog-assets.fractalusercontent.com/logos/run/8e289afcd6e2/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/run/8e289afcd6e2/mark-mono.svg"
  },
  runa: {
    name: "Runa",
    mark: "https://catalog-assets.fractalusercontent.com/logos/runa/a0e37b8ff14d/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/runa/a0e37b8ff14d/mark-mono.svg"
  },
  "say-less": {
    name: "Say Less"
  },
  "see-less": {
    name: "See Less"
  },
  sift: {
    name: "Sift",
    mark: "https://catalog-assets.fractalusercontent.com/logos/sift/65785c01955a/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/sift/65785c01955a/mark-mono.svg"
  },
  sigil: {
    name: "Sigil",
    mark: "https://catalog-assets.fractalusercontent.com/logos/sigil/b7c0c638830e/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/sigil/b7c0c638830e/mark-mono.svg"
  },
  synapse: {
    name: "Synapse",
    mark: "https://catalog-assets.fractalusercontent.com/logos/synapse/f1eef3e372af/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/synapse/f1eef3e372af/mark-mono.svg"
  },
  taproot: {
    name: "Taproot",
    mark: "https://catalog-assets.fractalusercontent.com/logos/taproot/340932e84464/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/taproot/340932e84464/mark-mono.svg"
  },
  thornberry: {
    name: "Thornberry",
    mark: "https://catalog-assets.fractalusercontent.com/logos/thornberry/b1c34015276e/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/thornberry/b1c34015276e/mark-mono.svg"
  },
  thrivestream: {
    name: "Thrivestream",
    mark: "https://catalog-assets.fractalusercontent.com/logos/thrivestream/ba9755713dc9/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/thrivestream/ba9755713dc9/mark-mono.svg"
  },
  vortex: {
    name: "Vortex",
    mark: "https://catalog-assets.fractalusercontent.com/logos/vortex/289ed2e40735/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/vortex/289ed2e40735/mark-mono.svg"
  },
  zenpetal: {
    name: "Zenpetal",
    mark: "https://catalog-assets.fractalusercontent.com/logos/zenpetal/1121508252ba/mark.svg",
    mono: "https://catalog-assets.fractalusercontent.com/logos/zenpetal/1121508252ba/mark-mono.svg"
  }
};

// src/registry/thornberry/components/product-mark.tsx
import { jsx } from "react/jsx-runtime";
var isProductId2 = (value) => typeof value === "string" && Object.hasOwn(PRODUCT_MARKS, value);
var productName2 = (id) => isProductId2(id) ? PRODUCT_MARKS[id].name : undefined;
var SIZES = {
  xs: "size-3",
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5"
};
var PIXELS = { xs: 12, sm: 14, md: 16, lg: 20 };
var ProductMark2 = ({
  product,
  size = "sm",
  variant = "color",
  label,
  className,
  style,
  ...rest
}) => {
  const [failedSrc, setFailedSrc] = useState(null);
  if (!isProductId2(product))
    return null;
  const entry = PRODUCT_MARKS[product];
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  if (variant === "mono" && entry.mono) {
    const mask = `url("${entry.mono}")`;
    return /* @__PURE__ */ jsx("span", {
      "data-slot": "product-mark",
      "data-product": product,
      ...a11y,
      className: cn("inline-block shrink-0 bg-current mask-contain mask-center mask-no-repeat", SIZES[size], className),
      style: { maskImage: mask, WebkitMaskImage: mask, ...style },
      ...rest
    });
  }
  const src = entry.mark;
  if (!src || src === failedSrc)
    return null;
  return /* @__PURE__ */ jsx("span", {
    "data-slot": "product-mark",
    "data-product": product,
    ...a11y,
    className: cn("inline-flex shrink-0", SIZES[size], className),
    style,
    ...rest,
    children: /* @__PURE__ */ jsx("img", {
      src,
      alt: "",
      width: PIXELS[size],
      height: PIXELS[size],
      loading: "lazy",
      decoding: "async",
      draggable: false,
      onError: () => setFailedSrc(src),
      className: "size-full object-contain"
    })
  });
};
export { isProductId2, productName2, ProductMark2 };
