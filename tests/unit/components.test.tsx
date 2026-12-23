import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Section, Metrics, StackTags } from "../../src/components/Section";
import { ArchitectureDiagram } from "../../src/components/ArchitectureDiagram";

test("sections render an anchor, heading, optional note and child content", () => {
  const render = (note?: string) =>
    renderToStaticMarkup(
      <Section id="work" label="01" title="Selected work" note={note}>
        Section body
      </Section>,
    );
  const html = render("Project notes");
  expect(html).toContain('<section id="work"');
  expect(html).toMatch(/<h2[^>]*>Selected work<\/h2>/);
  expect(html).toContain("Project notes");
  expect(html).toContain("Section body");
  expect(render()).not.toContain("Project notes");
});

test("metrics omit empty groups and keep text values and numeric suffixes", () => {
  expect(renderToStaticMarkup(<Metrics items={[]} />)).toBe("");
  const html = renderToStaticMarkup(
    <Metrics
      items={[
        { label: "Channels", value: "Email & SMS" },
        { label: "Coverage", value: "98.5%" },
      ]}
    />,
  );
  expect(html).toContain("Email &amp; SMS");
  expect(html).toContain("0.0%");
  expect(html.match(/<dt /g)).toHaveLength(2);
  expect(html.match(/<dd /g)).toHaveLength(2);
});

test("stack tags retain their order and diagram buttons expose one selected stage", () => {
  const tags = renderToStaticMarkup(<StackTags items={["Python", "Redis"]} />);
  expect(tags).toMatch(/<li[^>]*>Python<\/li><li[^>]*>Redis<\/li>/);
  const diagram = renderToStaticMarkup(
    <ArchitectureDiagram
      caption="Flow"
      nodes={[
        { id: "start", label: "Input", kind: "input", detail: "First detail" },
        { id: "end", label: "Output", kind: "output", detail: "Last detail" },
      ]}
    />,
  );
  expect(diagram.match(/aria-pressed="true"/g)).toHaveLength(1);
  expect(diagram).toContain('aria-pressed="false"');
  expect(diagram).toContain("First detail");
  expect(diagram).not.toContain("Last detail");
});
