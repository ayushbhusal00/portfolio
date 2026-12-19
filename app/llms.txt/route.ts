import { getPlayground, getWork } from "@/lib/cms";
import { about, experience } from "@/lib/profile";
import { SITE } from "@/lib/site";

export const revalidate = 3600;

/** llms.txt: a plain-text map of the site for AI assistants and answer engines. */
export async function GET() {
  const [work, playground] = await Promise.all([getWork(), getPlayground()]);
  const abs = (path: string) => new URL(path, SITE.url).href;

  const body = `# ${SITE.name}

> ${SITE.name} is a ${SITE.role} based in ${SITE.location}, with 7+ years designing enterprise SaaS, insurance, fintech, payroll, healthcare and consumer products for teams in the US, Australia and Asia. He works across product design, design systems, UX research, motion/3D and frontend (React, Next.js, Three.js).

${about.bio.join("\n\n")}

- Location: ${SITE.location} (works remotely across Asia and other time zones)
- Contact: ${SITE.email}
- LinkedIn: ${SITE.linkedin}
- GitHub: ${SITE.github}

## Selected work (case studies)

${work.map((w) => `- [${w.title}](${abs(w.href)}): ${w.summary}${w.whatChanged ? ` ${w.whatChanged}` : ""}`).join("\n")}

## Experience

${experience.map((e) => `- ${e.role}, ${e.company} (${e.period.replace(" — ", "–")}): ${e.summary}`).join("\n")}

## Playground (side projects)

${playground.map((p) => `- [${p.title}](${abs(p.href)}): ${p.summary}`).join("\n")}
- [Showreel](${SITE.showreel}): product, motion and 3D work.

## More

- [About](${SITE.url}/#about)
- [Contact](${SITE.url}/#contact)
- [Sitemap](${SITE.url}/sitemap.xml)
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
