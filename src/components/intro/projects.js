import p1 from "../../assets/projects/1.jpg";
import p2 from "../../assets/projects/2.jpg";
import p3 from "../../assets/projects/3.jpg";
import p5 from "../../assets/projects/5.jpg";
import p6 from "../../assets/projects/6.jpg";
import p7 from "../../assets/projects/7.jpg";
import p8 from "../../assets/projects/8.jpg";
import p9 from "../../assets/projects/9.jpg";
import p10 from "../../assets/projects/10.jpg";
import p11 from "../../assets/projects/11.jpg";
import p12 from "../../assets/projects/12.jpg";
import p13 from "../../assets/projects/13.jpg";
import p14 from "../../assets/projects/14.jpg";
import p15 from "../../assets/projects/15.jpg";
import p16 from "../../assets/projects/16.jpg";

import f1 from "../../assets/1.png";
import f2 from "../../assets/2.png";
import f3 from "../../assets/3.png";
import f4 from "../../assets/4.png";
import f5 from "../../assets/5.png";
import f6 from "../../assets/6.png";
import f7 from "../../assets/7.png";
import f8 from "../../assets/8.png";
import f9 from "../../assets/9.png";
import f10 from "../../assets/10.png";
import f11 from "../../assets/11.png";
import f12 from "../../assets/12.png";
import f13 from "../../assets/13.png";
import f14 from "../../assets/14.png";
import f15 from "../../assets/15.png";
import f16 from "../../assets/16.png";

import b2 from "../../assets/projects/b2.jpg";
import b3 from "../../assets/projects/b3.jpg";
import b10 from "../../assets/projects/b10.jpg";
import b11 from "../../assets/projects/b11.jpg";
import bf2 from "../../assets/branding/b2.jpg";
import bf3 from "../../assets/branding/b3.jpg";
import bf10 from "../../assets/branding/b10.jpg";
import bf11 from "../../assets/branding/b11.jpg";

import dBakery from "../../assets/projects/d-bakery.jpg";
import dErqsous from "../../assets/projects/d-erqsous.jpg";
import dUni from "../../assets/projects/d-uni.jpg";
import dTv from "../../assets/projects/d-tv.jpg";
import dWatch from "../../assets/projects/d-watch.jpg";
import dBooth from "../../assets/projects/d-booth.jpg";
import dPerfume from "../../assets/projects/d-perfume.jpg";
import dDrone from "../../assets/projects/d-drone.jpg";
import gBakery from "../../assets/devices/bakery.png";
import gErqsous from "../../assets/devices/erqsous.png";
import gUni from "../../assets/devices/uni.png";
import tv1 from "../../assets/devices/tv-1.png";
import tv2 from "../../assets/devices/tv-2.png";
import tv3 from "../../assets/devices/tv-3.png";
import tv4 from "../../assets/devices/tv-4.png";
import tv5 from "../../assets/devices/tv-5.png";
import watch1 from "../../assets/devices/watch-1.png";
import watch2 from "../../assets/devices/watch-2.png";
import watch3 from "../../assets/devices/watch-3.png";
import watch4 from "../../assets/devices/watch-4.png";
import watch5 from "../../assets/devices/watch-5.png";
import booth1 from "../../assets/devices/booth-1.jpg";
import booth2 from "../../assets/devices/booth-2.jpg";
import booth3 from "../../assets/devices/booth-3.jpg";
import booth4 from "../../assets/devices/booth-4.jpg";
import booth5 from "../../assets/devices/booth-5.jpg";
import gPerfume from "../../assets/devices/perfume.jpg";
import gDrone from "../../assets/devices/drone.jpg";
import photo1 from "../../assets/photo1.png";
import photo2 from "../../assets/photo2.png";
import photo3 from "../../assets/photo3.png";
import photo4 from "../../assets/photo4.png";

export const CATEGORIES = ["UX/UI", "Branding", "Photography", "3D Modelling"];

const PROJECTS = [
  { slug: "1", title: "Burger House", image: p1, full: f1, category: "UX/UI", group: "Websites" },
  { slug: "2", title: "APEX Cairo 2026", image: p2, full: f2, category: "UX/UI", group: "Websites" },
  { slug: "3", title: "Khaliji Store", image: p3, full: f3, gallery: [f4], category: "UX/UI", group: "Websites" },
  { slug: "5", title: "El Andaleeb", image: p5, full: f5, category: "UX/UI", group: "Websites" },
  { slug: "6", title: "Project 06", image: p6, full: f6, category: "UX/UI", group: "Websites", work: false },
  { slug: "7", title: "ASCC Charity", image: p7, full: f7, category: "UX/UI", group: "Websites" },
  { slug: "8", title: "Castle Rescue Quest", image: p8, full: f8, category: "UX/UI", group: "Websites" },
  { slug: "9", title: "Project 09", image: p9, full: f9, category: "UX/UI", group: "Websites", work: false },
  { slug: "10", title: "Project 10", image: p10, full: f10, category: "UX/UI", group: "Websites", work: false },
  { slug: "11", title: "White - McLaren", image: p11, full: f11, category: "UX/UI", group: "Websites" },
  { slug: "12", title: "Project 12", image: p12, full: f12, category: "UX/UI", group: "Websites", work: false },
  { slug: "13", title: "Project 13", image: p13, full: f13, category: "UX/UI", group: "Websites", work: false },
  { slug: "14", title: "Project 14", image: p14, full: f14, category: "UX/UI", group: "Websites", work: false },
  { slug: "15", title: "Project 15", image: p15, full: f15, category: "UX/UI", group: "Websites", work: false },
  { slug: "16", title: "Sauce", image: p16, full: f16, category: "UX/UI", group: "Websites" },
];

export const BRANDING = [
  { slug: "dahab-poster-2", title: "Dahab - Poster 02", image: b2, full: bf2, category: "Branding" },
  { slug: "dahab-mug", title: "Dahab - Mug", image: b3, full: bf3, category: "Branding" },
  { slug: "floral-cards-green", title: "Farida's Floral - Business Cards (Green)", image: b10, full: bf10, category: "Branding" },
  { slug: "floral-cards-pink", title: "Farida's Floral - Business Cards (Pink)", image: b11, full: bf11, category: "Branding" },
];

export const DEVICES = [
  { slug: "bakery-app", title: "Bakery App", image: dBakery, category: "UX/UI", group: "Mobile Apps", device: "phone", gallery: [gBakery] },
  { slug: "erq-sous-game", title: "Kobayet Erq Sous", image: dErqsous, category: "UX/UI", group: "Mobile Apps", device: "phone", gallery: [gErqsous] },
  { slug: "university-app", title: "University App", image: dUni, category: "UX/UI", group: "Mobile Apps", device: "phone", gallery: [gUni] },
  { slug: "smart-tv", title: "Smart TV", image: dTv, category: "UX/UI", group: "Smart TV", device: "tv", gallery: [tv1, tv2, tv3, tv4, tv5] },
  { slug: "smart-watch", title: "Smart Watch", image: dWatch, category: "UX/UI", group: "Smart Watch", device: "watch", gallery: [watch1, watch2, watch3, watch4, watch5] },
];

export const THREE_D = [
  { slug: "land-design-booth", title: "Land Design Group Booth", image: dBooth, category: "3D Modelling", device: "render", gallery: [booth1, booth2, booth3, booth4, booth5] },
  { slug: "perfume-bottle", title: "Perfume Bottle", image: dPerfume, category: "3D Modelling", device: "render", gallery: [gPerfume] },
  { slug: "drone", title: "Drone", image: dDrone, category: "3D Modelling", device: "render", gallery: [gDrone] },
];

export const PHOTOS = [
  { slug: "photo-village-lane", title: "Village Lane", image: photo1, category: "Photography", device: "render", gallery: [photo1] },
  { slug: "photo-black-headscarf", title: "Black Headscarf", image: photo2, category: "Photography", device: "render", gallery: [photo2] },
  { slug: "photo-pink-coat", title: "Pink Coat", image: photo3, category: "Photography", device: "render", gallery: [photo3] },
  { slug: "photo-strawberry-splash", title: "Strawberry Splash", image: photo4, category: "Photography", device: "render", gallery: [photo4] },
];

export const ALL_WORK = [...PROJECTS, ...DEVICES, ...BRANDING, ...THREE_D, ...PHOTOS];

export default PROJECTS;
