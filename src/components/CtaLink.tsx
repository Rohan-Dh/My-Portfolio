import { lazy, Suspense, type AnchorHTMLAttributes } from "react";
import { useEnhance } from "@/hooks/use-enhance";
import { useTokens } from "@/hooks/use-tokens";
import ErrorBoundary from "./ErrorBoundary";

const StarBorder = lazy(() => import("./bits/StarBorder"));
const DEFAULTS = {
  primary: "hsl(205 86% 25%)",
  "primary-foreground": "hsl(41 60% 96%)",
  "tty-accent": "hsl(42 88% 62%)",
  "tty-bg": "hsl(216 42% 9%)",
  "sea-accent": "hsl(42 90% 46%)",
  "footer-accent": "hsl(42 90% 60%)",
  "footer-bg": "hsl(215 48% 10%)",
};

const TONE = {
  primary: { cls: "bg-primary text-primary-foreground", bg: "primary", fg: "primary-foreground" },
  accent: { cls: "bg-tty-accent text-tty-bg", bg: "tty-accent", fg: "tty-bg" },
  harbour: { cls: "bg-[hsl(var(--footer-accent))] text-[hsl(var(--footer-bg))]", bg: "footer-accent", fg: "footer-bg" },
} as const;

interface Props extends AnchorHTMLAttributes<HTMLAnchorElement> {
  tone: keyof typeof TONE;
  radius?: number;
}

/** A call-to-action anchor. Plain on the server, with reduced motion and on touch; with motion it swaps to the React Bits StarBorder (same box) after idle. */
const CtaLink = ({ tone, radius = 6, className = "", children, ...a }: Props) => {
  const { cls, bg, fg } = TONE[tone];
  const { ui } = useEnhance();
  const t = useTokens(DEFAULTS);
  const plain = (
    <a className={`${className} ${cls}`} {...a}>
      {children}
    </a>
  );
  if (!ui) return plain;
  return (
    <ErrorBoundary fallback={plain}>
    <Suspense fallback={plain}>
      <StarBorder
        as="a"
        radius={radius}
        thickness={1.5}
        duration={5}
        stars={1}
        hover="brighten"
        clickPulse={false}
        color={t["sea-accent"]}
        backgroundColor={t[bg]}
        textColor={t[fg]}
        borderColor="transparent"
        className={`${className} !px-5 !py-0 focus-visible:!outline-ring`}
        {...a}
      >
        {children}
      </StarBorder>
    </Suspense>
    </ErrorBoundary>
  );
};

export default CtaLink;
