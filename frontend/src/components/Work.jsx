import { ArrowSquareOutIcon, CheckIcon, LockSimpleIcon } from '@phosphor-icons/react';
import { work } from '../content.jsx';
import ProjectScreens from './ProjectScreens.jsx';

// The projects in the "Work" section. The section heading is in index.html.
export default function Work() {
  return (
    <>
      <div className="projects">
        {work.projects.map((project) => (
          <article className={`project project--${project.id}`} key={project.id} aria-labelledby={`project-${project.id}`}>
            <ProjectScreens id={project.id} />
            <div className="project__copy">
              <p className="project__meta">
                <span>{project.type}</span>
                {project.period && <span>{project.period}</span>}
                {project.status && <span className="badge badge--live">{project.status}</span>}
              </p>
              <h3 id={`project-${project.id}`}>{project.title}</h3>
              <p>{project.text}</p>
              <ul>
                {project.points.map((point) => (
                  <li key={point}>
                    <CheckIcon size={16} weight="bold" aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
              <a className="link" href={project.full} target="_blank" rel="noopener" aria-label={`View all screens: ${project.title}`}>
                View all screens
                <ArrowSquareOutIcon size={16} weight="bold" aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
      </div>
      <p className="projects__note">
        <LockSimpleIcon size={16} weight="duotone" aria-hidden="true" />
        {work.note}
      </p>
    </>
  );
}
