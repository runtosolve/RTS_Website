import { useCallback, useState } from "react";
import { track } from "@vercel/analytics";
import { ExternalLink, Play } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";
import { Dialog } from "@/components/ui/Dialog";
import { news } from "@/data/site";

type NewsItem = (typeof news)[number];

export function News() {
  const [playing, setPlaying] = useState<NewsItem | null>(null);
  const close = useCallback(() => setPlaying(null), []);
  const video = playing?.video;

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

              {item.video && (
                <div className="mt-auto pt-6">
                  <button
                    type="button"
                    onClick={() => {
                      track("podcast_play", { from: "news" });
                      setPlaying(item);
                    }}
                    aria-haspopup="dialog"
                    aria-label={`${item.video.cta}: ${item.title} (opens a video player)`}
                    className="group/play inline-flex min-h-11 items-center gap-3 rounded-full bg-gradient-to-br from-accent-400 to-accent-600 py-2 pl-2 pr-5 text-sm font-semibold text-white shadow-glow transition-all duration-300 hover:-translate-y-0.5 hover:from-accent-500 hover:to-accent-700 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 active:translate-y-0 active:scale-[0.98] [--tw-ring-offset-color:rgb(var(--card))]"
                  >
                    <span className="relative grid h-8 w-8 place-items-center rounded-full bg-white text-accent-600 transition-transform duration-300 group-hover/play:scale-110">
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-white/60 motion-safe:animate-ping [animation-duration:2.4s]"
                      />
                      <Play size={14} className="relative ml-0.5 fill-current" aria-hidden="true" focusable="false" />
                    </span>
                    {item.video.cta}
                  </button>
                </div>
              )}
            </Card>
          </Reveal>
        ))}
      </ul>

      <Dialog
        open={!!playing}
        onClose={close}
        title={playing?.title ?? ""}
        subtitle={video?.host}
        description="Video player. Press Escape to close."
        className="!max-w-3xl"
        leading={
          playing && (
            <span className="rounded-full bg-accent-500 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
              {playing.tag}
            </span>
          )
        }
      >
        {video && (
          <>
            <div className="mt-6 aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-card ring-1 ring-line">
              <iframe
                title={playing?.title}
                src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                className="h-full w-full border-0"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
            <a
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition-colors hover:text-accent-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-brand-300 dark:hover:text-accent-300"
            >
              Watch on YouTube
              <ExternalLink size={14} aria-hidden="true" focusable="false" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </>
        )}
      </Dialog>
    </Section>
  );
}
