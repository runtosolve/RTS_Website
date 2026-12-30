import { classNames } from "@/lib/classNames";
import { site } from "@/data/site";
import logoColor from "@/assets/runtosolve-logo-color.svg";
import logoWhite from "@/assets/runtosolve-logo-white.svg";

type LogoProps = {
  className?: string;
  light?: boolean;
  withTagline?: boolean;
};

const size =
  "h-[2.1rem] w-auto select-none sm:h-[2.75rem] lg:h-[3rem] xl:h-[3.5rem]";

export function Logo({ className, light = false, withTagline = false }: LogoProps) {
  const image = (src: string, visibility = "") => (
    <img
      src={src}
      alt={`${site.legalName} logo`}
      width={317}
      height={56}
      className={classNames(size, visibility)}
    />
  );
  return (
    <span className={classNames("inline-flex flex-col items-start", className)}>
      {light ? (
        image(logoWhite)
      ) : (
        <>
          {image(logoColor, "dark:hidden")}
          {image(logoWhite, "hidden dark:block")}
        </>
      )}
      {withTagline && (
        <span
          className={classNames(
            "mt-1 text-xs font-medium tracking-wide",
            light ? "text-white/70" : "text-muted"
          )}
        >
          {site.tagline}
        </span>
      )}
    </span>
  );
}
