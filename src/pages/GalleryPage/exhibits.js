import { ALL_WORK } from "../../components/intro/projects";
import photo1 from "../../assets/photo1.png";
import photo2 from "../../assets/photo2.png";
import photo3 from "../../assets/photo3.png";
import photo4 from "../../assets/photo4.png";
import robotRender from "../../assets/models/robot.jpg";
import weaponsRender from "../../assets/models/weapons.jpg";
import houseRender from "../../assets/models/house.jpg";

const BY_SLUG = Object.fromEntries(ALL_WORK.map((w) => [w.slug, w]));

let count = 0;
function work(slug, kind, extra = {}) {
  const w = BY_SLUG[slug];
  count += 1;
  return {
    id: `w-${slug}`,
    n: count,
    slug,
    title: w.title,
    meta: w.group ? `${w.category} · ${w.group}` : [].concat(w.category).join(" · "),
    kind,
    src: w.image,
    full: w.full,
    srcs: w.gallery,
    ...extra,
  };
}
function model(key, title, size, extra = {}) {
  count += 1;
  return { id: `m-${key}`, n: count, slug: null, title, meta: "3D Modelling · Blender", kind: "model", file: `/models/${key}.glb`, size, ...extra };
}
function photo(i, src, note) {
  count += 1;
  return { id: `p-${i}`, n: count, slug: null, title: `Photograph ${String(i).padStart(2, "0")}`, meta: note, kind: "photo", src };
}

export const ZONES = [
  {
    key: "web",
    name: "Websites",
    title: "The Studio",
    holds: 4,
    items: [
      work("1", "monitor"),
      work("2", "laptop"),
      work("16", "laptop"),
      work("11", "monitor"),
      work("3", "monitor"),
      work("5", "monitor"),
      work("7", "monitor"),
      work("8", "laptop"),
    ],
  },
  {
    key: "tv",
    name: "Smart TV",
    title: "The Living Room",
    holds: 2,
    items: [work("smart-tv", "tv")],
  },
  {
    key: "apps",
    name: "Mobile Apps",
    title: "Zero Gravity",
    holds: 3,
    items: [
      work("bakery-app", "phone", { src: BY_SLUG["bakery-app"].gallery[0] }),
      work("university-app", "phone", { src: BY_SLUG["university-app"].gallery[0] }),
      work("erq-sous-game", "phone", { src: BY_SLUG["erq-sous-game"].gallery[0] }),
    ],
  },
  {
    key: "watch",
    name: "Smart Watch",
    title: "The Showcase",
    holds: 2,
    items: [work("smart-watch", "watch")],
  },
  {
    key: "brand",
    name: "Branding",
    title: "The Showroom",
    holds: 2,
    items: [
      work("dahab-poster-2", "print", { src: BY_SLUG["dahab-poster-2"].full }),
      work("dahab-mug", "print"),
      work("floral-cards-green", "print"),
      work("floral-cards-pink", "print"),
    ],
  },
  {
    key: "photo",
    name: "Photography",
    title: "The Gallery",
    holds: 2,
    items: [
      photo(1, photo1, "A little boy waving in a village lane"),
      photo(2, photo2, "A smiling woman in a black headscarf"),
      photo(3, photo3, "A little girl in a pink coat"),
      photo(4, photo4, "A splash of water in a glass with strawberries"),
    ],
  },
  {
    key: "3d",
    name: "3D Modelling",
    title: "The Round Stage",
    holds: 1,
    items: [
      model("robot", "Robot", 2.4, { src: robotRender }),
      work("drone", "model", { file: "/models/drone.glb", size: 2.9 }),
      work("perfume-bottle", "model", { file: "/models/bottle.glb", size: 1.9 }),
      model("house", "A-Frame House", 3.2, { src: houseRender }),
      model("weapons", "Rifle & Knife", 3.1, { src: weaponsRender }),
      work("land-design-booth", "model", { file: "/models/booth.glb", size: 2.7, heavy: true }),
    ],
  },
  {
    key: "exit",
    name: "Exit",
    title: "Say hello",
    holds: 1,
    items: [{ id: "exit", n: 0, slug: null, to: "/contact", title: "Exit to the contact page", kind: "exit" }],
  },
];

export const HOLDS = ZONES.reduce((n, z) => n + z.holds, 0);
export const ZONE_START = ZONES.map((z, i) => ZONES.slice(0, i).reduce((n, x) => n + x.holds, 0));

export const ALL_EXHIBITS = ZONES.flatMap((z) => z.items);
export const TOTAL = ALL_EXHIBITS.filter((it) => it.kind !== "exit").length;
