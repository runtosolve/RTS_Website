import { ArrowRight, Database } from "lucide-react";
import { track } from "@vercel/analytics";
import { Section } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";
import { LinkButton } from "@/components/ui/Button";

const DATASETS = [
  "600+ cold-formed steel column tests",
  "Cold-formed steel coupon database",
  "Fastener connection load–deformation tests",
  "Measured member imperfections",
  "Purlin pressure-box tests",
  "Shear connector push-out tests",
];

// Featured initiative: EngineerWithData, the open structural test data working group.
export function Highlight() {
  return (
    <Section id="highlight" eyebrow="Highlight">
      <Reveal>
        <Card className="!p-0 hover:!border-accent-500/40">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-500/0 via-transparent to-accent-500/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-hover:from-brand-500/[0.05] group-hover:to-accent-500/[0.08]"
          />
          <div className="relative grid gap-8 p-8 sm:p-10 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
            <div>
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-500/10 text-brand-600 transition-colors duration-300 group-hover:bg-accent-500/15 group-hover:text-accent-600 dark:text-brand-300 dark:group-hover:text-accent-300">
                  <Database size={24} aria-hidden="true" />
                </span>
                <h2 className="font-display text-2xl font-bold text-heading transition-colors duration-300 group-hover:text-brand-600 sm:text-3xl dark:group-hover:text-brand-200">
                  EngineerWithData
                </h2>
              </div>
              <p className="mt-5 text-lg leading-relaxed text-body">
                Open data for structural engineering. RunToSolve supports EngineerWithData, an open working group of
                practitioners, researchers and students that collects, curates and freely shares structural test data,
                so engineers can build better, more reliable data-driven design models.
              </p>
              <div className="mt-7">
                <LinkButton
                  href="https://engineerwithdata.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                  size="lg"
                  aria-label="Visit engineerwithdata.org (opens in a new tab)"
                  onClick={() => track("ewd_click", { from: "highlight" })}
                >
                  Visit engineerwithdata.org
                  <ArrowRight size={18} aria-hidden="true" />
                </LinkButton>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-surface/60 p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Open databases (CC BY 4.0)</p>
              <ul className="mt-4 space-y-2.5">
                {DATASETS.map((d) => (
                  <li key={d} className="flex gap-2.5 text-sm text-body">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500" aria-hidden="true" />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      </Reveal>
    </Section>
  );
}
