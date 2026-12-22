import { getPortfolio } from "@/content/portfolio";
import { getAllRepoStats } from "@/lib/github";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Section } from "@/components/Section";
import { ExperienceCard } from "@/components/ExperienceCard";
import { ProjectCard, CompactCard } from "@/components/ProjectCard";
import { Services } from "@/components/Services";
import { Stack } from "@/components/Stack";
import { Education } from "@/components/Education";
import { Contact, Footer } from "@/components/Contact";
import { RevealGroup } from "@/components/Reveal";

export default async function Home() {
  const portfolio = await getPortfolio();
  const { site, earlierRoles, experience, projects, studies, education, services, skills } = portfolio;
  const featured = projects.filter((p) => p.featured);
  const compact = projects.filter((p) => !p.featured);
  const stats = await getAllRepoStats(projects.map((p) => p.repoName));

  return (
    <>
      <Nav portfolio={portfolio} />
      <main className="flex-1">
        <Hero site={site} />

        <Section id="education" label="Education" title="Where I started">
          <Education education={education} />
        </Section>

        <Section
          id="work"
          label="Professional Experience"
          title="Softroute Info Technologies"
          note="Three years building data and AI systems that ship to paying customers — moving from classical forecasting into production GenAI."
        >
          <RevealGroup className="space-y-8">
            {experience.map((e) => (
              <ExperienceCard key={e.id} item={e} hasDetail={studies.some(s => s.key === e.id)} />
            ))}
          </RevealGroup>

          <div className="mt-10 border-t border-border pt-6">
            <p className="font-mono text-xs uppercase tracking-widest text-fg-faint">
              Earlier career
            </p>
            <ul className="mt-3 space-y-1">
              {earlierRoles.map((r) => (
                <li
                  key={r.company}
                  className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm text-fg-muted"
                >
                  <span>
                    {r.title} · {r.company}
                  </span>
                  <span className="font-mono text-xs text-fg-faint">
                    {r.period}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section
          id="projects"
          label="Independent Projects"
          title="Systems I build on my own time"
          note="Where I go deeper than the day job allows. Typed tools, grounded retrieval, role-scoped safety, and an eval harness in every one — and I document what didn't work, including a multi-agent critic I added, measured, found harmful, and wrote up rather than deleted. Most are open source — repo stats are live from GitHub."
        >
          <RevealGroup className="space-y-8">
            {featured.map((p) => (
              <ProjectCard
                key={p.slug}
                project={p}
                stats={stats[p.repoName] ?? null}
              />
            ))}
          </RevealGroup>

          <RevealGroup className="mt-8 grid gap-5 sm:grid-cols-2">
            {compact.map((p) => (
              <CompactCard
                key={p.slug}
                project={p}
                stats={stats[p.repoName] ?? null}
              />
            ))}
          </RevealGroup>
        </Section>

        <Section
          id="services"
          label="Services"
          title="How I can help"
          note="Each of these maps to work already shipped above — not a generic list."
        >
          <Services services={services} />
        </Section>

        <Section id="stack" label="Capabilities" title="What I work with">
          <Stack skills={skills} />
        </Section>

        <Section
          id="contact"
          label="Contact"
          title="Get in touch"
          note="Open to full-time AI / GenAI engineering roles, and select freelance or consulting engagements."
        >
          <Contact site={site} />
        </Section>
      </main>
      <Footer site={site} />
    </>
  );
}
