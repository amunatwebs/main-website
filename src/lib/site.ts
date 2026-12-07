// Single place for business details. Edit these before going live.
export const site = {
  name: "Amunat Webs",
  url: "https://amunat.com",
  title: "Amunat Webs — Crafting Digital Experiences That Matter",
  description:
    "Amunat Webs designs and develops websites, online stores and digital brands that help ambitious businesses grow.",
  // PLACEHOLDERS — replace with the real studio details.
  email: "amunatwebs@gmail.com", // shown on the site
  // Contact-form delivery (SnapItForms → Web3Forms fallback) is configured in src/lib/forms/providers.ts.
  phone: "[INSERT BUSINESS PHONE]",
  location: "[INSERT BUSINESS LOCATION]",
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
