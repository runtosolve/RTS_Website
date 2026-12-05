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
        <Card interactive={false} className="!p-0">
          <div className="grid gap-8 p-8 sm:p-10 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
            <div>
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-500/10 text-brand-600">
                  <Database size={24} aria-hidden="true" />
                </span>
                <h2 className="font-display text-2xl font-bold text-heading sm:text-3xl">EngineerWithData</h2>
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
