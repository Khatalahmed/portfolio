import Link from "next/link";
import type { Portfolio } from "@/content/model";
import { CommandPalette, type Command } from "./CommandPalette";

const links = [
  { href: "#work", label: "Work" },
  { href: "#projects", label: "Projects" },
  { href: "#services", label: "Services" },
  { href: "#stack", label: "Stack" },
  { href: "#contact", label: "Contact" },
];

function buildCommands({ site, projects, experience, studies }: Portfolio): Command[] {
  return [
    ...links.map((l) => ({
      id: `sec-${l.href}`,
      label: l.label,
      hint: `Jump to ${l.label.toLowerCase()}`,
      group: "Section",
      href: l.href,
    })),
    {
      id: "sec-#education",
      label: "Education",
      hint: "Jump to education",
      group: "Section",
      href: "#education",
    },
    ...experience
      .filter((e) => studies.some((s) => s.key === e.id))
      .map((e) => ({
        id: `exp-${e.id}`,
        label: e.project,
        hint: `${e.title} · ${e.company}`,
        group: "Experience",
        href: `/experience/${e.id}`,
      })),
    ...projects.map((p) => ({
      id: `proj-${p.slug}`,
      label: p.title,
      hint: p.repoName,
      group: "Project",
      href: `/projects/${p.slug}`,
    })),
    ...projects
      .filter((p) => !p.isPrivate)
      .map((p) => ({
        id: `repo-${p.slug}`,
        label: `${p.repoName} on GitHub`,
        hint: "Open the source",
        group: "Repo",
        href: p.repo,
        external: true,
      })),
    {
      id: "gh",
      label: "GitHub profile",
      hint: "github.com/Khatalahmed",
      group: "Link",
      href: site.socials.github,
      external: true,
    },
    {
      id: "li",
      label: "LinkedIn",
      hint: "Connect",
      group: "Link",
      href: site.socials.linkedin,
      external: true,
    },
    {
      id: "mail",
      label: "Email",
      hint: site.email,
      group: "Link",
      href: `mailto:${site.email}`,
      external: true,
    },
  ];
}

export function Nav({ portfolio }: { portfolio: Portfolio }) {
  const { site } = portfolio;
  const commands = buildCommands(portfolio);
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/#top" className="font-mono text-sm text-fg">
          {site.name}
        </Link>

        <div className="flex items-center gap-6">
          <ul className="hidden items-center gap-6 text-sm text-fg-muted sm:flex">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="transition-colors hover:text-fg">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <CommandPalette commands={commands} />
        </div>
      </nav>
    </header>
  );
}
