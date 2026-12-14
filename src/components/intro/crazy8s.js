const NAV = ["nav"];

const web = (s) => [
  { caption: `Big ${s} photo, title on top`, blocks: [NAV, ["img", 4, 17, 152, 79], ["h", 12, 62, 70, 2], ["btn", 12, 80, 26, 8]] },
  { caption: `Split: words | ${s}`, blocks: [NAV, ["h", 10, 30, 60, 3], ["p", 10, 52, 55, 3], ["btn", 10, 68, 26, 8], ["img", 86, 22, 66, 66]] },
  { caption: `The ${s} in the middle`, blocks: [NAV, ["h", 12, 34, 36, 3], ["oval", 80, 55, 26, 28], ["h", 112, 34, 36, 3], ["btn", 67, 88, 26, 7]] },
  { caption: "Cards first", blocks: [NAV, ["h", 50, 22, 60, 1], ["box", 8, 34, 44, 56, 3], ["box", 58, 34, 44, 56, 3], ["box", 108, 34, 44, 56, 3], ["img", 12, 38, 36, 26], ["img", 62, 38, 36, 26], ["img", 112, 38, 36, 26], ["p", 12, 72, 34, 3], ["p", 62, 72, 34, 3], ["p", 112, 72, 34, 3]] },
  { caption: "One giant word", blocks: [NAV, ["h", 10, 32, 140, 1], ["box", 8, 26, 144, 30], ["p", 40, 70, 80, 3], ["btn", 67, 84, 26, 8]] },
  { caption: "Video hero", blocks: [NAV, ["img", 4, 17, 152, 79], ["dot", 80, 56, 11], ["path", "M76,50 L87,56 L76,62 Z"]] },
  { caption: "Slider with arrows", blocks: [NAV, ["img", 20, 20, 120, 64], ["path", "M12,52 L6,56 L12,60"], ["path", "M148,52 L154,56 L148,60"], ["dot", 72, 92, 2], ["dot", 80, 92, 2], ["dot", 88, 92, 2]] },
  { caption: "Long scroll story", blocks: [NAV, ["img", 8, 18, 70, 36], ["p", 86, 24, 64, 4], ["p", 10, 64, 64, 4], ["img", 82, 60, 70, 36], ["arrow", 80, 52, 80, 62]] },
];

const PHONE = ["box", 58, 4, 44, 92, 7];
const SPEAK = ["p", 75, 8, 10, 1];
const phone = (s) => [
  { caption: `${s} list`, blocks: [PHONE, SPEAK, ["h", 62, 16, 22, 1], ["box", 62, 24, 36, 14, 2], ["box", 62, 42, 36, 14, 2], ["box", 62, 60, 36, 14, 2], ["box", 62, 78, 36, 14, 2]] },
  { caption: "Big photo, swipe", blocks: [PHONE, SPEAK, ["img", 62, 14, 36, 50], ["h", 62, 70, 30, 2], ["dot", 76, 88, 1.6], ["dot", 80, 88, 1.6], ["dot", 84, 88, 1.6]] },
  { caption: "Grid of tiles", blocks: [PHONE, SPEAK, ["h", 62, 16, 22, 1], ["box", 62, 24, 17, 20, 2], ["box", 81, 24, 17, 20, 2], ["box", 62, 47, 17, 20, 2], ["box", 81, 47, 17, 20, 2], ["box", 62, 70, 17, 20, 2], ["box", 81, 70, 17, 20, 2]] },
  { caption: "Search first", blocks: [PHONE, SPEAK, ["box", 62, 16, 36, 8, 4], ["dot", 66, 20, 2], ["p", 62, 32, 36, 6], ["btn", 66, 80, 28, 8]] },
  { caption: "Tabs at the bottom", blocks: [PHONE, SPEAK, ["img", 62, 14, 36, 34], ["p", 62, 54, 36, 5], ["box", 58, 82, 44, 14, 0], ["dot", 66, 89, 2], ["dot", 76, 89, 2], ["dot", 86, 89, 2], ["dot", 95, 89, 2]] },
  { caption: "Welcome screen", blocks: [PHONE, SPEAK, ["oval", 80, 36, 14, 14], ["h", 64, 58, 32, 2], ["btn", 64, 80, 32, 8]] },
  { caption: "Cards you swipe", blocks: [PHONE, SPEAK, ["box", 66, 20, 30, 54, 4], ["box", 63, 23, 30, 54, 4], ["img", 66, 26, 24, 28], ["p", 66, 60, 24, 2], ["path", "M64,86 L96,86"]] },
  { caption: "Map + bottom sheet", blocks: [PHONE, SPEAK, ["path", "M60,30 Q72,22 84,34 T102,28"], ["path", "M60,48 Q76,42 88,52 T102,46"], ["dot", 80, 40, 3], ["box", 58, 60, 44, 36, 6], ["p", 62, 68, 34, 4]] },
];

const TVB = [["box", 8, 6, 144, 80, 3], ["path", "M64,86 L60,96 L100,96 L96,86"]];
const tv = () => [
  { caption: "Rows of tiles", blocks: [...TVB, ["h", 14, 14, 40, 1], ["box", 14, 22, 30, 18, 2], ["box", 48, 22, 30, 18, 2], ["box", 82, 22, 30, 18, 2], ["box", 116, 22, 30, 18, 2], ["box", 14, 50, 30, 18, 2], ["box", 48, 50, 30, 18, 2], ["box", 82, 50, 30, 18, 2], ["box", 116, 50, 30, 18, 2]] },
  { caption: "Big hero, row below", blocks: [...TVB, ["img", 12, 10, 136, 46], ["h", 18, 38, 50, 2], ["box", 14, 62, 30, 18, 2], ["box", 48, 62, 30, 18, 2], ["box", 82, 62, 30, 18, 2], ["box", 116, 62, 30, 18, 2]] },
  { caption: "Side menu", blocks: [...TVB, ["box", 8, 6, 28, 80, 0], ["p", 13, 18, 18, 6], ["box", 42, 14, 50, 32, 2], ["box", 96, 14, 50, 32, 2], ["box", 42, 50, 50, 30, 2], ["box", 96, 50, 50, 30, 2]] },
  { caption: "Apps in a ring", blocks: [...TVB, ["dot", 80, 46, 10], ["dot", 52, 30, 7], ["dot", 108, 30, 7], ["dot", 46, 56, 7], ["dot", 114, 56, 7], ["dot", 80, 74, 7]] },
  { caption: "Player first", blocks: [...TVB, ["img", 12, 10, 136, 70], ["path", "M20,72 L140,72"], ["dot", 60, 72, 2.5], ["path", "M76,38 L88,46 L76,54 Z"]] },
  { caption: "One big card", blocks: [...TVB, ["box", 30, 16, 100, 56, 4], ["img", 34, 20, 44, 48], ["h", 84, 26, 40, 2], ["p", 84, 44, 40, 3], ["btn", 84, 60, 24, 7]] },
  { caption: "Voice search", blocks: [...TVB, ["box", 36, 20, 88, 12, 6], ["path", "M42,23 L42,29 M40,27 Q42,31 44,27"], ["p", 40, 44, 80, 4], ["note", 60, 76, "say it, see it", -3]] },
  { caption: "Music + video split", blocks: [...TVB, ["img", 12, 10, 66, 70], ["dot", 115, 34, 18], ["dot", 115, 34, 4], ["p", 92, 62, 46, 3]] },
];

const WATCH = [["box", 52, 14, 56, 66, 16], ["box", 66, 2, 28, 12, 3], ["box", 66, 80, 28, 14, 3]];
const watch = () => [
  { caption: "Activity rings", blocks: [...WATCH, ["dot", 80, 47, 22], ["dot", 80, 47, 15], ["dot", 80, 47, 8]] },
  { caption: "One big number", blocks: [...WATCH, ["box", 64, 30, 32, 26, 3], ["p", 64, 64, 32, 2]] },
  { caption: "Icon grid", blocks: [...WATCH, ["dot", 68, 32, 5], ["dot", 80, 32, 5], ["dot", 92, 32, 5], ["dot", 68, 47, 5], ["dot", 80, 47, 5], ["dot", 92, 47, 5], ["dot", 68, 62, 5], ["dot", 80, 62, 5], ["dot", 92, 62, 5]] },
  { caption: "A short list", blocks: [...WATCH, ["box", 58, 24, 44, 12, 5], ["box", 58, 41, 44, 12, 5], ["box", 58, 58, 44, 12, 5]] },
  { caption: "Clock face + 3 bits", blocks: [...WATCH, ["h", 66, 40, 28, 2], ["dot", 66, 64, 4], ["dot", 80, 64, 4], ["dot", 94, 64, 4]] },
  { caption: "Heart rate line", blocks: [...WATCH, ["path", "M56,50 L66,50 L70,38 L76,62 L82,44 L86,50 L104,50"], ["p", 66, 66, 28, 1]] },
  { caption: "Swipe cards", blocks: [...WATCH, ["box", 60, 26, 40, 36, 6], ["dot", 76, 70, 1.6], ["dot", 80, 70, 1.6], ["dot", 84, 70, 1.6]] },
  { caption: "Ring around the edge", blocks: [...WATCH, ["path", "M58,40 Q58,20 80,20 Q102,20 102,40"], ["h", 66, 48, 28, 1], ["p", 66, 58, 28, 2]] },
];

const POSTER = ["box", 48, 4, 64, 92, 1];
const poster = (s) => [
  { caption: "Title on top, picture below", blocks: [POSTER, ["h", 54, 12, 52, 2], ["img", 54, 28, 52, 60]] },
  { caption: `${s} fills the page`, blocks: [POSTER, ["img", 48, 4, 64, 92], ["h", 54, 80, 40, 1]] },
  { caption: "Sun and sea, in shapes", blocks: [POSTER, ["dot", 80, 32, 12], ["path", "M48,58 Q58,52 68,58 T88,58 T112,58"], ["path", "M48,68 Q58,62 68,68 T88,68 T112,68"], ["h", 54, 84, 40, 1]] },
  { caption: "Frame inside the frame", blocks: [POSTER, ["box", 54, 12, 52, 66, 0], ["img", 58, 16, 44, 58], ["h", 58, 84, 44, 1]] },
  { caption: "Big letters, sideways", blocks: [POSTER, ["box", 54, 10, 14, 80, 0], ["img", 72, 10, 34, 80]] },
  { caption: "Arch window", blocks: [POSTER, ["path", "M58,86 L58,40 A22,22 0 0 1 102,40 L102,86 Z"], ["h", 58, 12, 44, 1]] },
  { caption: "Postcard style", blocks: [POSTER, ["img", 54, 10, 52, 44], ["p", 54, 62, 26, 4], ["box", 88, 62, 18, 20, 0]] },
  { caption: "Painted brush strokes", blocks: [POSTER, ["path", "M54,30 Q80,20 106,32"], ["path", "M52,46 Q80,38 108,50"], ["path", "M54,62 Q80,56 106,66"], ["h", 54, 84, 40, 1]] },
];

const MUG = [["path", "M52,20 L52,86 Q52,94 60,94 L100,94 Q108,94 108,86 L108,20 Z"], ["path", "M108,34 Q126,34 126,52 Q126,70 108,70"], ["path", "M52,20 Q80,26 108,20"]];
const mug = () => [
  { caption: "Wrap the whole painting", blocks: [...MUG, ["img", 56, 30, 48, 56]] },
  { caption: "Small picture in the middle", blocks: [...MUG, ["img", 66, 40, 28, 28]] },
  { caption: "Waves around the bottom", blocks: [...MUG, ["path", "M52,72 Q62,66 72,72 T92,72 T108,72"], ["path", "M52,82 Q62,76 72,82 T92,82 T108,82"]] },
  { caption: "Name in big letters", blocks: [...MUG, ["h", 58, 50, 44, 2]] },
  { caption: "Sun at the top", blocks: [...MUG, ["dot", 80, 40, 9], ["path", "M56,70 L104,70"]] },
  { caption: "Stripes", blocks: [...MUG, ["path", "M52,40 L108,40"], ["path", "M52,52 L108,52"], ["path", "M52,64 L108,64"], ["path", "M52,76 L108,76"]] },
  { caption: "Inside the cup too", blocks: [...MUG, ["path", "M56,22 Q80,30 104,22"], ["img", 62, 44, 36, 30], ["note", 58, 16, "a fish inside!", -4]] },
  { caption: "Only on the handle side", blocks: [...MUG, ["img", 86, 36, 18, 40]] },
];

const CARDS = [["box", 6, 22, 70, 46, 3], ["box", 84, 22, 70, 46, 3]];
const cards = (s) => [
  { caption: `${s} logo front, details back`, blocks: [...CARDS, ["oval", 41, 45, 12, 12], ["h", 90, 32, 40, 1], ["p", 90, 44, 50, 3]] },
  { caption: "Flowers in the corner", blocks: [...CARDS, ["path", "M6,50 Q16,42 14,30 M14,58 Q24,56 28,64"], ["dot", 14, 30, 3], ["h", 30, 40, 36, 1], ["p", 90, 36, 50, 4]] },
  { caption: "Name across the middle", blocks: [...CARDS, ["h", 14, 44, 54, 1], ["img", 84, 22, 70, 46]] },
  { caption: "Full flower pattern back", blocks: [...CARDS, ["h", 14, 36, 40, 1], ["p", 14, 48, 50, 3], ["dot", 98, 34, 5], ["dot", 120, 44, 5], ["dot", 140, 32, 5], ["dot", 104, 58, 5], ["dot", 134, 58, 5]] },
  { caption: "Arch frame", blocks: [...CARDS, ["path", "M26,64 L26,40 A15,15 0 0 1 56,40 L56,64"], ["p", 90, 36, 50, 4]] },
  { caption: "Logo only, very clean", blocks: [...CARDS, ["oval", 41, 45, 8, 8], ["p", 100, 42, 38, 2]] },
  { caption: "Vertical card", blocks: [["box", 24, 6, 40, 88, 3], ["box", 96, 6, 40, 88, 3], ["oval", 44, 34, 10, 10], ["h", 30, 60, 28, 1], ["p", 102, 30, 28, 6]] },
  { caption: "Round corners, a ribbon", blocks: [["box", 6, 22, 70, 46, 10], ["box", 84, 22, 70, 46, 10], ["path", "M6,56 L76,40"], ["h", 14, 32, 30, 1], ["p", 90, 36, 50, 4]] },
];

const object = (s) => [
  { caption: `${s}: tall and slim`, blocks: [["box", 66, 10, 28, 82, 4], ["path", "M58,94 L102,94"]] },
  { caption: "Round and soft", blocks: [["dot", 80, 52, 34], ["path", "M50,92 L110,92"]] },
  { caption: "Square and solid", blocks: [["box", 46, 22, 68, 68, 2], ["path", "M46,22 L60,10 L128,10 L114,22"], ["path", "M114,90 L128,78 L128,10"]] },
  { caption: "One curved wave", blocks: [["path", "M30,80 Q50,20 80,50 T130,30"], ["path", "M30,90 Q50,30 80,60 T130,40"], ["path", "M30,80 L30,90 M130,30 L130,40"]] },
  { caption: "Stacked layers", blocks: [["box", 40, 70, 80, 16, 3], ["box", 48, 52, 64, 16, 3], ["box", 56, 34, 48, 16, 3], ["box", 64, 16, 32, 16, 3]] },
  { caption: "A cross with four arms", blocks: [["path", "M40,30 L120,80 M120,30 L40,80"], ["dot", 40, 30, 12], ["dot", 120, 30, 12], ["dot", 40, 80, 12], ["dot", 120, 80, 12], ["box", 70, 46, 20, 18, 4]] },
  { caption: "Wide and low", blocks: [["path", "M20,70 Q80,40 140,70 L140,84 L20,84 Z"]] },
  { caption: "Faceted, like a gem", blocks: [["path", "M80,10 L120,40 L104,92 L56,92 L40,40 Z"], ["path", "M40,40 L120,40 M80,10 L66,40 L80,92 L94,40 Z"]] },
];

const KINDS = { web, phone, tv, watch, poster, mug, cards, object };

const PLAN = {
  2: ["web", "exhibition", 0],
  3: ["web", "perfume bottle", 2],
  5: ["web", "singer", 1],
  7: ["web", "child", 0],
  8: ["web", "heroes", 0],
  11: ["web", "car", 4],
  16: ["web", "food", 0],
  "bakery-app": ["phone", "Bakery", 2],
  "erq-sous-game": ["phone", "Game", 5],
  "university-app": ["phone", "Courses", 4],
  "smart-tv": ["tv", "", 1],
  "smart-watch": ["watch", "", 2],
  "dahab-poster-2": ["poster", "Dahab", 1],
  "dahab-mug": ["mug", "", 0],
  "floral-cards-green": ["cards", "Floral", 1],
  "floral-cards-pink": ["cards", "Floral", 1],
  "land-design-booth": ["object", "Booth", 3],
  "perfume-bottle": ["object", "Bottle", 7],
  drone: ["object", "Drone", 5],
};

export function crazy8For(slug) {
  const plan = PLAN[slug];
  if (!plan) return undefined;
  const [kind, subject, pick] = plan;
  const cap = subject ? subject.charAt(0).toUpperCase() + subject.slice(1) : subject;
  return { pick, ideas: KINDS[kind](kind === "web" ? subject : cap) };
}
