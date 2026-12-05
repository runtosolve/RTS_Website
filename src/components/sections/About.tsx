import { CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { about } from "@/data/site";

const cardHover = {
  whileHover: { y: -8, scale: 1.02 },
  transition: { type: "spring" as const, stiffness: 300, damping: 22 },
};

export function About() {
  return (
    <Section
      id="about"
      title={about.title}
      className="bg-surface-2"
    >
      <div className="mx-auto max-w-3xl">
        <Reveal className="h-full">
          <motion.div
            {...cardHover}
            className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-card p-7 shadow-soft transition-[border-color,box-shadow] duration-300 hover:border-brand-400/50 hover:shadow-card sm:p-8"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-brand-500/10 blur-3xl transition-all duration-500 group-hover:bg-accent-500/15"
            />

            <ul className="relative space-y-3">
              {about.points.map((point, index) => (
                <motion.li
                  key={point}
                  className="flex gap-3 text-sm leading-relaxed text-body transition-transform duration-300 group-hover:translate-x-0.5 sm:text-base"
                  style={{ transitionDelay: `${index * 40}ms` }}
                >
                  <CheckCircle2
                    size={20}
                    className="mt-0.5 shrink-0 text-accent-500 transition-transform duration-300 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <span className="transition-colors duration-300 group-hover:text-heading">
                    {point}
                  </span>
                </motion.li>
              ))}
            </ul>

          </motion.div>
        </Reveal>

      </div>
    </Section>
  );
}
