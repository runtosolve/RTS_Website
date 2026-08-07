import { useCallback, useState, type ReactNode } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { offerings } from "@/data/site";
import type { Offering, OfferingTheme } from "@/data/site";
import { navigateToSection } from "@/lib/scrollToSection";
import { classNames } from "@/lib/classNames";

/** Turn "apps.runtosolve.com" into an accent-colored external link. */
function withAppsLink(text: string): ReactNode {
  const host = "apps.runtosolve.com";
  const at = text.indexOf(host);
  if (at === -1) return text;
  return (
    <>
      {text.slice(0, at)}
      <a
        href="http://apps.runtosolve.com"
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-accent-500 underline underline-offset-2 hover:text-accent-600"
      >
        {host}
      </a>
      {text.slice(at + host.length)}
    </>
  );
}

const offeringThemes: Record<
  OfferingTheme,
  {
    icon: string;
    iconHover: string;
    bar: string;
    cardGlow: string;
    dialogBar: string;
    dialogGlow: string;
    dialogIcon: string;
    pill: string;
  }
> = {
  software: {
    icon: "border border-brand-500/40 bg-brand-500/10 text-brand-600 ring-1 ring-inset ring-brand-500/15 dark:border-brand-400/45 dark:bg-brand-500/15 dark:text-brand-300",
    iconHover:
      "group-hover:scale-110 group-hover:border-brand-500 group-hover:bg-brand-600 group-hover:text-white group-hover:shadow-[0_8px_30px_-8px_rgba(45,93,168,0.55)] group-hover:ring-brand-400/40",
    bar: "group-hover:from-brand-500 group-hover:to-brand-400",
    cardGlow: "dark:group-hover:border-brand-400/35",
    dialogBar: "from-brand-600 via-brand-500 to-brand-400",
    dialogGlow: "bg-brand-500/20",
    dialogIcon: "from-brand-600 to-brand-800",
    pill: "border-brand-500/25 bg-brand-500/10 text-brand-700 dark:border-brand-400/30 dark:bg-brand-500/15 dark:text-brand-200",
  },
  simulation: {
    icon: "border border-accent-500/40 bg-accent-500/10 text-accent-600 ring-1 ring-inset ring-accent-500/15 dark:border-accent-400/45 dark:bg-accent-500/15 dark:text-accent-300",
    iconHover:
      "group-hover:scale-110 group-hover:border-accent-500 group-hover:bg-accent-500 group-hover:text-white group-hover:shadow-glow group-hover:ring-accent-400/40",
    bar: "group-hover:from-accent-500 group-hover:to-accent-300",
    cardGlow: "dark:group-hover:border-accent-500/35",
    dialogBar: "from-accent-600 via-accent-500 to-accent-300",
    dialogGlow: "bg-accent-500/20",
    dialogIcon: "from-accent-500 to-accent-700",
    pill: "border-accent-500/30 bg-accent-500/10 text-accent-800 dark:border-accent-400/35 dark:bg-accent-500/15 dark:text-accent-200",
  },
  design: {
    icon: "border border-brand-500/35 bg-gradient-to-br from-brand-500/10 to-accent-500/10 text-brand-600 ring-1 ring-inset ring-brand-500/10 dark:border-brand-400/35 dark:text-brand-200",
    iconHover:
      "group-hover:scale-110 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-brand-500 group-hover:to-accent-500 group-hover:text-white group-hover:shadow-glow group-hover:ring-accent-400/30",
    bar: "group-hover:from-brand-500 group-hover:via-brand-400 group-hover:to-accent-500",
    cardGlow: "dark:group-hover:border-brand-400/30",
    dialogBar: "from-brand-600 via-brand-500 to-accent-500",
    dialogGlow: "bg-brand-500/15",
    dialogIcon: "from-brand-600 to-accent-600",
    pill: "border-line bg-surface-2 text-body dark:border-white/15 dark:bg-white/10 dark:text-brand-100",
  },
  research: {
    icon: "border border-brand-800/25 bg-brand-900/5 text-brand-800 ring-1 ring-inset ring-brand-900/10 dark:border-white/25 dark:bg-white/10 dark:text-brand-100",
    iconHover:
      "group-hover:scale-110 group-hover:border-brand-900 group-hover:bg-brand-900 group-hover:text-white group-hover:ring-brand-700/40 dark:group-hover:border-brand-500 dark:group-hover:bg-brand-700",
    bar: "group-hover:from-brand-800 group-hover:to-accent-500",
    cardGlow: "dark:group-hover:border-brand-300/25",
    dialogBar: "from-brand-900 via-brand-700 to-accent-500",
    dialogGlow: "bg-brand-700/20",
    dialogIcon: "from-brand-800 to-brand-950",
    pill: "border-brand-800/15 bg-brand-900/5 text-brand-800 dark:border-white/15 dark:bg-white/10 dark:text-brand-100",
  },
};

export function WhatWeOffer() {
  const [activeOffering, setActiveOffering] = useState<Offering | null>(null);
  const closeOffering = useCallback(() => setActiveOffering(null), []);

  return (
    <>
      <Section
        id="what-we-offer"
        eyebrow="What We Offer"
        title="Dedicated engineering solutions"
        description="Software, simulation, design, and research — the four pillars we bring to every steel construction challenge."
      >
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {offerings.map((offering, i) => {
            const theme = offeringThemes[offering.theme];
            const Icon = offering.icon;
            const dialogId = `offering-dialog-${offering.theme}`;

            return (
              <Reveal as="li" key={offering.title} delay={i * 0.08} className="h-full">
                <article className="h-full" aria-labelledby={`offering-${offering.theme}-title`}>
                  <Card
                    prominent
                    className={classNames("flex h-full flex-col p-6 sm:p-7", theme.cardGlow)}
                  >
                    <span
                      className={classNames(
                        "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-all duration-300",
                        theme.icon,
                        theme.iconHover
                      )}
                    >
                      <Icon size={24} aria-hidden="true" focusable="false" />
                    </span>

                    <p className="mt-5 text-xs font-semibold uppercase leading-snug tracking-[0.12em] text-muted transition-colors duration-300 group-hover:text-accent-600 dark:group-hover:text-accent-300">
                      {offering.tagline}
                    </p>

                    <h3
                      id={`offering-${offering.theme}-title`}
                      className="mt-2 text-lg font-semibold text-heading transition-colors duration-300 group-hover:text-brand-600 sm:text-xl dark:group-hover:text-brand-200"
                    >
                      {offering.title}
                    </h3>

                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted transition-colors duration-300 group-hover:text-body">
                      {offering.description}
                    </p>

                    <span
                      aria-hidden="true"
                      className={classNames(
                        "mt-5 block h-1 w-10 rounded-full bg-line transition-all duration-300 group-hover:w-full group-hover:bg-gradient-to-r",
                        theme.bar
                      )}
                    />

                    <Button
                      type="button"
                      variant="ghost"
                      size="md"
                      className="mt-5 w-full justify-between px-4 opacity-90 transition-all duration-300 group-hover:border-accent-500/30 group-hover:bg-accent-500/10 group-hover:text-accent-600 group-hover:opacity-100 dark:group-hover:text-accent-300"
                      aria-haspopup="dialog"
                      aria-expanded={activeOffering?.theme === offering.theme}
                      aria-controls={dialogId}
                      aria-label={`Learn more about ${offering.title}`}
                      onClick={() => setActiveOffering(offering)}
                    >
                      <span>Explore {offering.title.toLowerCase()}</span>
                      <ArrowRight
                        size={16}
                        aria-hidden="true"
                        className="shrink-0 transition-transform duration-300 group-hover:translate-x-0.5"
                      />
                    </Button>
                  </Card>
                </article>
              </Reveal>
            );
          })}
        </ul>
      </Section>

      {activeOffering && (
        <OfferingDialog
          offering={activeOffering}
          dialogId={`offering-dialog-${activeOffering.theme}`}
          onClose={closeOffering}
        />
      )}
    </>
  );
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function OfferingDialog({
  offering,
  dialogId,
  onClose,
}: {
  offering: Offering;
  dialogId: string;
  onClose: () => void;
}) {
  const theme = offeringThemes[offering.theme];
  const Icon = offering.icon;
  const centered = offering.dialogAlign === "center";
  // Design tagline matches the first section heading — show it once as the section title.
  const dialogSubtitle =
    offering.tagline === offering.sections[0]?.title
      ? undefined
      : offering.tagline;

  const handleGetInTouch = () => {
    navigateToSection("#contact", onClose);
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={offering.title}
      subtitle={dialogSubtitle}
      description={offering.description}
      accentBarClassName={theme.dialogBar}
      glowClassName={theme.dialogGlow}
      className="max-w-2xl sm:max-w-2xl"
      id={dialogId}
      align={centered ? "center" : "start"}
      leading={
        <div
          aria-hidden="true"
          className={classNames(
            "inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-br text-white shadow-glow",
            theme.dialogIcon
          )}
        >
          <Icon size={28} aria-hidden="true" focusable="false" />
        </div>
      }
    >
      <p
        className={classNames(
          "mt-5 text-pretty text-sm leading-relaxed break-words text-body sm:text-base",
          centered && "mx-auto max-w-prose text-center"
        )}
      >
        {offering.intro ?? offering.description}
      </p>

      {offering.introItems && offering.introItems.length > 0 && (
        <BulletList items={offering.introItems} className="mt-5" centered={centered} />
      )}

      {offering.lead && offering.lead.length > 0 && (
        <div
          className={classNames(
            "mt-5 space-y-3",
            centered && "mx-auto max-w-prose text-center"
          )}
        >
          {offering.lead.map((paragraph, index) => (
            <p
              key={`${dialogId}-lead-${index}`}
              className="text-pretty text-sm leading-relaxed break-words text-body sm:text-base"
            >
              {paragraph}
            </p>
          ))}
        </div>
      )}

      <div className="mt-6 space-y-8 sm:space-y-9">
        {offering.sections.map((section, sectionIndex) => {
          const sectionHeadingId = `${dialogId}-section-${sectionIndex}-${slugify(section.title)}`;

          return (
            <section
              key={sectionHeadingId}
              aria-labelledby={sectionHeadingId}
              className={classNames(centered && "mx-auto max-w-prose")}
            >
              <h3
                id={sectionHeadingId}
                className={classNames(
                  "text-xs font-semibold uppercase tracking-wider text-heading",
                  centered && "text-center"
                )}
              >
                {section.title}
              </h3>

              {section.paragraphs?.map((paragraph, index) => (
                <p
                  key={`${sectionHeadingId}-p-${index}`}
                  className={classNames(
                    "mt-2 text-pretty text-sm leading-relaxed break-words text-body sm:text-base",
                    centered && "text-center"
                  )}
                >
                  {withAppsLink(paragraph)}
                </p>
              ))}

              {section.chips && section.chips.length > 0 && (
                <ChipList
                  chips={section.chips}
                  pillClassName={theme.pill}
                  className="mt-3"
                  centered={centered}
                  label={`${section.title} tags`}
                />
              )}

              {section.items && section.items.length > 0 && (
                <BulletList items={section.items} className="mt-3" centered={centered} />
              )}
            </section>
          );
        })}
      </div>

      <div
        className={classNames(
          "mt-8 flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap",
          centered ? "items-stretch sm:items-center sm:justify-center" : undefined
        )}
      >
        <Button type="button" variant="primary" onClick={handleGetInTouch}>
          Get in touch
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>
          Close
        </Button>
      </div>
    </Dialog>
  );
}

function BulletList({
  items,
  className,
  centered = false,
}: {
  items: string[];
  className?: string;
  centered?: boolean;
}) {
  return (
    <ul
      role="list"
      className={classNames(
        "space-y-2.5",
        centered && "mx-auto w-full max-w-prose",
        className
      )}
    >
      {items.map((item, index) => (
        <li
          key={`${index}-${item}`}
          className={classNames(
            "flex gap-3 text-sm leading-relaxed text-body",
            centered ? "mx-auto w-full max-w-md justify-center text-left sm:max-w-lg" : undefined
          )}
        >
          <CheckCircle2
            size={18}
            className="mt-0.5 shrink-0 text-accent-500"
            aria-hidden="true"
            focusable="false"
          />
          <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
            {withAppsLink(item)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function ChipList({
  chips,
  pillClassName,
  className,
  centered = false,
  label,
}: {
  chips: string[];
  pillClassName: string;
  className?: string;
  centered?: boolean;
  label: string;
}) {
  return (
    <ul
      role="list"
      className={classNames(
        "flex flex-wrap gap-2",
        centered && "justify-center",
        className
      )}
      aria-label={label}
    >
      {chips.map((chip) => (
        <li
          key={chip}
          className={classNames(
            "max-w-full rounded-full border px-3 py-1.5 text-xs font-medium leading-snug break-words [overflow-wrap:anywhere]",
            pillClassName
          )}
        >
          {chip}
        </li>
      ))}
    </ul>
  );
}
