import "./projects.css";
import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import Image from "next/image";
import { ArrowUpRight, Server } from "lucide-react";
import { freelanceProjects } from "@/lib/data";
import { isProjectContent, type ProjectContent } from "@/lib/projects";
import { getProjectImage } from "@/lib/project-images";
import { createClient } from "@/lib/supabase/server";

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

async function getProjects(): Promise<ProjectContent[]> {
  const fallbackProjects = () => freelanceProjects.map((project) => ({
    title: project.title,
    slug: project.slug,
    project_url: project.projectUrl,
    summary: project.description,
    description: project.description,
    stack: project.stack,
    featured: false,
    published: true,
    sort_order: 0
  }));

  try {
    const supabase = await createClient();
    if (!supabase) {
      return fallbackProjects();
    }
    const { data, error } = await supabase
      .from("projects")
      .select("title, slug, project_url, summary, description, stack, featured, published, sort_order")
      .eq("published", true)
      .order("featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error && error.code !== "PGRST205" && error.code !== "42P01") {
      throw new Error(`Unable to load portfolio projects: ${error.message}`);
    }

    const projectRows: unknown = data ?? [];
    if (!Array.isArray(projectRows) || !projectRows.every(isProjectContent)) {
      throw new Error("The portfolio projects table returned invalid data.");
    }

    return projectRows.length > 0 ? projectRows : fallbackProjects();
  } catch (error) {
    unstable_rethrow(error);
    console.error(
      "Falling back to static portfolio projects.",
      error instanceof Error ? error.message : "Unknown projects error."
    );
    return fallbackProjects();
  }
}

export default async function Projects() {
  const projects = await getProjects();

  return (
    <div className="page-shell container">
      <div className="page-intro">
        <p className="eyebrow">PROJECTS & TECHNICAL PORTFOLIO</p>
        <h1>Selected work.<br /><span className="gradient-text">Built and deployed.</span></h1>
        <p>Practical projects across cloud deployment, infrastructure, CI/CD and web applications.</p>
      </div>

      <div className="project-list">
        {projects.map((project) => {
          const projectImage = getProjectImage(project);
          return (
            <article className="project-detail panel" key={project.slug}>
              {projectImage ? (
                <Image
                  className="project-screenshot"
                  src={projectImage}
                  alt={`Screenshot of ${project.title}`}
                  width={1280}
                  height={720}
                  sizes="(max-width: 620px) 100vw, 50vw"
                  loading="lazy"
                  unoptimized
                />
              ) : (
                <div className="project-visual project-visual-large" aria-hidden="true">
                  <div className="orbit" />
                  <div className="orbit orbit-two" />
                  <div className="server-stack">
                    <Server size={64} />
                    <span>SERVER INFRASTRUCTURE</span>
                  </div>
                </div>
              )}
              <div>
                <p className="eyebrow">
                  {project.featured ? "FEATURED PROJECT" : "PROJECT"}
                </p>
                <h2>{project.title}</h2>
                <p>{project.description}</p>
                <div className="tag-row">
                  {project.stack.map((technology) => <span key={technology}>{technology}</span>)}
                </div>
                {project.project_url ? (
                  <a
                    className="button button-ghost"
                    href={project.project_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Visit project <ArrowUpRight size={16} />
                  </a>
                ) : null}
                {/* TODO: missing live project URL for {project.title} */}
              </div>
            </article>
          );
        })}
      </div>

      {/* TODO: missing live URLs: Bus Tracking System, Lead Craft AI, CareerBridge, Paw Favortees */}
    </div>
  );
}
