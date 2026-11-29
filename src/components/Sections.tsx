import type { ReactNode } from "react";
import { Bike, Download, ExternalLink, Github, Keyboard, Mail, Sparkles, Terminal, Copy } from "lucide-react";
import { toast } from "sonner";
import { beyond, education, experience, extras, otherProjects, profile, projects, skills } from "@/data/profile";
import { copyEmail } from "@/lib/copy-email";
import SpotCard from "./SpotCard";

const Section = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section id={id} aria-labelledby={`${id}-h`} className="mb-24 scroll-mt-16 lg:mb-32">
    <h2 id={`${id}-h`} className="mono-label mb-8 text-foreground">
      <span className="text-primary" aria-hidden>
        #{" "}
      </span>
      {title}
    </h2>
    {children}
  </section>
);

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

const ChipList = ({ items }: { items: string[] }) => (
  <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
    {items.map((t) => (
      <li key={t} className="chip">
        {t}
      </li>
    ))}
  </ul>
);

export const About = () => (
  <Section id="about" title="About">
    <div className="reveal grid items-center gap-8 sm:grid-cols-[240px_1fr]">
      <div className="mx-auto w-[200px] overflow-hidden rounded-[10px] border border-border bg-[radial-gradient(circle_at_50%_30%,hsl(var(--primary)/0.22),transparent_70%)] bg-card sm:w-full">
        <picture>
          <source
            type="image/webp"
            srcSet="/images/rohan-portrait-640.webp 640w, /images/rohan-portrait-960.webp 960w"
            sizes="(min-width: 640px) 240px, 200px"
          />
          <img
            src="/images/rohan-portrait-640.webp"
            alt="Portrait of Rohan Dhungana"
            width={640}
            height={722}
            // @ts-expect-error fetchpriority is valid HTML; React 18 types lag
            fetchpriority="high"
            decoding="async"
            className="block h-auto w-full"
          />
        </picture>
      </div>
      <div className="max-w-[65ch] space-y-4">
        <p>
          I'm Rohan, a backend developer from {profile.location}, open to remote work. Since February 2026 I've been
          building the NestSMS platform at Nest Nepal, a multi-tenant bulk-SMS service.
        </p>
        <p className="text-muted-foreground">{profile.about}</p>
        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href={profile.resume}
            download
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            <Download className="h-4 w-4" aria-hidden /> Download résumé
          </a>
          <a
            href="#contact"
            className="inline-flex min-h-[44px] items-center rounded-md border border-border px-4 text-sm font-medium hover:border-primary/60"
          >
            Get in touch
          </a>
        </div>
      </div>
    </div>
  </Section>
);

export const Experience = () => (
  <Section id="experience" title="Experience">
    <div className="rows space-y-4">
      {experience.map((e) => (
        <article key={e.role + e.dates} className="row reveal grid gap-2 rounded-[10px] sm:grid-cols-[150px_1fr] sm:gap-6">
          <p className="mono-label pt-1">{e.dates}</p>
          <div>
            <h3 className="text-lg font-semibold">
              {e.role} · {e.company}
            </h3>
            {e.place && <p className="mono-label mt-1">{e.place}</p>}
            {e.summary && <p className="mt-3 text-muted-foreground">{e.summary}</p>}
            <ul className="mt-3 list-disc space-y-1.5 pl-5 marker:text-primary">
              {e.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            {e.tech && <ChipList items={e.tech} />}
            {e.link && (
              <a href={e.link.href} {...ext} className="link-icon mt-2" aria-label={`${e.company}: ${e.link.label} (opens in new tab)`}>
                <Github className="h-4 w-4" aria-hidden /> {e.link.label}
              </a>
            )}
          </div>
        </article>
      ))}
    </div>
  </Section>
);

export const Projects = () => (
  <Section id="projects" title="Projects">
    <div className="grid gap-4 md:grid-cols-2">
      {projects.map((p) => (
        <SpotCard
          as="article"
          key={p.title}
          className={`reveal p-6 ${p.featured ? "md:col-span-2" : ""}`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={`font-semibold ${p.featured ? "text-xl" : "text-lg"}`}>{p.title}</h3>
            {p.badge && <span className="chip border-primary/40 text-primary">{p.badge}</span>}
          </div>
          <p className="mt-3 max-w-[65ch] text-muted-foreground">{p.description}</p>
          <ChipList items={p.stack} />
          <div className="mt-3 flex flex-wrap gap-x-4">
            {p.links.map((l) => (
              <a key={l.href} href={l.href} {...ext} className="link-icon" aria-label={`${p.title}: ${l.label} (opens in new tab)`}>
                {l.kind === "live" ? <ExternalLink className="h-4 w-4" aria-hidden /> : <Github className="h-4 w-4" aria-hidden />}
                {l.label}
              </a>
            ))}
          </div>
        </SpotCard>
      ))}
    </div>
    <h3 className="mono-label mb-3 mt-12">Other projects</h3>
    <ul className="divide-y divide-border rounded-[10px] border border-border bg-card">
      {otherProjects.map((p) => (
        <li key={p.title} className="reveal flex flex-col gap-1 p-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          <div className="max-w-[65ch]">
            <p className="font-medium">
              {p.title} {p.badge && <span className="chip ml-1 border-primary/40 text-primary">{p.badge}</span>}
            </p>
            <p className="text-sm text-muted-foreground">{p.description}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-x-4">
            {p.links.map((l) => (
              <a key={l.href} href={l.href} {...ext} className="link-icon" aria-label={`${p.title}: ${l.label} (opens in new tab)`}>
                <Github className="h-4 w-4" aria-hidden /> {l.label}
              </a>
            ))}
          </div>
        </li>
      ))}
    </ul>
  </Section>
);

export const Skills = () => (
  <Section id="skills" title="Skills">
    <dl className="reveal space-y-6">
      {skills.map((g) => (
        <div key={g.group} className="grid gap-2 sm:grid-cols-[170px_1fr]">
          <dt className="mono-label pt-1">{g.group}</dt>
          <dd>
            <ul className="flex flex-wrap gap-1.5">
              {g.items.map((i) => (
                <li key={i} className="chip">
                  {i}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  </Section>
);

export const Education = () => (
  <Section id="education" title="Education">
    <div className="space-y-6">
      {education.map((e) => (
        <div key={e.title} className="reveal grid gap-2 sm:grid-cols-[150px_1fr] sm:gap-6">
          <p className="mono-label pt-1">{e.dates}</p>
          <div>
            <h3 className="font-semibold">{e.title}</h3>
            <p className="text-muted-foreground">{e.place}</p>
          </div>
        </div>
      ))}
      <ul className="reveal list-disc space-y-1.5 pl-5 text-muted-foreground marker:text-primary sm:ml-[174px]">
        {extras.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </div>
  </Section>
);

const icons = { terminal: Terminal, github: Github, keyboard: Keyboard, bike: Bike, sparkles: Sparkles };

export const Beyond = () => (
  <Section id="beyond" title="Beyond code">
    <div className="grid gap-4 sm:grid-cols-2">
      {beyond.map((b, i) => {
        const Icon = icons[b.icon];
        return (
          <SpotCard as="article" key={b.title} className={`reveal p-5 ${i === 0 ? "sm:col-span-2" : ""}`}>
            <Icon className="h-5 w-5 text-primary" aria-hidden />
            <h3 className="mt-3 font-semibold">{b.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{b.text}</p>
          </SpotCard>
        );
      })}
    </div>
  </Section>
);

const field =
  "w-full rounded-md border border-input bg-card px-3 py-2 text-base text-foreground placeholder:text-muted-foreground min-h-[44px]";

export const Contact = () => (
  <Section id="contact" title="Contact">
    <div className="reveal grid gap-10 md:grid-cols-2">
      <div className="max-w-[65ch] space-y-4">
        <p className="text-2xl font-semibold tracking-[-0.02em]">Let's talk backend.</p>
        <p className="text-muted-foreground">
          Open to remote work and happy to chat about backend architecture, distributed systems or a role. The fastest way
          to reach me is email.
        </p>
        <div className="flex flex-wrap items-center gap-x-4">
          <button
            type="button"
            onClick={() => void copyEmail(toast)}
            aria-label={`Copy email address ${profile.email}`}
            title="Copy email address"
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md border border-border px-3 font-mono text-sm hover:border-primary/60"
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
          className="inline-flex min-h-[44px] items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Send message
        </button>
      </form>
    </div>
  </Section>
);

export const Footer = () => (
  <footer className="border-t border-border py-8 text-sm text-muted-foreground">
    <p>
      © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {profile.name}. Built with React &amp; Tailwind.{" "}
      <a href={profile.sourceRepo} {...ext} className="text-primary underline underline-offset-4">
        Source on GitHub
      </a>
    </p>
  </footer>
);
