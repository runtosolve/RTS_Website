import { classNames } from "@/lib/classNames";
import { site } from "@/data/site";
import { Logo } from "@/components/ui/Logo";
import { useScrolled } from "@/hooks/useScrolled";
import { handleAnchorClick } from "@/lib/scrollToSection";

// Header with the logo only (the Services / About menu and the theme toggle were removed).
export function Navbar() {
  const scrolled = useScrolled(24);

  return (
    <header
      className={classNames(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled ? "border-b border-line bg-surface/85 shadow-soft backdrop-blur-md" : "bg-transparent"
      )}
    >
      <nav aria-label="Primary" className="container-px flex h-[4.75rem] items-center sm:h-[5.25rem] lg:h-24">
        <a
          href="#top"
          aria-label={`${site.name} — back to top`}
          onClick={(e) => handleAnchorClick(e, "#top")}
          className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2"
        >
          <Logo />
        </a>
      </nav>
    </header>
  );
}
