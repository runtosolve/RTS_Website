import { useCallback, useState, type ReactNode } from "react";
import { track } from "@vercel/analytics";
import { CheckCircle2 } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { offerings } from "@/data/site";
import type { Offering, OfferingTheme } from "@/data/site";
import { classNames } from "@/lib/classNames";

/** Package names ("LDPM.jl") link to their repository under github.com/runtosolve. */
function withPackageLinks(text: string): ReactNode {
  return text.split(/(\b\w+\.jl\b)/).map((part, i) =>
    i % 2 ? (
      <a
        key={part}
        href={`https://github.com/runtosolve/${part}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${part} on GitHub (opens in a new tab)`}
        onClick={() => track("github_click", { from: "panel", package: part })}
        className="rounded-sm font-medium text-accent-700 underline underline-offset-2 hover:text-accent-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-accent-400 dark:hover:text-accent-300"
      >
        {part}
      </a>
    ) : (
      part
    )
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
  data: {
    icon: "border border-accent-500/35 bg-gradient-to-br from-accent-500/10 to-brand-500/10 text-accent-600 ring-1 ring-inset ring-accent-500/10 dark:border-accent-400/35 dark:text-accent-200",
    iconHover:
      "group-hover:scale-110 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-accent-500 group-hover:to-brand-600 group-hover:text-white group-hover:shadow-glow group-hover:ring-accent-400/30",
    bar: "group-hover:from-accent-500 group-hover:to-brand-500",
    cardGlow: "dark:group-hover:border-accent-400/30",
    dialogBar: "from-accent-500 via-brand-500 to-brand-700",
    dialogGlow: "bg-accent-500/15",
    dialogIcon: "from-accent-500 to-brand-700",
    pill: "border-accent-500/25 bg-accent-500/10 text-accent-800 dark:border-accent-400/30 dark:bg-accent-500/15 dark:text-accent-200",
  },
};

export function WhatWeOffer() {
  const [activeOffering, setActiveOffering] = useState<Offering | null>(null);
  const closeOffering = useCallback(() => setActiveOffering(null), []);

  return (
    <>
      <Section
        id="what-we-offer"
        className="relative z-[1] border-t border-line bg-surface shadow-[0_-18px_50px_-28px_rgba(15,34,63,0.22)] !pt-10 sm:!pt-12 lg:!pt-14 dark:bg-[#15263f] dark:shadow-[0_-28px_70px_-24px_rgba(0,0,0,0.7)]"
      >
        <ul className="flex flex-wrap justify-center gap-5 sm:gap-6 xl:gap-5">
          {offerings.map((offering, i) => {
            const theme = offeringThemes[offering.theme];
            const Icon = offering.icon;
            const dialogId = `offering-dialog-${offering.theme}`;

            return (
              <Reveal as="li" key={offering.title} delay={i * 0.08} className="w-full sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)] xl:w-[calc((100%-5rem)/5)]">
                <article className="h-full" aria-labelledby={`offering-${offering.theme}-title`}>
                  <Card
                    prominent
                    className={classNames("flex h-full flex-col p-6 sm:p-7 xl:!p-5", theme.cardGlow)}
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

                    {offering.tagline && (
                      <p className="mt-5 text-xs font-semibold uppercase leading-snug tracking-[0.12em] text-muted transition-colors duration-300 group-hover:text-accent-700 dark:group-hover:text-accent-300">
                        {offering.tagline}
                      </p>
                    )}

                    <h3
                      id={`offering-${offering.theme}-title`}
                      className={classNames(offering.tagline ? "mt-2" : "mt-5", "text-lg font-semibold text-heading transition-colors duration-300 group-hover:text-brand-600 sm:text-xl dark:group-hover:text-brand-200")}
                    >
                      {/* the button's ::after covers the whole card, so a click anywhere opens the panel */}
                      <button
                        type="button"
                        className="text-left after:absolute after:-inset-7 after:z-10 after:rounded-3xl after:content-[''] focus-visible:outline-none focus-visible:underline focus-visible:decoration-accent-500 focus-visible:decoration-2 focus-visible:underline-offset-4"
                        aria-haspopup="dialog"
                        aria-expanded={activeOffering?.theme === offering.theme}
                        aria-controls={dialogId}
                        aria-label={`Learn more about ${offering.title}`}
                        onClick={() => setActiveOffering(offering)}
                      >
                        {offering.title}
                      </button>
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
                    <PanelText offering={offering} />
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

/** The panel's text, kept in the page's HTML so search engines can read it before a card is opened. */
function PanelText({ offering }: { offering: Offering }) {
  const list = (items: string[] = []) =>
    items.length > 0 && (
      <ul>
        {items.map((item) => (
          <li key={item}>{withPackageLinks(item)}</li>
        ))}
      </ul>
    );
  return (
    <div hidden>
      {offering.intro && <p>{offering.intro}</p>}
      {list(offering.introItems)}
      {offering.sections.map((section) => (
        <div key={section.title}>
          <h4>{section.title}</h4>
          {section.link && <a href={section.link.href}>{section.link.label}</a>}
          {list(section.items)}
        </div>
      ))}
    </div>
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
  const dialogSubtitle =
    offering.tagline === offering.sections[0]?.title
      ? undefined
      : offering.tagline;

  return (
    <Dialog
      open
      onClose={onClose}
      title={offering.title}
      subtitle={dialogSubtitle}
      description={offering.description}
      accentBarClassName={theme.dialogBar}
      glowClassName={theme.dialogGlow}
      className="max-w-2xl"
      id={dialogId}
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
      <p className="mt-4 text-sm leading-relaxed break-words text-justify hyphens-auto text-body sm:text-[0.9375rem]">
        {offering.intro ?? offering.description}
      </p>

      {offering.introItems && offering.introItems.length > 0 && (
        <BulletList items={offering.introItems} className="mt-3" />
      )}

      {offering.lead && offering.lead.length > 0 && (
        <div className="mt-3 space-y-2">
          {offering.lead.map((paragraph, index) => (
            <p
              key={`${dialogId}-lead-${index}`}
              className="text-sm leading-relaxed break-words text-justify hyphens-auto text-body sm:text-[0.9375rem]"
            >
              {paragraph}
            </p>
          ))}
        </div>
      )}

      <div className="mt-5 space-y-5 empty:hidden">
        {offering.sections.map((section, sectionIndex) => {
          const sectionHeadingId = `${dialogId}-section-${sectionIndex}-${slugify(section.title)}`;

          return (
            <section key={sectionHeadingId} aria-labelledby={sectionHeadingId}>
              <h3
                id={sectionHeadingId}
                className="text-left text-xs font-semibold uppercase tracking-wider text-heading"
              >
                {section.title}
              </h3>

              {section.link && (
                <a
                  href={section.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${section.link.label} (opens in a new tab)`}
                  onClick={() => track("ewd_click", { from: "data-pillar" })}
                  className="mt-2 inline-flex items-center gap-3 rounded-lg text-base font-semibold text-accent-700 underline underline-offset-4 hover:text-accent-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-accent-400 dark:hover:text-accent-300"
                >
                  <img src={section.link.logo} alt="" className="h-14 w-auto" />
                  {section.link.label}
                </a>
              )}

              {section.paragraphs?.map((paragraph, index) => (
                <p
                  key={`${sectionHeadingId}-p-${index}`}
                  className="mt-1.5 text-sm leading-relaxed break-words text-justify hyphens-auto text-body sm:text-[0.9375rem]"
                >
                  {paragraph}
                </p>
              ))}

              {section.chips && section.chips.length > 0 && (
                <ChipList
                  chips={section.chips}
                  pillClassName={theme.pill}
                  className="mt-2"
                  label={`${section.title} tags`}
                />
              )}

              {section.items && section.items.length > 0 && (
                <BulletList items={section.items} className="mt-2" />
              )}
            </section>
          );
        })}
      </div>

      <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button
          type="button"
          variant="ghost"
          className="min-w-[8.5rem] px-8 sm:min-w-[10rem] sm:px-10"
          onClick={onClose}
        >
          Close
        </Button>
      </div>
    </Dialog>
  );
}

function BulletList({
  items,
  className,
}: {
  items: string[];
  className?: string;
}) {
  return (
    <ul role="list" className={classNames("space-y-1.5", className)}>
      {items.map((item, index) => (
        <li
          key={`${index}-${item}`}
          className="flex gap-2.5 text-left text-sm leading-relaxed text-body"
        >
          <CheckCircle2
            size={18}
            className="mt-0.5 shrink-0 text-accent-500"
            aria-hidden="true"
            focusable="false"
          />
          <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
            {withPackageLinks(item)}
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
  label,
}: {
  chips: string[];
  pillClassName: string;
  className?: string;
  label: string;
}) {
  return (
    <ul
      role="list"
      className={classNames("flex flex-wrap justify-start gap-1.5", className)}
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
