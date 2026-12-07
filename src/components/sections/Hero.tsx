import { track } from "@vercel/analytics";
import { useReducedMotion } from "framer-motion";
import { ArrowRight, Github } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { hero } from "@/data/site";
import { classNames } from "@/lib/classNames";
import { SimBackdrop } from "@/components/ui/SimBackdrop";

function HeroAmbientBackdrop({ animate }: { animate: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <div
        className={classNames(
          "absolute -left-24 top-[-10%] h-[28rem] w-[28rem] rounded-full bg-brand-900/10 blur-[110px] dark:bg-brand-400/20",
          animate && "hero-ambient"
        )}
      />
      <div
        className={classNames(
          "absolute -right-16 top-8 h-[26rem] w-[26rem] rounded-full bg-accent-500/20 blur-[120px] dark:bg-accent-500/25",
          animate && "hero-ambient hero-ambient-delayed"
        )}
      />
      <div
        className={classNames(
          "absolute bottom-[-12%] left-1/3 h-[22rem] w-[40rem] rounded-full bg-brand-400/15 blur-[130px] dark:bg-brand-400/25",
          animate && "hero-ambient"
        )}
      />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/[0.04] to-transparent dark:from-black/25" />
    </div>
  );
}

export function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="top"
      className="relative isolate flex min-h-[72vh] items-center overflow-hidden bg-brand-50 supports-[height:100svh]:min-h-[72svh] dark:bg-[#10203c]"
      aria-label="Introduction"
    >
      <HeroAmbientBackdrop animate={!reduceMotion} />
      <SimBackdrop animate={!reduceMotion} className="z-[1] inset-x-0 bottom-0 h-[16rem] md:inset-0 md:h-auto" />

      <Container className="relative z-10 w-full pt-[var(--header-offset)] pb-[17rem] md:pb-20">
        {/* CSS entrance (not framer-motion) so the prerendered headline paints before the JavaScript arrives */}
        <div
          className="max-w-[calc(60rem+10px)] xl:max-w-[calc(68rem+10px)]"
        >
          <h1
            className="hero-rise max-w-4xl text-[2rem] font-extrabold leading-[1.12] text-heading text-balance sm:text-4xl sm:leading-[1.05] md:text-5xl lg:text-[3.65rem] xl:text-[4rem]"
          >
            <span className="bg-gradient-to-r from-accent-700 to-accent-600 bg-clip-text text-transparent dark:from-accent-300 dark:to-accent-400">
              Engineering insight
            </span>{" "}
            to perform and grow
          </h1>

          <p
            className="hero-rise hero-rise-2 mt-6 max-w-2xl text-lg leading-relaxed text-body sm:text-xl"
          >
            {hero.subtitle}
          </p>

          <div className="hero-rise hero-rise-3 mt-8">
            <LinkButton
              href="https://github.com/runtosolve"
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              size="lg"
              aria-label="Explore our tools on GitHub (opens in a new tab)"
              onClick={() => track("github_click", { from: "hero" })}
            >
              <Github size={20} aria-hidden="true" />
              Explore our tools on GitHub
              <ArrowRight size={18} aria-hidden="true" className="transition-transform duration-300 group-hover/btn:translate-x-0.5" />
            </LinkButton>
          </div>
        </div>
      </Container>
    </section>
  );
}
