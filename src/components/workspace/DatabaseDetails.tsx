import { databaseExperience } from "./databaseExperience";

export default function DatabaseDetails({ headingLevel = 3 }: { headingLevel?: 3 | 4 }) {
  const Heading = headingLevel === 4 ? "h4" : "h3";
  return (
    <div className="mt-5 space-y-5">
      {databaseExperience.groups.map((group) => (
        <section key={group.title} aria-label={group.title}>
          <Heading className="text-sm font-semibold text-[var(--wos-ink)]">{group.title}</Heading>
          <ul className="mt-2 space-y-3 text-sm leading-relaxed">
            {group.databases.map((database) => (
              <li key={database.name}>
                <p className="font-medium text-[var(--wos-ink)]">{database.name}</p>
                <p className="text-[var(--wos-docker-copy)]">{database.detail}</p>
                {"href" in database && (
                  <a href={database.href} className="mt-1 inline-block text-[var(--wos-docker-copy)] underline underline-offset-2 hover:text-[var(--wos-ink)]">{database.linkLabel} <span aria-hidden="true">↗</span></a>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
