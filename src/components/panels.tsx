import Image from "next/image";
import type { ReactNode } from "react";
import type { PlaceId } from "@/data/places";
import {
  jobs,
  languages,
  profile,
  projects,
  schools,
  socials,
  toolkit,
  trainings,
} from "@/data/portfolio";
import Portrait from "./Portrait";

function About() {
  return (
    <div className="about">
      <Portrait name={profile.name} />
      <div>
        <h3 className="big">{profile.name}</h3>
        <p className="accent">{profile.role}</p>
        <p>{profile.intro}</p>
        {profile.about.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </div>
  );
}

function Experience() {
  return jobs.map((job) => (
    <section key={job.company} className="job">
      <p className="accent">{job.date}</p>
      <h3 className="big">{job.company}</h3>
      <p>{job.role}</p>
      <p className="job-summary">{job.summary}</p>
      <ul className="work">
        {job.work.map((w) => (
          <li key={w.name}>
            <h4>{w.name}</h4>
            <p className="accent">{w.area}</p>
            <p>{w.description}</p>
          </li>
        ))}
      </ul>
    </section>
  ));
}

function Projects() {
  return (
    <ul className="projects">
      {projects.map((p) => (
        <li key={p.title}>
          <a href={p.href} target="_blank" rel="noopener noreferrer" className="card">
            <span className="shot" data-contain={p.contain || undefined}>
              <Image src={p.image} alt={p.alt} sizes="(max-width: 640px) 90vw, 400px" />
            </span>
            <span className="card-text">
              <span className="card-title">
                <strong>{p.title}</strong>
                {p.status && (
                  <em className="tag" data-status={p.status}>
                    {p.status}
                  </em>
                )}
              </span>
              <span>{p.description}</span>
              <span className="card-link">{p.linkLabel}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Skills() {
  return (
    <>
      <ul className="slots">
        {languages.map((l) => (
          <li key={l.name} style={{ "--slot": l.color } as React.CSSProperties}>
            <span className="cart" aria-hidden="true">
              {l.glyph}
            </span>
            <div>
              <h3>{l.name}</h3>
              <p>{l.kind}</p>
            </div>
          </li>
        ))}
      </ul>
      <dl className="toolkit">
        {toolkit.map((g) => (
          <div key={g.area}>
            <dt>{g.area}</dt>
            <dd>{g.tools.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function Timeline({
  items,
}: {
  items: { title: string; date: string; description: string }[];
}) {
  return (
    <ol className="timeline">
      {items.map((t) => (
        <li key={t.title}>
          <p className="accent">{t.date}</p>
          <h3>{t.title}</h3>
          {t.description && <p>{t.description}</p>}
        </li>
      ))}
    </ol>
  );
}

function Contact() {
  return (
    <ul className="routes">
      {socials.map((s) => (
        <li key={s.name}>
          <a href={s.href} target="_blank" rel="noopener noreferrer">
            <strong>{s.name}</strong>
            <span>{s.handle}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export const panels: Record<PlaceId, ReactNode> = {
  about: <About />,
  experience: <Experience />,
  projects: <Projects />,
  skills: <Skills />,
  training: <Timeline items={trainings} />,
  education: <Timeline items={schools.map((s) => ({ ...s, title: s.name }))} />,
  contact: <Contact />,
};
