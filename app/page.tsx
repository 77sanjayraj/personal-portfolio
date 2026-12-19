import Image from "next/image";
import Hero from "@/components/Hero";
import ProjectsSection from "@/components/ProjectsSection";
import SkillsSection from "@/components/SkillsSection";
import { profile } from "@/content/profile";
import photo from "@/public/profile.png";

const nav = [
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#skills", label: "Skills" },
  { href: "#projects", label: "Projects" },
  { href: "#education", label: "Education" },
  { href: "#contact", label: "Contact" },
];

function SectionHead({ n, label, title }: { n: string; label: string; title: string }) {
  return (
    <header className="mb-10 sm:mb-14">
      <div className="flex items-center gap-4 font-mono text-xs tracking-widest text-muted uppercase">
        <span className="text-signal">{n}</span>
        <span>{label}</span>
        <span className="h-px flex-1 bg-line" />
      </div>
      <h2 className="mt-6 max-w-3xl text-[clamp(2.2rem,5vw,4rem)] leading-[1.02] font-bold tracking-[-0.03em]">
        {title}
      </h2>
    </header>
  );
}

export default function Home() {
  return (
    <>
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-line/60 bg-ink/70 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-6 sm:px-12 lg:px-20">
          <a href="#top" className="font-mono text-sm font-bold">
            {profile.initials}
            <span className="text-signal">/</span>
          </a>
          <ul className="hidden gap-6 text-sm text-paper/70 md:flex">
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="transition-colors hover:text-paper">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href="#contact"
            className="ml-auto flex items-center gap-2 rounded-full border border-phosphor/30 px-3 py-1 font-mono text-[11px] text-phosphor"
          >
            <span className="live-dot size-1.5 rounded-full bg-phosphor" />
            open to work
          </a>
        </div>
      </nav>

      <main>
        <Hero />

        <section id="about" className="mx-auto max-w-7xl scroll-mt-14 px-6 py-16 sm:px-12 sm:py-20 lg:px-20 lg:py-24">
          <SectionHead n="01" label="About" title="Final year, already building AI that ships." />
          <div className="grid gap-10 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-16">
            <div className="mx-auto w-full max-w-[320px] space-y-4 self-start lg:mx-0">
              <figure className="relative overflow-hidden rounded-2xl border border-line bg-ink-2/60">
                <Image
                  src={photo}
                  alt={`Portrait of ${profile.name}`}
                  placeholder="blur"
                  sizes="320px"
                  className="aspect-square w-full object-cover object-top"
                />
                <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 bg-linear-to-t from-ink via-ink/80 to-transparent px-4 pt-10 pb-3">
                  <span>
                    <span className="block text-base font-bold">{profile.name}</span>
                    <span className="block font-mono text-[10px] text-muted">{profile.role}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-phosphor/30 bg-ink/60 px-2 py-0.5 font-mono text-[10px] text-phosphor">
                    <span className="live-dot size-1.5 rounded-full bg-phosphor" />
                    open to work
                  </span>
                </figcaption>
              </figure>
              <dl className="rounded-xl border border-line bg-ink-2/60 text-sm">
                {profile.facts.map((f, i) => (
                  <div
                    key={f.label}
                    className={`flex items-baseline justify-between gap-4 px-4 py-2.5 ${i ? "border-t border-line" : ""}`}
                  >
                    <dt className="shrink-0 font-mono text-[10px] tracking-widest text-muted uppercase">{f.label}</dt>
                    <dd className="text-right">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="space-y-6 text-lg leading-relaxed text-paper/80 sm:text-xl">
              {profile.about.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </section>

        <section id="experience" className="mx-auto max-w-7xl scroll-mt-14 px-6 py-16 sm:px-12 sm:py-20 lg:px-20 lg:py-24">
          <SectionHead n="02" label="Experience" title="Internship and training, so far." />
          <div className="grid gap-6 md:grid-cols-2">
            {profile.experience.map((x) => (
              <article key={x.title} className="rounded-2xl border border-line bg-ink-2/60 p-7">
                <p className="font-mono text-xs text-muted">{x.period}</p>
                <h3 className="mt-3 text-2xl font-bold sm:text-3xl">{x.title}</h3>
                <p className="mt-1 text-phosphor">
                  {x.org}
                  {x.place && <span className="text-muted"> · {x.place}</span>}
                </p>
                <ul className="mt-5 space-y-3">
                  {x.points.map((pt) => (
                    <li key={pt} className="flex gap-3 text-paper/75">
                      <span className="mt-2.5 h-px w-4 shrink-0 bg-signal" />
                      {pt}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section id="skills" className="mx-auto max-w-7xl scroll-mt-14 px-6 py-16 sm:px-12 sm:py-20 lg:px-20 lg:py-24">
          <SectionHead n="03" label="Skills" title="My toolkit, as a keyboard. Go on, press something." />
          <SkillsSection />
        </section>

        <section id="projects" className="mx-auto max-w-7xl scroll-mt-14 px-6 py-16 sm:px-12 sm:py-20 lg:px-20 lg:py-24">
          <SectionHead n="04" label="Projects" title="Things I've built, on a ring you can spin." />
          <ProjectsSection />
        </section>

        <section id="education" className="mx-auto max-w-7xl scroll-mt-14 px-6 py-16 sm:px-12 sm:py-20 lg:px-20 lg:py-24">
          <SectionHead n="05" label="Education" title="Where the foundations came from." />
          <ol className="relative border-l border-line">
            {profile.education.map((e) => (
              <li key={e.title + e.period} className="relative pb-12 pl-8 last:pb-0 sm:pl-12">
                <span className="absolute top-2 -left-[5px] size-2.5 rounded-full bg-signal" />
                <p className="font-mono text-xs text-muted">{e.period}</p>
                <h3 className="mt-2 text-2xl font-bold sm:text-3xl">{e.title}</h3>
                <p className="mt-1 text-phosphor">{e.place}</p>
                <p className="mt-3 max-w-2xl text-paper/70">{e.detail}</p>
              </li>
            ))}
          </ol>

          <div className="mt-16 grid gap-12 lg:grid-cols-2">
            <div>
              <h3 className="font-mono text-xs tracking-widest text-muted uppercase">Certifications</h3>
              <ul className="mt-6 divide-y divide-line rounded-2xl border border-line bg-ink-2/60">
                {profile.certifications.map((c) => (
                  <li key={c.title} className="px-6 py-4">
                    <p>{c.title}</p>
                    {c.issuer && <p className="mt-1 font-mono text-xs text-phosphor">{c.issuer}</p>}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-mono text-xs tracking-widest text-muted uppercase">Achievements</h3>
              <ul className="mt-6 space-y-4">
                {profile.achievements.map((a) => (
                  <li key={a} className="flex gap-3 text-lg text-paper/80">
                    <span className="mt-3 h-px w-4 shrink-0 bg-signal" />
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="contact" className="mx-auto max-w-7xl scroll-mt-14 px-6 py-16 sm:px-12 sm:py-24 lg:px-20 lg:py-28">
          <div className="flex items-center gap-4 font-mono text-xs tracking-widest text-muted uppercase">
            <span className="text-signal">06</span>
            <span>Contact</span>
            <span className="h-px flex-1 bg-line" />
          </div>
          <h2 className="mt-10 text-[clamp(2.8rem,9vw,8rem)] leading-[0.9] font-extrabold tracking-[-0.04em]">
            Looking for a
            <br />
            first hire<span className="text-signal">?</span>
          </h2>
          <p className="mt-8 max-w-xl text-xl text-paper/75">
            I&apos;m available for AI Engineering, Machine Learning and Software Development roles and internships. The fastest way to reach me is email.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href={`mailto:${profile.email}`}
              className="rounded-full bg-signal px-7 py-4 text-lg font-semibold text-ink transition-transform hover:-translate-y-0.5"
            >
              {profile.email}
            </a>
            <a
              href={profile.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-paper/25 px-6 py-4 font-semibold transition-colors hover:border-paper"
            >
              GitHub ↗
            </a>
            <a
              href={profile.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-paper/25 px-6 py-4 font-semibold transition-colors hover:border-paper"
            >
              LinkedIn ↗
            </a>
            <a
              href={profile.links.resume}
              className="rounded-full border border-paper/25 px-6 py-4 font-semibold transition-colors hover:border-paper"
            >
              Résumé ↓
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 px-6 py-8 font-mono text-xs text-muted sm:px-12 lg:px-20">
          <span>
            © {profile.name} · {profile.location}
          </span>
          <span>built with Next.js + three.js</span>
        </div>
      </footer>
    </>
  );
}
