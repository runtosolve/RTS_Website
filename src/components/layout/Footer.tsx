import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { site, socials } from "@/data/site";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-brand-900 text-brand-100">
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-[2fr_1fr]">
          <div className="max-w-sm">
            <Logo light />
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Connect
            </h3>
            <a
              href={`mailto:${site.email}`}
              className="mt-4 inline-block text-sm text-brand-200 transition-colors hover:text-white link-underline"
            >
              {site.email}
            </a>
            <div className="mt-5 flex gap-3">
              {socials.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={
                    href.startsWith("http")
                      ? `${label} (opens in a new tab)`
                      : label
                  }
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="group grid h-12 w-12 place-items-center rounded-2xl border border-white/15 bg-white/10 text-white shadow-[0_10px_24px_-12px_rgba(0,0,0,0.55)] transition-all duration-300 hover:-translate-y-1 hover:border-accent-400/60 hover:bg-accent-500 hover:shadow-[0_14px_30px_-12px_rgba(249,115,22,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400"
                >
                  <Icon size={20} aria-hidden="true" className="transition-transform duration-300 group-hover:scale-110" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-brand-300 sm:flex-row">
          <p>
            © {year} {site.legalName}. All rights reserved.
          </p>
        </div>
      </Container>
    </footer>
  );
}
