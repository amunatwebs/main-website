import Image from "next/image";
import logo from "../../public/logo.png";

// Static import → Next knows the size, serves an optimised WebP/AVIF and avoids layout shift.
export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <a href="#top" className="logo" aria-label="Amunat Webs home" onClick={onClick}>
      <Image className="logo-img" src={logo} alt="" width={54} height={54} loading="eager" aria-hidden="true" />
      AMUNAT WEBS
    </a>
  );
}
