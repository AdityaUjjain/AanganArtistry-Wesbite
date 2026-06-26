import Image from "next/image";
import Link from "next/link";

export function Logo({ inverse = false, iconOnly = false }: { inverse?: boolean; iconOnly?: boolean }) {
  return (
    <Link className={`logo ${inverse ? "logo--inverse" : ""} ${iconOnly ? "logo--icon-only" : ""}`} href="/" aria-label={iconOnly ? "Aangan Artistry home" : undefined}>
      <Image src="/assets/logo.png" alt="" width={44} height={44} priority />
      {!iconOnly && <span>
        <strong>Aangan</strong>
        <small>Artistry</small>
      </span>}
    </Link>
  );
}
