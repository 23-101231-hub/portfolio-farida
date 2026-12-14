import home from "../../assets/1.png";
import story from "../../assets/story/burger-story.jpg";
import fresh from "../../assets/story/burger-fresh.jpg";
import menu from "../../assets/story/burger-menu-1.jpg";

const NAV = ["nav"];

export const BURGER = {
  crazy8: {
    pick: 0,
    ideas: [
      {
        caption: "Words around the burger",
        blocks: [NAV, ["h", 14, 36, 34, 4], ["oval", 80, 52, 24, 18], ["h", 112, 36, 34, 4], ["path", "M28,97 Q30,80 46,78 L114,78 Q130,80 132,97"]],
      },
      {
        caption: "Full photo, title on top",
        blocks: [NAV, ["img", 4, 17, 152, 79], ["h", 12, 66, 70, 2], ["btn", 12, 80, 26, 8]],
      },
      {
        caption: "Split: words | burger",
        blocks: [NAV, ["h", 10, 30, 60, 3], ["p", 10, 52, 55, 3], ["btn", 10, 68, 26, 8], ["oval", 118, 55, 30, 26]],
      },
      {
        caption: "Burger in layers",
        blocks: [
          NAV,
          ["box", 50, 22, 44, 11, 6],
          ["box", 48, 37, 48, 6, 2],
          ["box", 48, 47, 48, 9, 2],
          ["box", 48, 60, 48, 6, 2],
          ["box", 50, 70, 44, 11, 5],
          ["p", 104, 27, 34, 1],
          ["p", 104, 40, 34, 1],
          ["p", 104, 51, 34, 1],
          ["p", 104, 63, 34, 1],
          ["p", 104, 75, 34, 1],
        ],
      },
      {
        caption: "One giant word",
        blocks: [NAV, ["box", 8, 26, 30, 58], ["box", 42, 26, 30, 58], ["oval", 90, 55, 14, 26], ["box", 110, 26, 30, 58], ["note", 96, 96, "burger = the O", -3]],
      },
      {
        caption: "Menu first",
        blocks: [
          NAV,
          ["box", 8, 19, 68, 36, 3],
          ["box", 84, 19, 68, 36, 3],
          ["box", 8, 60, 68, 36, 3],
          ["box", 84, 60, 68, 36, 3],
          ["oval", 26, 37, 11, 10],
          ["oval", 102, 37, 11, 10],
          ["oval", 26, 78, 11, 10],
          ["oval", 102, 78, 11, 10],
          ["p", 44, 32, 26, 3],
          ["p", 120, 32, 26, 3],
          ["p", 44, 73, 26, 3],
          ["p", 120, 73, 26, 3],
        ],
      },
      {
        caption: "Video hero",
        blocks: [NAV, ["img", 4, 17, 152, 79], ["dot", 80, 56, 11], ["path", "M76,50 L87,56 L76,62 Z"]],
      },
      {
        caption: "From above, on a plate",
        blocks: [NAV, ["dot", 80, 57, 32], ["dot", 80, 57, 19], ["dot", 30, 38, 7], ["dot", 130, 38, 7], ["dot", 30, 78, 7], ["dot", 130, 78, 7]],
      },
    ],
  },

  wireframes: [
    {
      title: "Home",
      image: home,
      w: 153,
      blocks: [
        NAV,
        ["h", 18, 36, 28, 4],
        ["oval", 76, 46, 24, 18],
        ["h", 106, 36, 30, 4],
        ["path", "M20,99 Q22,76 40,74 L113,74 Q131,76 133,99"],
        ["note", 6, 28, "4 words, 1 feeling", -5],
      ],
    },
    {
      title: "Our story",
      image: story,
      w: 154,
      blocks: [
        NAV,
        ["h", 8, 27, 34, 1],
        ["p", 8, 38, 58, 2],
        ["p", 8, 50, 58, 4],
        ["p", 8, 69, 58, 3],
        ["btn", 8, 83, 20, 7],
        ["path", "M76,13 L144,13 L144,60 A34,38 0 0 1 76,60 Z"],
        ["oval", 96, 50, 18, 22],
        ["h", 118, 32, 20, 6],
        ["note", 80, 96, "the arch frames the burger", -3],
      ],
    },
    {
      title: "Fresh ingredients",
      image: fresh,
      w: 176,
      blocks: [
        NAV,
        ["h", 14, 30, 148, 3],
        ["oval", 88, 74, 25, 15],
        ["p", 82, 96, 12, 1],
        ["note", 126, 84, "click: it comes apart", -4],
        ["arrow", 124, 80, 112, 74],
      ],
    },
    {
      title: "Menu",
      image: menu,
      w: 176,
      blocks: [
        ["path", "M0,16 Q40,6 88,12 T176,10"],
        ["path", "M0,90 Q50,98 100,92 T176,94"],
        ["box", 38, 28, 48, 42, 5],
        ["oval", 36, 64, 18, 15],
        ["h", 58, 36, 24, 2],
        ["p", 58, 50, 24, 3],
        ["p", 58, 63, 10, 1],
        ["dot", 74, 63, 2.6],
        ["dot", 82, 63, 2.6],
        ["box", 106, 28, 48, 42, 5],
        ["oval", 104, 64, 18, 15],
        ["h", 126, 36, 24, 2],
        ["p", 126, 50, 24, 3],
        ["p", 126, 63, 10, 1],
        ["dot", 142, 63, 2.6],
        ["dot", 150, 63, 2.6],
        ["note", 4, 26, "torn paper", -6],
        ["note", 120, 84, "+ / - on the card", -3],
      ],
    },
  ],
};
