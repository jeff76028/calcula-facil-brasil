import { Link } from "@tanstack/react-router";

/** Símbolo Conta Gênio: balão de ideia (gênio) com sinal de igual (solução) e faísca âmbar. */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <span className={`relative grid shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-card ${className}`}>
      <svg viewBox="0 0 32 32" className="h-[72%] w-[72%]" fill="none" aria-hidden="true">
        <path d="M16 4.5a9 9 0 0 0-5.2 16.35c.7.5 1.2 1.3 1.2 2.15v.5h8v-.5c0-.85.5-1.65 1.2-2.15A9 9 0 0 0 16 4.5Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M13 27.5h6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M12.5 11.5h7M12.5 15.5h7" stroke="var(--color-teal)" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="25" cy="6.5" r="2.4" fill="var(--color-accent)" />
      </svg>
    </span>
  );
}

export function Logo({ showSlogan = false }: { showSlogan?: boolean }) {
  return (
    <Link to="/" className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" aria-label="Conta Gênio — página inicial">
      <LogoMark />
      <span className="min-w-0 leading-none">
        <span className="block font-display text-xl font-extrabold tracking-tight text-primary">
          Conta<span className="text-teal-strong">Gênio</span>
        </span>
        {showSlogan && (
          <span className="mt-1 hidden truncate text-[11px] font-medium text-muted-foreground xl:block">
            Simplifique suas contas. Resolva seu dia.
          </span>
        )}
      </span>
    </Link>
  );
}
