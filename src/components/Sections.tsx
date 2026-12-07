import { useRef } from "react";
import { Copy, Mail } from "lucide-react";
import { toast } from "@/lib/notifications";
import { education, extras, profile } from "@/data/profile";
import { useTimeline } from "@/hooks/use-timeline";
import { copyEmail } from "@/lib/copy-email";
import CompassRose from "./CompassRose";
import Section from "./Section";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export const Education = () => {
  const root = useRef<HTMLDivElement>(null);
  useTimeline(root);
  return (
    <Section id="education" title="Education" eyebrow="Training arc">
      <div data-reveal="logbook" className="lg:max-w-[66.667%]">
      <div className="log-card">
        <span aria-hidden className="pennant">
          Ongoing
        </span>
        <div ref={root} className="relative pl-6 md:pl-0">
        <div aria-hidden className="absolute bottom-1 left-[7px] top-1 w-0.5 tl-track md:left-[176px]">
          <div className="tl-fill h-full w-full" />
        </div>
        <div className="space-y-8">
          {education.map((e) => (
            <div key={e.title} className="tl-item relative gap-x-8 md:grid md:grid-cols-[160px_1fr]">
              <span aria-hidden className="tl-dot absolute -left-[22px] top-2 h-3 w-3 rounded-full border-2 md:left-[171px]" />
              <p className="mono-label pt-1">{e.dates}</p>
              <div className="md:pl-6">
                <h3 className="font-display text-[1.5rem] font-normal leading-tight tracking-[0.02em]">{e.title}</h3>
                <p className="text-muted-foreground">{e.place}</p>
              </div>
            </div>
          ))}
          <ul className="space-y-1.5 text-muted-foreground md:ml-[184px]">
            {extras.map((x) => (
              <li key={x} className="tl-bullet">
                {x}
              </li>
            ))}
          </ul>
        </div>
        </div>
      </div>
      </div>
    </Section>
  );
};

const field =
  "w-full select-text rounded-md border border-input bg-background/35 px-3 py-2 text-base text-foreground placeholder:text-muted-foreground min-h-[44px] hover:border-muted-foreground";

// Dark like the band it sits in (the band is dark in both themes), so it never flashes a light block.
const ContactForm = () => (
  <div data-reveal="arrival" className="glass h-fit rounded-[10px] border p-5 text-card-foreground md:p-6">
  <form method="POST" action={profile.formAction} className="space-y-4">
    <div>
      <label htmlFor="name" className="mb-1.5 block font-display text-[15px] font-normal tracking-[0.04em]">
        Name
      </label>
      <input id="name" name="name" type="text" autoComplete="name" required className={field} />
    </div>
    <div>
      <label htmlFor="email" className="mb-1.5 block font-display text-[15px] font-normal tracking-[0.04em]">
        Email
      </label>
      <input id="email" name="email" type="email" autoComplete="email" required className={field} />
    </div>
    <div>
      <label htmlFor="message" className="mb-1.5 block font-display text-[15px] font-normal tracking-[0.04em]">
        Message
      </label>
      <textarea id="message" name="message" rows={5} required className={field} />
    </div>
    <button
      type="submit"
      className="inline-flex min-h-[44px] items-center rounded-md bg-primary px-5 font-display text-[15px] font-normal tracking-[0.04em] text-primary-foreground hover:opacity-90"
    >
      Send message
    </button>
  </form>
  </div>
);

export const Contact = () => (
  <Section id="contact" title="Contact" eyebrow="Set sail" deck aside={<ContactForm />}>
    <div data-reveal>
      {/* Same as the hero: double-click pours sand on the section instead of selecting */}
      <div className="relative max-w-[65ch] space-y-4 lg:pr-40">
        <CompassRose className="h-[120px] w-[120px] text-primary-strong/70 md:hidden" />
        <CompassRose className="absolute right-0 top-0 hidden h-32 w-32 text-primary-strong/70 lg:block" />
        <p className="font-display text-[1.85rem] font-normal tracking-[0.02em]">Let's talk backend.</p>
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
            className="inline-flex min-h-[44px] max-w-full items-center gap-2 break-all rounded-md border border-input px-3 font-sans text-base hover:border-primary"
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
    </div>
  </Section>
);
