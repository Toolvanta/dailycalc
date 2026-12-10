import { liveTools, localizedPath, type SiteConfig } from "#shared/seo";
import { TodayStrip } from "./TodayStrip";
import { ToolIcon } from "./ToolIcon";

/** Home hub: the four tool groups as card grids, then the Today strip. */
export function HomeGroups({ site, hijriHref, locale }: { site: SiteConfig; hijriHref: string; locale?: string }) {
  const pool = process.env.NODE_ENV === "production" ? liveTools(site) : site.tools;
  const bySlug = new Map(pool.map((t) => [t.slug, t]));
  return (
    <div className="tk-wrap dc-home">
      <TodayStrip hijriHref={hijriHref} />
      {(site.navGroups ?? []).map((g) => {
        const tools = g.slugs.map((s) => bySlug.get(s)).filter((t) => t !== undefined);
        if (!tools.length) return null;
        const id = `group-${g.label.toLowerCase().replace(/[^a-z]+/g, "-")}`;
        return (
          <section key={g.label} className="dc-group" aria-labelledby={id}>
            <h2 id={id}>{g.label}</h2>
            {g.description && <p className="tk-muted">{g.description}</p>}
            <ul className="dc-cards">
              {tools.map((t) => (
                <li key={t.slug}>
                  <a href={localizedPath(t.slug, locale)} className="dc-tool-card">
                    <span className="dc-tool-icon">
                      <ToolIcon slug={t.slug} />
                    </span>
                    <span>
                      <strong>{t.slug === "" ? "Event countdown" : t.name}</strong>
                      <small>{t.intro ?? t.description}</small>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
