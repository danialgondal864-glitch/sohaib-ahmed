import "./projects.css";
import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { freelanceProjects } from "@/lib/data";

export const metadata: Metadata = {
  title: "Cloud and DevOps Projects",
  description: "Selected cloud deployment, infrastructure, CI/CD and web application projects by Sohaib Ahmed.",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Cloud and DevOps Projects",
    description: "Selected work across cloud deployment and infrastructure.",
    type: "website",
    url: "/projects"
  }
};

export default function Projects() {
  return (
    <div className="page-shell container">
      <div className="page-intro">
        <p className="eyebrow">PROJECTS & TECHNICAL PORTFOLIO</p>
        <h1>Selected work.<br /><span className="gradient-text">Built and deployed.</span></h1>
        <p>Practical projects across cloud deployment, infrastructure, CI/CD and web applications.</p>
      </div>

      <div className="project-list">
        {freelanceProjects.map((project) => (
          <article className="project-detail panel" key={project.slug}>
            <Image
              className="project-screenshot"
              src={`/images/${project.slug}.png`}
              alt={`Screenshot of ${project.title}`}
              width={1280}
              height={720}
              sizes="(max-width: 620px) 100vw, 50vw"
              loading="lazy"
            />
            <div>
              <p className="eyebrow">PROJECT</p>
              <h2>{project.title}</h2>
              <p>{project.description}</p>
              <div className="tag-row">
                {project.stack.map((technology) => <span key={technology}>{technology}</span>)}
              </div>
              {project.projectUrl ? (
                <a
                  className="button button-ghost"
                  href={project.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Visit project <ArrowUpRight size={16} />
                </a>
              ) : (
                <span className="button button-ghost" aria-disabled="true">
                  Visit project
                  {/* TODO: missing live project URL for {project.title} */}
                </span>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* TODO: missing live URLs: Bus Tracking System, Lead Craft AI, CareerBridge, Paw Favortees */}
    </div>
  );
}
