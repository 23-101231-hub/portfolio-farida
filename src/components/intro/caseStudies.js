import burgerStory from "../../assets/story/burger-story.jpg";
import burgerFresh from "../../assets/story/burger-fresh.jpg";
import burgerMenu1 from "../../assets/story/burger-menu-1.jpg";
import burgerMenu2 from "../../assets/story/burger-menu-2.jpg";
import { BURGER } from "./sketches";
import { crazy8For } from "./crazy8s";
import burgerVideo from "../../assets/video/burger-house.mp4";
import burgerPoster from "../../assets/video/burger-house-poster.jpg";

export const PROCESS = {
  "UX/UI": [
    { title: "Discover", text: "Who is it for, what do they need to do, and what do similar products already do well or badly." },
    { title: "Wireframe", text: "Rough layouts in grey to settle the structure and the flow before any colour." },
    { title: "Design", text: "Colour, type, imagery and every state of every screen." },
    { title: "Prototype", text: "Linking the screens in Figma to click through the flow like the real thing." },
  ],
  Branding: [
    { title: "Concept", text: "The feeling the brand should give, collected in a moodboard." },
    { title: "Identity", text: "Logo, colours and type, tried in many versions until one is right." },
    { title: "Apply", text: "Putting the identity on real things: print, packaging, merch." },
    { title: "Mockups", text: "Showing every piece as it would look in the real world." },
  ],
  "3D Modelling": [
    { title: "References", text: "Photos and sketches of the object: shape, size and the details that make it believable." },
    { title: "Modelling", text: "Building the shapes in Blender, from simple blocks to the final form." },
    { title: "Materials", text: "Wood, leather, glass or plastic: textures and how each surface reacts to light." },
    { title: "Light & render", text: "Placing lights and cameras, then rendering the final shots." },
  ],
};

export const DEFAULTS = {
  "UX/UI": { role: "UX/UI Designer", tools: ["Figma"] },
  Branding: { role: "Brand Designer", tools: ["Illustrator", "Photoshop"] },
  "3D Modelling": { role: "3D Artist", tools: ["Blender"] },
};

const CASE_STUDIES = {

  1: {
    tagline: "See it. Feel it. Crave it. Order it.",
    statement: "Most restaurant sites hide the food. This one puts it *in* *the* *spotlight.*",
    video: { src: burgerVideo, poster: burgerPoster },
    crazy8: BURGER.crazy8,
    wireframes: BURGER.wireframes,
    story: [
      { title: "The craving", text: "One burger, one light, a black table. See, feel, crave, order.", glow: "#e1ac68" },
      { image: burgerStory, title: "The story", text: "Every brand starts with one goal: a burger that makes people say wow.", glow: "#a3242c" },
      { image: burgerFresh, title: "The inside", text: "Fresh from local farms. Click the burger to see what's inside.", glow: "#6f9a3c" },
      { image: burgerMenu1, title: "The menu", text: "Torn paper, big burgers, the price and the count right on the card.", glow: "#e3953f" },
      { image: burgerMenu2, title: "The order", text: "Same cards, colours flipped. Pick one, tap plus, done.", glow: "#e3953f" },
    ],
    platform: "Website",
    overview:
      "A website for Burger House, a burger restaurant. The home page puts a single burger in the spotlight on a black table and invites the visitor to click and see what's inside.",
    goals: [
      "Make the food the hero of the page",
      "Keep the words short and punchy",
      "Lead the visitor straight to ordering",
    ],
    problem: "Restaurant websites often hide the food behind long menus and blocks of text.",
    idea: "A dark stage, one warm light and one burger. Four words, see, feel, crave, order, walk the visitor from looking to ordering.",
    challenges: [
      { problem: "A black page can feel empty and cold.", solution: "A warm glow under the burger and orange accents keep it appetising." },
      { problem: "Getting people past the first screen.", solution: "\"Click to see what's inside\" turns the hero itself into the way in." },
    ],
    outcome: "A home page that sells with one picture and four words, with Order always one click away in the menu.",
    palette: ["#0e0e0d", "#4a3e34", "#876347", "#e1ac68"],
  },

  2: {
    tagline: "Egypt's bakery & confectionery exhibition, online.",
    platform: "Website",
    overview:
      "A website for APEX Cairo 2026, an exhibition for bakery, confectionery, food processing and packaging at the Cairo International Convention Center. Visitors can discover exhibitors, explore booth locations and book their visit.",
    goals: [
      "Show the dates and the place at first glance",
      "Make booking a visit the main action",
      "Help visitors find exhibitors and booths",
    ],
    problem: "An exhibition site has to inform, and also make people want to come.",
    idea: "Pastry, honey and berries falling across a deep red page, with a dripping edge that makes the whole site feel like dessert. The two buttons, Book your visit and Explore exhibitors, sit right under the dates.",
    challenges: [
      { problem: "Lots of practical information: dates, venue, booths, booking.", solution: "Each one gets its own page in the menu, so the home page stays clean." },
      { problem: "Food photos can look flat on a website.", solution: "The pastries break out of the frame and overlap the edge, so they feel close enough to touch." },
    ],
    outcome: "A warm, appetising landing page where the key details and the booking button are visible straight away.",
    palette: ["#46010b", "#6f2625", "#c03913", "#d49854", "#fae6c9"],
  },

  3: {
    tagline: "A perfume store where the page wears the scent's colour.",
    platform: "Website (e-commerce)",
    overview:
      "An online store for Khaliji Store (خليجي ستور), a perfume shop. The hero slider shows one best-selling perfume at a time with its top, heart and base notes: Balas Rose in deep red, and Blue Lavern in teal.",
    goals: [
      "Make every perfume feel luxurious",
      "Describe a scent, which you can't smell on a screen",
      "Give each perfume its own mood while keeping the layout the same",
      "Take the visitor to Shop now in one step",
    ],
    problem: "You can't smell a perfume online, so the page has to make you imagine it, and a fresh citrus perfume has to feel completely different from a rich rose one on the same page.",
    idea: "Each slide takes the colour of its bottle and surrounds it with the ingredients from its notes: deep red silk, raspberries and vanilla flowers for Balas Rose; teal silk, white flowers and bergamot for Blue Lavern.",
    challenges: [
      { problem: "Scent is invisible.", solution: "The notes are written out in three layers, and the real ingredients are placed around the bottle." },
      { problem: "Every perfume needs its own mood without breaking the site.", solution: "The layout stays the same and only the colour and the props change from slide to slide." },
      { problem: "Switching colour can make a site feel like a different brand.", solution: "The logo, menu, type and button stay identical, so it's clearly the same store." },
    ],
    outcome: "A store hero that changes its whole mood with each product, while the shopping path stays the same.",
    palette: ["#340209", "#68030e", "#a2272c", "#d0b795", "#044155", "#438f98"],
  },

  5: {
    tagline: "A website for the Dark-Skinned Nightingale.",
    platform: "Website",
    overview:
      "A tribute website for Abdel Halim Hafez, known as El Andaleeb El Asmar (العندليب الأسمر). It has pages for his songs, films, his journey and photos, and a music player at the top.",
    goals: [
      "Feel nostalgic, like an old poster or record sleeve",
      "Let visitors listen while they browse",
      "Organise a whole career into songs, films, journey and images",
    ],
    problem: "A legend from the past needs a website that feels like his era but still works like a modern site.",
    idea: "Old paper texture, sepia tones, an oud and roses around his portrait, with his title in red Arabic calligraphy. The play controls sit in the corner so the music can follow you.",
    challenges: [
      { problem: "Arabic and English together on one page.", solution: "The Arabic calligraphy is the artwork and the English menu stays small and quiet." },
      { problem: "A vintage look can make text hard to read.", solution: "Dark red text on light paper keeps the menu readable." },
    ],
    outcome: "A home page that feels like opening an old album, with his music one click away.",
    palette: ["#3a2d14", "#7b4c3b", "#c28444", "#e2b87e", "#f0d09f"],
  },

  7: {
    tagline: "A small act from you can change a life today.",
    platform: "Website",
    overview:
      "A website for ASCC, a charity. The home page speaks in English and Arabic (فاستبقوا الخيرات), shows a real moment with children, and has two clear ways to help: donate or volunteer.",
    goals: [
      "Build trust with real photos of real people",
      "Make donating and volunteering easy to find",
      "Speak to Arabic and English readers",
    ],
    problem: "People want to help, but charity sites often make it hard to know where to start.",
    idea: "One warm photo, one sentence and two buttons: Donate now and Become a volunteer. The menu adds Impact, so visitors can see where help goes.",
    challenges: [
      { problem: "Two languages in one hero.", solution: "The English line leads, and the Arabic verse sits under it in red as a second voice." },
      { problem: "Different people want to help in different ways.", solution: "Two buttons with equal weight, one filled and one outlined." },
    ],
    outcome: "A hero that goes from emotion to action in one screen, with language and dark-mode switches in the menu.",
    palette: ["#1a2e45", "#1c5c8e", "#96134a", "#686e7f", "#9b9b9d"],
  },

  8: {
    tagline: "Four heroes, one castle, one rescue.",
    platform: "Web game",
    overview:
      "The start screen of Castle Rescue Quest, a game where four heroes set out to a purple castle on a rescue mission. Settings and sound sit in the corner and the Play button waits at the bottom.",
    goals: [
      "Set the mood of the adventure before the game starts",
      "Make Play impossible to miss",
      "Introduce the characters without words",
    ],
    problem: "A start screen has a few seconds to make someone want to play.",
    idea: "The heroes stand in silhouette on a bridge, facing a glowing castle. You don't see their faces yet, so you want to press Play and meet them.",
    challenges: [
      { problem: "Many elements: title, characters, castle, buttons.", solution: "Everything is purple and gold, so it reads as one picture, and the gold title and Play button stand out." },
    ],
    outcome: "A start screen that tells the whole story, who, where and why, in a single image.",
    palette: ["#1f0729", "#4b194f", "#682e6d", "#934f82", "#c38295"],
  },

  11: {
    tagline: "Letters as tall as the car is fast.",
    platform: "Website",
    overview:
      "A website for White, a car showroom. The hero shows a teal McLaren in front of its own name, written in huge tall letters, with pages for models, about, contact and a gallery.",
    goals: [
      "Feel premium and fast",
      "Let the car speak for itself",
      "Lead to the full range of models",
    ],
    problem: "Luxury cars sell on feeling, so the site has to feel like the car.",
    idea: "Black background, smoke, and the word McLaren so big it becomes the backdrop. The car drives out in front of it.",
    challenges: [
      { problem: "Big text can fight with the image.", solution: "The letters are thin, light grey and sit behind the car, so the car stays in front." },
    ],
    outcome: "A dramatic hero where the type and the car work as one image.",
    palette: ["#090d11", "#033b40", "#3c3f42", "#728a8d", "#e7e8e9"],
  },

  16: {
    tagline: "It's getting saucy!",
    platform: "Website",
    overview:
      "A website for Sauce, a fast-food restaurant: burgers, fried chicken, noodles and dips. There's a menu, table reservation and login.",
    goals: [
      "Feel fun, loud and hungry",
      "Show the whole menu in one image",
      "Get people to try it",
    ],
    problem: "Fast-food sites all look alike: red, photos, a menu.",
    idea: "A tower of food spilling over a red page, bold hand-drawn type and a cheeky headline: It's getting saucy!",
    challenges: [
      { problem: "Lots of food in one image can look messy.", solution: "Everything is stacked into one tower on the right, and the left side stays calm for the text." },
    ],
    outcome: "A playful home page with a voice, not just a menu.",
    palette: ["#271f1a", "#903229", "#b56d46", "#cea478", "#e9dcd7"],
  },

  "bakery-app": {
    tagline: "Fresh bakeries, in your pocket.",
    platform: "Mobile app (iOS & Android)",
    overview:
      "The onboarding of a bakery app: an almond croissant, cut open with honey, falls across a cream screen, then a deep red wave carries the message and invites you to book a visit and explore the booths.",
    goals: [
      "Make the first screen of the app delicious",
      "Explain the app in one line per screen",
      "Show progress through the onboarding",
    ],
    problem: "Onboarding screens are usually skipped, so they need to be worth looking at.",
    idea: "One flying pastry per screen, with a curved wave that splits the photo from the text. Four dots show where you are.",
    challenges: [
      { problem: "Text over food photos is hard to read.", solution: "The text sits on its own dark wave, never on the photo." },
    ],
    outcome: "An onboarding that feels as fresh as the product it sells.",
    palette: ["#3e000d", "#a55d22", "#c2894c", "#dcb582", "#feebd0"],
  },

  "erq-sous-game": {
    tagline: "A cold cup of Erq Sous in Khan el-Khalili.",
    platform: "Mobile game",
    overview:
      "The start screen of Kobayet Erq Sous (كوباية عرق سوس), a mobile game. An Erq Sous seller in a fez stands in a lantern-lit street in Khan el-Khalili at night, holding up a cup. Two buttons: يلا بينا (let's go) and تلعب ازاي؟ (how to play).",
    goals: [
      "Feel Egyptian from the first second",
      "Write everything in Egyptian Arabic",
      "Make starting and learning the game obvious",
    ],
    problem: "Most mobile games feel the same and come from somewhere else.",
    idea: "A local hero, a local drink and a local street. The logo is a wooden sign with a glowing cup, like a real shop sign.",
    challenges: [
      { problem: "A busy, detailed background behind the buttons.", solution: "The buttons are solid gold and red with thick borders, so they stand out from the lights." },
    ],
    outcome: "A start screen full of Egyptian character, with the main buttons in Egyptian Arabic.",
    palette: ["#29130a", "#713616", "#a26429", "#e5b039"],
  },

  "university-app": {
    tagline: "Your campus, one sign-in away.",
    platform: "Mobile app",
    overview:
      "The sign-in screen of a university app. An illustrated purple campus fills the top, and a wave reveals the form: Sign in and Sign up tabs, email and password, and options to create an account or continue as a guest.",
    goals: [
      "Make signing in quick and calm",
      "Let new students sign up from the same screen",
      "Let visitors look around without an account",
    ],
    problem: "Login screens are boring, but they're the first thing every student sees.",
    idea: "A friendly illustrated campus in the university's purple above a simple form, with a wave instead of a hard line between them.",
    challenges: [
      { problem: "Three ways in: log in, sign up and guest.", solution: "Login is a filled button, Create account an outline and Continue as guest plain text, so the order is clear." },
    ],
    outcome: "A welcoming entrance where every kind of user knows which button is theirs.",
    palette: ["#553f8b", "#7e60b1", "#a697c2", "#c0b8c8", "#f3f0fe"],
  },

  "smart-tv": {
    tagline: "Everything you watch and listen to, on one screen.",
    platform: "Smart TV",
    overview:
      "An interface for a smart TV: a home screen that greets you by name with recent shows, the weather and connected devices; a music player with album covers in a carousel; series and movies pages; and a song list. Apps like Netflix, Shahid and Anghami sit in a dock at the bottom.",
    goals: [
      "Easy to use from a sofa, with a remote",
      "Put films, series, music and apps in one place",
      "Mix Arabic and international content naturally",
    ],
    problem: "A TV is used from three metres away with a remote, not a mouse, so everything must be big and easy to move between.",
    idea: "A simple side menu (Home, Series, Movies, Apps, Games) with a pink underline for where you are, big cards that grow when selected, and blurred backgrounds taken from the selected show.",
    process: [
      { title: "Discover", text: "How people move around a TV: up, down, left, right, OK and back." },
      { title: "Structure", text: "Home, Series, Movies, Apps and Games, each one button press from the menu." },
      { title: "Design", text: "Big cards, a focused card that grows, and colour taken from the content behind it." },
      { title: "Prototype", text: "Moving between the screens like you would with a remote." },
    ],
    challenges: [
      { problem: "Knowing which item is selected from across the room.", solution: "The selected card is bigger, sharp and framed, while the rest is blurred or dimmed." },
      { problem: "Lots of content on one home screen.", solution: "Cards of different sizes: the show you're watching is biggest, small widgets fill the sides." },
    ],
    outcome: "Five connected screens that feel like one TV system, from the home screen to music and movies.",
    palette: ["#050405", "#2c2820", "#4a4f4d", "#7699a4"],
  },

  "smart-watch": {
    tagline: "Small screen, big ideas.",
    platform: "Smart watch",
    overview:
      "An interface for a smart watch: an app grid, a notifications list, a round menu you swipe through, and two watch faces, one with heart rate and steps and one minimal with the date.",
    goals: [
      "Readable at a glance",
      "Big enough to tap with a finger",
      "Show health info without clutter",
    ],
    problem: "There is almost no space on a watch, and people look at it for only a second or two.",
    idea: "Bright round icons on black, one colour per app, so you find things by colour before you read. The watch faces use huge numbers and glowing rings.",
    process: [
      { title: "Discover", text: "What people check on a watch: time, messages, health." },
      { title: "Wireframe", text: "How much fits on a tiny screen and still reads at a glance." },
      { title: "Design", text: "One colour per app, glowing on black, with big numbers on the faces." },
      { title: "Prototype", text: "Swiping between the faces, the menu and the notifications." },
    ],
    challenges: [
      { problem: "Six apps on a tiny screen.", solution: "A 3 by 2 grid of big round buttons, and a round menu as a second way to navigate." },
      { problem: "Notifications with long messages.", solution: "Each one shows the app, sender, one line and the time, in a coloured card that matches its app." },
    ],
    outcome: "A watch system where the colours, icons and glow match on every screen.",
    palette: ["#000001", "#2a173f", "#6e607f"],
  },

  "dahab-poster-2": {
    tagline: "Dahab, painted.",
    platform: "Poster",
    overview:
      "A travel poster for Dahab (دهب) in South Sinai: the red mountains, the blue sea and the sky, with the name in English and Arabic. Shown framed on a wall.",
    goals: ["Capture the colours of Dahab", "Work in English and Arabic", "Look good framed on a wall"],
    problem: "Travel photos of Dahab are everywhere, so a poster needs to feel different.",
    idea: "A painted look instead of a photo, with the warm red rock in front and the blue sea behind it.",
    challenges: [
      { problem: "Two languages in the title.", solution: "DAHAB in English and دهب in Arabic sit together, in the same pink, as one title." },
    ],
    outcome: "A poster that belongs on a wall, part of a Dahab set with the mug.",
    palette: ["#332a28", "#6e5246", "#5a6fa8", "#94857b", "#cdc7bb"],
  },

  "dahab-mug": {
    tagline: "The Red Sea, on your morning coffee.",
    platform: "Merch",
    overview: "A mug for Dahab: a deep blue circle with coral shapes, like looking down into the Red Sea, with DAHAB in bold rounded letters.",
    goals: ["A simple mark that works on a small object", "Feel like the sea", "Match the Dahab set"],
    problem: "A mug is small and curved, so the design must be simple.",
    idea: "One round badge: the sea from above, with coral in a lighter blue and the name on top.",
    challenges: [{ problem: "Detail gets lost on a curved surface.", solution: "Big, simple shapes and only two blues." }],
    outcome: "A mug that works as a souvenir and as part of the Dahab identity.",
    palette: ["#222222", "#42475a", "#7890a2", "#d9dbdb"],
  },

  "floral-cards-green": {
    tagline: "Elegant like the flowers.",
    platform: "Print",
    overview:
      "Business cards for Farida's Floral Decoration: an F monogram in a soft frame on a dark olive front, with the contact details and a QR code on a light back.",
    goals: ["Feel elegant and natural", "Fit all contact info neatly", "Make it easy to find online with a QR code"],
    problem: "A floral brand can easily look busy or old-fashioned.",
    idea: "No flowers at all, just a thin, elegant F and muted natural colours. The elegance does the work.",
    challenges: [
      { problem: "Lots of details on a small card.", solution: "Small icons for phone, WhatsApp, email, web and address in one tidy column." },
    ],
    outcome: "A calm, elegant card, shown in two colourways with the pink version.",
    palette: ["#484a3c", "#646259", "#a19e95", "#b9b6ad", "#d5d2cb"],
  },

  "floral-cards-pink": {
    tagline: "The same brand, in blush.",
    platform: "Print",
    overview: "The pink colourway of the Farida's Floral Decoration cards: a dusty rose front with the F monogram in a circle, and a light back with the details.",
    goals: ["Offer a softer version of the identity", "Keep the same layout and logo"],
    problem: "A brand should be recognisable in more than one colour.",
    idea: "The same card, the same monogram and the same layout in dusty rose instead of olive.",
    challenges: [{ problem: "Changing colour without losing the brand.", solution: "Only the colours change. The F, the fonts and the layout stay exactly the same." }],
    outcome: "Two colourways that clearly belong to one brand.",
    palette: ["#492f30", "#634849", "#7f6567", "#b29899", "#dedee6"],
  },

  "land-design-booth": {
    tagline: "A booth that bends like wood.",
    platform: "Exhibition booth",
    overview:
      "A 3D model of an exhibition booth for Land Design Group. A curved wooden shell wraps around a small lounge with two rounded leather armchairs and a round table, and two branded counters stand at the entrance.",
    goals: [
      "Show the brand on every side of the booth",
      "Make a calm place to sit and talk",
      "Look real enough to build",
    ],
    problem: "A booth at a busy exhibition has to stand out and still invite people in.",
    idea: "A wooden shell that curves from wall to roof, like one bent plank, matching the waves in the Land Design Group logo.",
    challenges: [
      { problem: "Wood texture on curved surfaces stretches.", solution: "The wood grain was set up separately for the flat floor and the curved walls." },
      { problem: "Showing the inside and the outside.", solution: "Several cameras: front, side, three-quarter and a close-up of the chair." },
    ],
    outcome: "A booth shown from every angle, plus a close-up of the furniture.",
    palette: ["#1d140c", "#3b3b3a", "#7d664f", "#978068"],
  },

  "perfume-bottle": {
    tagline: "Glass, light and a little pink.",
    platform: "Product render",
    overview:
      "A 3D render of a perfume bottle: thick clear glass, pink perfume inside and a red cap, on a white table by a window with plants.",
    goals: ["Make glass and liquid look real", "Create a calm product shot", "Keep the bottle the centre of attention"],
    problem: "Glass and liquid are among the hardest materials to make look real in 3D.",
    idea: "Soft daylight from a window, a shallow depth of field that blurs the background, and a red cap as the one strong colour.",
    challenges: [
      { problem: "Glass can look like plastic.", solution: "Thick walls that bend what's behind them, and reflections from the window." },
    ],
    outcome: "A product shot that could sit on a store page.",
    palette: ["#4d3825", "#7c7059", "#9c958a", "#c5bfbc", "#dedede"],
  },

  drone: {
    tagline: "Four propellers, one clean shape.",
    platform: "Product model",
    overview: "A 3D model of a blue quadcopter drone, with four arms, propellers, a grip underneath and a logo on top, in a simple grey studio.",
    goals: ["Model a clear, balanced shape", "Show it in a clean studio shot", "Put a brand mark on the product"],
    problem: "A drone has thin parts and a lot of symmetry, so small mistakes show.",
    idea: "One strong blue, low-poly faces you can see, and hard light that casts the propellers' shadows on the floor.",
    challenges: [{ problem: "Four identical arms and propellers.", solution: "Model one, then mirror and repeat it so all four match." }],
    outcome: "A clean product model with strong shadows that show its shape.",
    palette: ["#0d3d6c", "#3c3e40", "#5b5b5c", "#7e7e7e"],
  },
};

export function caseStudyFor(project) {
  const kind = [].concat(project.category || [])[0];
  const own = CASE_STUDIES[project.slug] || {};
  const crazy8 = own.crazy8 || crazy8For(project.slug);
  const picked = crazy8 && crazy8.ideas[crazy8.pick || 0];
  const wireframes =
    own.wireframes ||
    (picked && [{ title: picked.caption, w: 160, blocks: picked.blocks, image: project.full || project.image }]);
  return {
    ...DEFAULTS[kind],
    process: PROCESS[kind],
    ...own,
    crazy8,
    wireframes,
    hasCase: Boolean(own.problem || own.challenges),
  };
}

export default CASE_STUDIES;
