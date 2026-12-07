import { site, type SocialName } from "@/lib/site";

const socialPaths: Record<SocialName, React.ReactNode> = {
  Instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  LinkedIn: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M8 10.5v6M8 7.5v.5M12 16.5v-6M12 13c0-1.7 1.3-2.5 2.6-2.5 1.5 0 2.4 1 2.4 2.8v3.2" />
    </>
  ),
  Behance: (
    <path d="M2.5 7h6.2a2.6 2.6 0 0 1 0 5.2H2.5zM2.5 12.2h6.8a2.8 2.8 0 0 1 0 5.6H2.5zM2.5 7v10.8M15 9h6M15.2 13.2a3 3 0 0 0 5.8.6 3 3 0 1 0-3.2-3.3c-.9 1-.8 2.6.2 3.6" />
  ),
  Dribbble: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 9.5c4 1.2 7.5.6 10.5-2.8M5.2 19c3-4.5 6.5-6.2 13.3-5.2M9.5 3.4c1.8 4 2.6 8 2.4 13.2M18.4 5.6c-2 2.6-4.7 5.4-8.8 6.6" />
    </>
  ),
};

export function SocialLinks({ wrap }: { wrap?: "li" }) {
  return site.social.map((s) => {
    const a = (
      <a className="soc" href={s.href} aria-label={s.name} title={s.name} target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {socialPaths[s.name]}
        </svg>
      </a>
    );
    return wrap ? <li key={s.name}>{a}</li> : <span key={s.name}>{a}</span>;
  });
}

export const stageIcons: Record<string, React.ReactNode> = {
  discover: (
    <>
      <circle cx="21" cy="21" r="12" />
      <path d="M30 30l10 10" />
    </>
  ),
  design: (
    <>
      <rect x="8" y="10" width="32" height="26" rx="4" />
      <path d="M8 18h32M16 28h10" />
    </>
  ),
  develop: <path d="M18 16L8 24l10 8M30 16l10 8-10 8M27 12l-6 24" />,
  launch: <path d="M12 36L36 12M20 12h16v16" />,
};
