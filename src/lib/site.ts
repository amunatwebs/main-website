// Single place for business details. Edit these before going live.
export const site = {
  name: "Amunat Webs",
  url: "https://amunat.com",
  title: "Amunat Webs — Crafting Digital Experiences That Matter",
  description:
    "Amunat Webs designs and develops websites, online stores and digital brands that help ambitious businesses grow.",
  // Studio contact details (shown in the footer and mobile menu).
  email: "amunatwebs@gmail.com", // shown on the site
  // Contact-form delivery (SnapItForms → Web3Forms fallback) is configured in src/lib/forms/providers.ts.
  phone: "9995199521",
  location: "G8, Galaxy Greens, Rajagiri Valley, Chittetukara, Kochi",
  year: 2026,
  social: [
    { name: "Instagram", href: "https://www.instagram.com/" },
    { name: "LinkedIn", href: "https://www.linkedin.com/" },
    { name: "Behance", href: "https://www.behance.net/" },
    { name: "Dribbble", href: "https://dribbble.com/" },
  ],
  nav: [
    { label: "Work", href: "#work" },
    { label: "Services", href: "#services" },
    { label: "About", href: "#about" },
    { label: "Process", href: "#process" },
    { label: "Contact", href: "#contact" },
  ],
} as const;

export type SocialName = (typeof site.social)[number]["name"];
