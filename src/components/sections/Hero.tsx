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
          "absolute -left-24 -top-20 h-[28rem] lg:top-[-10%] w-[28rem] rounded-full bg-brand-900/10 blur-[110px] dark:bg-brand-400/20",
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
          "absolute top-[44rem] left-1/3 lg:bottom-[-12%] lg:top-auto h-[22rem] w-[40rem] rounded-full bg-brand-400/15 blur-[130px] dark:bg-brand-400/25",
          animate && "hero-ambient"
        )}
      />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/[0.04] to-transparent dark:from-black/25" />
    </div>
  );
}

const HERO_BOX =
  "lg:min-h-[calc(72vh-var(--header-offset)-5rem)] lg:supports-[height:100svh]:min-h-[calc(72svh-var(--header-offset)-5rem)]";

export function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="top"
      className="relative isolate flex min-h-[72vh] items-center overflow-hidden bg-brand-50 supports-[height:100svh]:min-h-[72svh] dark:bg-[#10203c]"
      aria-label="Introduction"
    >
      <HeroAmbientBackdrop animate={!reduceMotion} />

      <Container className="relative z-10 w-full pt-[var(--header-offset)] pb-10 md:pb-16 lg:pb-20">
        {/* below lg: text, then the animation; lg+: text column = headline width, the animation takes all the rest */}
        <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[max-content_minmax(0,1fr)] lg:items-start lg:gap-6 xl:gap-8">
          {/* CSS entrance (not framer-motion) so the prerendered headline paints before the JavaScript arrives.
              On lg+ the text sits in a box as tall as the hero's minimum height, centred in it, so it stays at its
              original height whatever the animation's height is. */}
          <div className={classNames("relative z-10 max-w-2xl lg:flex lg:max-w-none lg:flex-col lg:justify-center", HERO_BOX)}>
            <h1 className="hero-rise max-w-4xl text-[2rem] font-extrabold leading-[1.12] text-heading text-balance sm:text-4xl sm:leading-[1.05] md:text-5xl lg:text-[3.1rem] xl:text-[3.65rem] 2xl:text-[4rem]">
              <span className="bg-gradient-to-r from-accent-700 to-accent-600 bg-clip-text pb-[0.2em] text-transparent dark:from-accent-300 dark:to-accent-400 lg:-mb-[0.2em] lg:block">
                Engineering insight
              </span>{" "}
              <span className="lg:block">to perform and grow</span>
            </h1>

            <p className="hero-rise hero-rise-2 mt-6 max-w-2xl text-lg leading-relaxed text-body sm:text-xl lg:w-0 lg:min-w-full">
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

          <SimBackdrop animate={!reduceMotion} className={classNames("sim-bleed hero-rise hero-rise-2 w-full lg:w-auto", HERO_BOX)} />
        </div>
      </Container>
    </section>
  );
}
