import ExperienceDetails from "./ExperienceDetails";
import DatabaseDetails from "./DatabaseDetails";
import { reactExperience } from "./reactExperience";
import { backendExperience } from "./backendExperience";
import { databaseExperience } from "./databaseExperience";
import { dockerExperience } from "./dockerExperience";
import { gitExperience } from "./gitExperience";

const areas = [reactExperience, backendExperience, databaseExperience, dockerExperience, gitExperience];

export default function ExperienceContent() {
  return (
    <section aria-labelledby="experience-title" className="wos-experience">
      <h2 id="experience-title" className="text-2xl font-semibold tracking-tight">Technical experience</h2>
      <p className="mt-3 text-sm leading-relaxed text-[var(--wos-docker-copy)]">What I’ve studied, where I’ve used it, and the projects behind it.</p>
      <div className="mt-6">
        {areas.map((experience, index) => (
          <details key={experience.title} className="wos-experience-area" open={index === 0}>
            <summary>
              <span>{experience.title}</span>
              <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m6 8 4 4 4-4" /></svg>
            </summary>
            <div className="pb-5">
              <p className="text-sm leading-relaxed text-[var(--wos-docker-copy)]">{experience.summary}</p>
              {experience === databaseExperience ? <DatabaseDetails /> : <ExperienceDetails experience={experience} />}
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                <a href={experience.source} target="_blank" rel="noopener noreferrer" className="wos-text-link">View project evidence <span aria-hidden="true">↗</span></a>
                {experience === dockerExperience && (
                  <a href={dockerExperience.dockerfile} target="_blank" rel="noopener noreferrer" className="wos-text-link">View Dockerfile <span aria-hidden="true">↗</span></a>
                )}
              </div>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
