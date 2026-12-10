interface Props {
  experience: { skills: readonly string[]; coursework?: readonly string[] };
  headingLevel?: 3 | 4;
}

/** Separates the user's school curriculum from the work evidenced by actual projects. */
export default function ExperienceDetails({ experience, headingLevel = 3 }: Props) {
  const Heading = headingLevel === 4 ? "h4" : "h3";
  return (
    <div className="mt-4 space-y-4 text-sm leading-relaxed">
      {experience.coursework && (
        <section aria-label="Coursework">
          <Heading className="font-semibold text-[var(--wos-ink)]">Coursework</Heading>
          <p className="mt-1 text-[var(--wos-docker-copy)]">{experience.coursework.join(" · ")}</p>
        </section>
      )}
      <section aria-label="In projects">
        {experience.coursework && <Heading className="font-semibold text-[var(--wos-ink)]">In projects</Heading>}
        <ul className="mt-2 list-disc space-y-3 pl-4 text-[var(--wos-docker-copy)]">
          {experience.skills.map((skill) => <li key={skill}>{skill}</li>)}
        </ul>
      </section>
    </div>
  );
}
