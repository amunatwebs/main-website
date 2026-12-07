// Page copy as data, so sections render with .map() instead of repeated markup.

export type Tone = "accent" | "accent2" | "solid";

export const services: { name: string; desc: string; tone: Tone }[] = [
  { name: "Website Design", desc: "Clear, brand-led layouts that turn visitors into enquiries.", tone: "accent" },
  { name: "Website Development", desc: "Fast, responsive builds on modern, scalable technology.", tone: "accent2" },
  { name: "E-commerce Development", desc: "Online stores designed to sell smoothly and grow with you.", tone: "solid" },
  { name: "UI/UX Design", desc: "Intuitive interfaces and journeys that feel effortless to use.", tone: "accent" },
  { name: "Website Redesign", desc: "Turning outdated sites into modern, performance-focused experiences.", tone: "accent2" },
  { name: "Maintenance & Support", desc: "Updates, security and ongoing optimisation after launch.", tone: "solid" },
  { name: "SEO & Performance", desc: "Faster pages and technical foundations that help people find you.", tone: "accent" },
  { name: "Branding & Digital Identity", desc: "Consistent visual systems that make you memorable online.", tone: "accent2" },
];

export const stages = [
  { title: "Discover", desc: "We learn your business, audience and goals.", icon: "discover" },
  { title: "Design", desc: "We shape your ideas into a clear, engaging visual experience.", icon: "design" },
  { title: "Develop", desc: "We build it with modern, responsive and clean code.", icon: "develop" },
  { title: "Launch & Grow", desc: "We test, launch and keep improving with you.", icon: "launch" },
] as const;

export type ProjectCat = "business" | "ecommerce" | "corporate" | "landing";

export const filters: { id: "all" | ProjectCat; label: string }[] = [
  { id: "all", label: "All" },
  { id: "business", label: "Business" },
  { id: "ecommerce", label: "E-commerce" },
  { id: "corporate", label: "Corporate" },
  { id: "landing", label: "Landing" },
];

// `mock` selects one of the CSS wireframe layouts (.m-business, .m-shop …).
export const projects: {
  cat: ProjectCat;
  catLabel: string;
  title: string;
  desc: string;
  mock: "business" | "shop" | "corp" | "landing";
}[] = [
  { cat: "business", catLabel: "01 — Business", title: "Business Website", desc: "A clear, confident site for a service business, built around enquiries.", mock: "business" },
  { cat: "ecommerce", catLabel: "02 — E-commerce", title: "E-commerce Website", desc: "A streamlined online store with simple browsing and a smooth checkout.", mock: "shop" },
  { cat: "corporate", catLabel: "03 — Corporate", title: "Corporate Website", desc: "A polished corporate presence with clear structure and fast load times.", mock: "corp" },
  { cat: "landing", catLabel: "04 — Creative Landing", title: "Creative Landing Page", desc: "A bold single-page campaign with motion-led storytelling.", mock: "landing" },
];

export const values = [
  { title: "Design That Connects", desc: "Aesthetics and usability, balanced so every screen feels right." },
  { title: "Development That Performs", desc: "Speed, responsiveness and accessibility built in from day one." },
  { title: "Built Around Your Business", desc: "Your goals, audience and identity shape every decision we make." },
  { title: "Support Beyond Launch", desc: "A long-term partnership with continuous improvement after go-live." },
];

export const stats: { count?: number; suffix?: string; text?: string; label: string }[] = [
  { count: 100, suffix: "%", label: "Focus on your business goals." },
  { count: 4, suffix: "+", label: "Core stages in our process." },
  { text: "24/7", label: "Digital accessibility for your customers." },
];

const u = (id: string, w = 520) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=70&auto=format&fit=crop`;

export const heroColumns = [
  ["1498050108023-c5249f4df085", "1561070791-2526d30994b5", "1522071820081-009f0129c71c", "1551288049-bebda4e38f71"],
  ["1581291518857-4e27b48ff24e", "1497366216548-37526070297c", "1555066931-4365d14bab8c", "1531403009284-440f080d1e12"],
  ["1460925895917-afdab827c52f", "1559028012-481c04fa702d", "1504384308090-c894fdcc538d", "1586717791821-3f44a563fa4c"],
].map((col) => col.map((id) => u(id)));

export const ctaImages = [
  "1522071820081-009f0129c71c",
  "1519389950473-47ba0277781c",
  "1517694712202-14dd9538aa97",
  "1497366216548-37526070297c",
].map((id) => u(id, 1800));

const u72 = (id: string, w: number) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=72&auto=format&fit=crop`;

/** Scrolling photo strip under the brand statement. */
export const brandStrip = [
  "1467232004584-a241de8bcf5d", "1499951360447-b19be8fe80f5", "1556761175-5973dc0f32e7", "1542744173-8e7e53415bb0",
  "1515378791036-0648a3ef77b2", "1488590528505-98d2b5aba04b", "1507679799987-c73779587ccf", "1504868584819-f8e8b4b6d7e3",
].map((id) => u72(id, 640));

/** Background photo per service (same order as `services`). */
export const servicePhotos = [
  "1561070791-2526d30994b5", "1542831371-29b0f74f9713", "1556742049-0cfed4f6a45d", "1559028012-481c04fa702d",
  "1467232004584-a241de8bcf5d", "1563986768609-322da13575f3", "1432888498266-38ffec3eaf0a", "1626785774573-4b799315345d",
].map((id) => u72(id, 900));

/** Photo per process stage (same order as `stages`). */
export const stagePhotos = [
  "1531403009284-440f080d1e12", "1586717791821-3f44a563fa4c", "1517694712202-14dd9538aa97", "1460925895917-afdab827c52f",
].map((id) => u72(id, 700));

/** Project card photos, keyed by project mock. */
export const projectPhotos: Record<string, { src: string; alt: string }> = {
  business: { src: u72("1454165804606-c3d57bc86b40", 1200), alt: "Business website project" },
  shop: { src: u72("1441986300917-64674bd600d8", 1200), alt: "E-commerce website project" },
  corp: { src: u72("1497366216548-37526070297c", 1200), alt: "Corporate website project" },
  landing: { src: u72("1611162617213-7d7a39e9b1d7", 1200), alt: "Creative landing page project" },
};

export const aboutPhoto = { src: u72("1553877522-43269d4ea984", 1000), alt: "A team planning a project together" };
export const whyPhoto = { src: u72("1600880292203-757bb62b4baf", 1000), alt: "A team collaborating around a laptop" };

export const serviceOptions = [...services.map((s) => s.name), "Not sure yet"];
export const budgetOptions = ["Under 2k", "2k – 5k", "5k – 15k", "15k+", "Not sure yet"];
