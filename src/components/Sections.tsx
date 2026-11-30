import { useRef } from "react";
import { Copy, Mail } from "lucide-react";
import { toast } from "sonner";
import { education, extras, profile } from "@/data/profile";
import { useTimeline } from "@/hooks/use-timeline";
import { copyEmail } from "@/lib/copy-email";
import Section from "./Section";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export const Education = () => {
  const root = useRef<HTMLDivElement>(null);
  useTimeline(root);
  return (
    <Section id="education" n="05" title="Education" eyebrow="Training arc">
      <div ref={root} className="relative pl-6 md:pl-0">
        <div aria-hidden className="absolute bottom-1 left-[7px] top-1 w-0.5 tl-track md:left-[176px]">
          <div className="tl-fill h-full w-full" />
        </div>
        <div className="space-y-8">
          {education.map((e) => (
            <div key={e.title} data-reveal className="tl-item relative gap-x-8 md:grid md:grid-cols-[160px_1fr]">
              <span aria-hidden className="tl-dot absolute -left-[22px] top-2 h-3 w-3 rounded-full border-2 md:left-[171px]" />
              <p className="mono-label pt-1">{e.dates}</p>
              <div className="md:pl-6">
                <h3 className="text-xl font-semibold leading-tight">{e.title}</h3>
                <p className="text-muted-foreground">{e.place}</p>
              </div>
            </div>
          ))}
          <ul data-reveal className="space-y-1.5 text-muted-foreground md:ml-[184px]">
            {extras.map((x) => (
              <li key={x} className="tl-bullet">
                {x}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
};

const field =
  "w-full rounded-md border border-input bg-card px-3 py-2 text-base text-foreground placeholder:text-muted-foreground min-h-[44px]";

export const Contact = () => (
  <Section id="contact" n="08" title="Contact" eyebrow="Set sail">
    <div data-reveal className="grid gap-10 md:grid-cols-2">
      <div className="max-w-[65ch] space-y-4">
        <p className="text-2xl font-semibold tracking-[-0.02em]">Let's talk backend.</p>
        <p className="text-muted-foreground">
          Open to remote work and happy to talk backend architecture, distributed systems or a role. The fastest way to reach me
          is email.
        </p>
        <div className="flex flex-wrap items-center gap-x-4">
          <button
            type="button"
            onClick={() => void copyEmail(toast)}
            aria-label={`Copy email address ${profile.email}`}
            title="Copy email address"
            data-cursor="copy"
            className="inline-flex min-h-[44px] max-w-full items-center gap-2 break-all rounded-md border border-input px-3 font-mono text-sm hover:border-primary"
          >
            <Copy className="h-4 w-4 shrink-0" aria-hidden /> {profile.email}
          </button>
          <a href={`mailto:${profile.email}`} className="link-icon">
            <Mail className="h-4 w-4" aria-hidden /> Send email
          </a>
        </div>
        <div className="flex flex-wrap gap-x-4">
          <a href={profile.github} {...ext} className="link-icon" aria-label="GitHub (opens in new tab)">
            GitHub
          </a>
          <a href={profile.linkedin} {...ext} className="link-icon" aria-label="LinkedIn (opens in new tab)">
            LinkedIn
          </a>
        </div>
      </div>
      <form method="POST" action={profile.formAction} className="space-y-4">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium">
            Name
          </label>
          <input id="name" name="name" type="text" autoComplete="name" required className={field} />
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
            Email
          </label>
          <input id="email" name="email" type="email" autoComplete="email" required className={field} />
        </div>
        <div>
          <label htmlFor="message" className="mb-1.5 block text-sm font-medium">
            Message
          </label>
          <textarea id="message" name="message" rows={5} required className={field} />
        </div>
        <button
          type="submit"
          data-magnetic
          className="inline-flex min-h-[44px] items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Send message
        </button>
      </form>
    </div>
  </Section>
);
