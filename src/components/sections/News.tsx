import { Section } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";
import { news } from "@/data/site";

export function News() {
  return (
    <Section
      id="news"
      eyebrow="Recent News & Insight"
    >
      <ul className="grid gap-6 md:grid-cols-2">
        {news.map((item, i) => (
          <Reveal as="li" key={item.title} delay={i * 0.1} className="h-full">
            <Card>
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-accent-500 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                  {item.tag}
                </span>
              </div>
              <h3 className="mt-4 text-xl font-semibold leading-snug text-heading">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {item.description}
              </p>
            </Card>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
