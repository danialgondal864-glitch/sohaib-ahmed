import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, Cloud, Server, ShieldCheck, GitBranch, Terminal, Cpu } from "lucide-react";
import Image from "next/image";
import { freelanceProjects, profile } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { isProjectContent, type ProjectContent } from "@/lib/projects";
import { getProjectImage, matchesProjectKeyword } from "@/lib/project-images";
import { getSiteSettings } from "@/lib/settings";
import ArticleCard from "@/components/ArticleCard";
import type { PostCardData } from "@/lib/posts";

const HOME_PROJECT_ORDER = ["forex", "bus", "lead craft"];

export const metadata: Metadata = {
  title: "Sohaib Ahmed | Cloud and DevOps Engineer",
  description: "Freelance cloud and DevOps engineer. I set up servers, CI/CD, DNS and HTTPS so your web app stays live and secure.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Sohaib Ahmed | Cloud and DevOps Engineer",
    description: "I get your app online and keep it running.",
    type: "website",
    url: "/"
  }
};

export default async function Home() {
  const settings = await getSiteSettings();
  let posts: PostCardData[] = [];
  let projects: ProjectContent[] = [];

  try {
    const supabase = await createClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("posts")
        .select("id, title, slug, category, content_type, excerpt, read_time, created_at, cover_image_url, duration_seconds, tags")
        .eq("published", true)
        .eq("workflow_status", "published")
        .order("published_at", { ascending: false })
        .limit(3);

      if (error) {
        console.error("Unable to load home page publications.", error.code);
      } else {
        posts = data ?? [];
      }

      const { data: projectRows, error: projectsError } = await supabase
        .from("projects")
        .select("title, slug, project_url, summary, description, stack, featured, published, sort_order")
        .eq("published", true)
        .order("featured", { ascending: false })
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (projectsError && projectsError.code !== "PGRST205" && projectsError.code !== "42P01") {
        throw new Error(`Unable to load home page projects: ${projectsError.message}`);
      }

      const rows: unknown = projectRows ?? [];
      if (!Array.isArray(rows) || !rows.every(isProjectContent)) {
        throw new Error("The home page projects table returned invalid data.");
      }
      projects = rows.length > 0 ? rows : getFreelanceProjects();
    }
  } catch (error) {
    unstable_rethrow(error);
    console.error(
      "Unable to initialize home page publications.",
      error instanceof Error ? error.message : "unknown_error"
    );
  }
  if (projects.length === 0) {
    projects = getFreelanceProjects();
  }

  const preferredProjects: ProjectContent[] = [];
  for (const keyword of HOME_PROJECT_ORDER) {
    const project = projects.find((candidate) =>
      !preferredProjects.some((selected) => selected.slug === candidate.slug) &&
      matchesProjectKeyword(candidate, keyword)
    );
    if (project) {
      preferredProjects.push(project);
    }
  }
  const selectedProjectSlugs = new Set(preferredProjects.map((project) => project.slug));
  const homeProjects = [
    ...preferredProjects,
    ...projects.filter((project) => !selectedProjectSlugs.has(project.slug))
  ].slice(0, 3);

  const icons = [Cloud, Server, ShieldCheck, GitBranch, Terminal, Cpu];

  return (
    <>
      <section className="hero">
        <div className="hero-grid" />
        <div className="container hero-content">
          <div className="hero-copy">
            <span className="status"><i /> AVAILABLE FOR FREELANCE PROJECTS</span>
            {settings.announcement && (
              <p className="hero-announcement" role="note">{settings.announcement}</p>
            )}
            <p className="eyebrow">COMPUTER SCIENCE · CLOUD · DEVOPS</p>
            <h1>I get your app online and keep it running.</h1>
            <p className="hero-lead">Cloud and DevOps engineer. I set up the server, the CI/CD pipeline, the domain and HTTPS, so your web app is live, secure and updates without downtime.</p>
            <div className="hero-actions">
              <Link className="button" href="/contact">
                Get a free quote <ArrowUpRight size={17} />
              </Link>
              <Link className="button button-ghost" href="/projects">See my work</Link>
            </div>
            <div className="hero-meta">
              <span>📍 Sargodha, Pakistan</span>
              <span>Linux · Cloud · Infrastructure</span>
            </div>
          </div>
          <div className="terminal-card">
            <div className="terminal-head">
              <div className="dots"><i /><i /><i /></div>
              <span>sohaib@cloud:~</span>
              <span>•••</span>
            </div>
            <div className="terminal-body">
              <p className="terminal-muted"># a little about my approach</p>
              <p><b>const</b> engineer = {"{"}</p>
              <p className="indent"><em>focus</em>: <strong>{'"Reliable systems"'}</strong>,</p>
              <p className="indent"><em>interests</em>: [</p>
              <p className="indent2">{'"Linux", "Cloud",'}</p>
              <p className="indent2">{'"DevOps", "Automation"'}</p>
              <p className="indent">],</p>
              <p className="indent"><em>mindset</em>: <strong>{'"Always learning"'}</strong></p>
              <p>{"}"};</p>
              <div className="terminal-prompt">
                <span>➜</span> ready_to_build<span className="cursor">_</span>
              </div>
            </div>
            <div className="terminal-foot">
              <span><i /> SYSTEMS THINKING</span>
              <span>01 / 04</span>
            </div>
          </div>
        </div>
        <div className="hero-bottom container">
          <span>SCROLL TO EXPLORE</span>
          <span className="line" />
        </div>
      </section>

      <section className="section container" id="services">
        <div className="section-heading">
          <div>
            <p className="eyebrow">FREELANCE SERVICES</p>
            <h2>What I can do <span className="gradient-text">for you.</span></h2>
          </div>
        </div>
        <div className="skill-grid">
          <article className="skill-card">
            <Cloud />
            <h3>Cloud deployment</h3>
            <p>Your app running on a Linux server you control.</p>
            <ul>
              <li>Oracle Cloud or AWS (EC2, S3, IAM)</li>
              <li>SSH setup, services, and firewall</li>
              <li>API and database connectivity</li>
            </ul>
            <a className="text-link" href="mailto:sohaibg446@gmail.com?subject=Quote%3A%20Cloud%20deployment">Get a quote ↗</a>
          </article>
          <article className="skill-card">
            <GitBranch />
            <h3>CI/CD and hosting</h3>
            <p>Every push to GitHub builds and releases your app automatically.</p>
            <ul>
              <li>GitHub Actions and Vercel</li>
              <li>Automated builds</li>
              <li>Zero-downtime releases</li>
            </ul>
            <a className="text-link" href="mailto:sohaibg446@gmail.com?subject=Quote%3A%20CI%2FCD%20setup">Get a quote ↗</a>
          </article>
          <article className="skill-card">
            <ShieldCheck />
            <h3>Domain, DNS and HTTPS</h3>
            <p>Your site on your own domain with a valid certificate.</p>
            <ul>
              <li>Custom domain routing</li>
              <li>DNS management</li>
              <li>SSL/HTTPS certificates</li>
            </ul>
            <a className="text-link" href="mailto:sohaibg446@gmail.com?subject=Quote%3A%20Domain%20and%20HTTPS">Get a quote ↗</a>
          </article>
          {/* TODO: if real mobile app projects are completed, add a mobile app development service here. */}
        </div>
        <p className="fine-print" style={{ marginTop: 20 }}>
          Fixed-price projects and hourly contracts. Free 15-minute consultation.
        </p>
      </section>

      <section className="section container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">WHAT I WORK WITH</p>
            <h2>Technology with <span className="gradient-text">purpose.</span></h2>
          </div>
          <p className="section-note">
            Building a strong foundation across systems, infrastructure and modern development practices.
          </p>
        </div>
        <div className="skill-grid">
          {profile.skills.slice(0, 6).map((skill, index) => {
            const Icon = icons[index];
            return (
              <div className="skill-card" key={skill.group}>
                <Icon />
                <h3>{skill.group}</h3>
                <p>{skill.items.slice(0, 4).join(" · ")}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">SELECTED EXPERIENCE</p>
              <h2>Work in <span className="gradient-text">practice.</span></h2>
            </div>
            <Link className="text-link" href="/projects">All projects ↗</Link>
          </div>
          <div className="home-project-grid">
            {homeProjects.map((project) => {
              const projectImage = getProjectImage(project);
              return (
                <article className="home-project-card panel" key={project.slug}>
                  <div className="home-project-media">
                    {projectImage ? (
                      <Image
                        className="home-project-image"
                        src={projectImage}
                        alt={`Screenshot of ${project.title}`}
                        width={1280}
                        height={720}
                        sizes="(max-width: 620px) 100vw, (max-width: 850px) 50vw, 33vw"
                        loading="lazy"
                        unoptimized
                      />
                    ) : (
                      <div className="project-visual home-project-fallback" aria-hidden="true">
                        <div className="orbit" />
                        <div className="orbit orbit-two" />
                        <div className="server-stack">
                          <Server size={46} />
                          <span>SERVER INFRASTRUCTURE</span>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="home-project-content">
                    <span className="eyebrow">{project.featured ? "FEATURED PROJECT" : "PROJECT"}</span>
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    <div className="tag-row">
                      {project.stack.map((item) => <span key={item}>{item}</span>)}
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
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {posts.length > 0 && (
        <section className="section container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">IDEAS, RESEARCH & DISCOVERY</p>
              <h2>Stay curious. <span className="gradient-text">Keep exploring.</span></h2>
            </div>
            <Link className="text-link" href="/blogs">Visit the knowledge hub ↗</Link>
          </div>
          <div className="article-grid">
            {posts.map((post) => <ArticleCard key={post.id} post={post} />)}
          </div>
        </section>
      )}

      <section className="cta-section container">
        <div>
          <p className="eyebrow">HAVE A PROJECT OR AN IDEA?</p>
          <h2>Let’s build something<br /><span className="gradient-text">meaningful.</span></h2>
        </div>
        <Link className="button" href="/contact">Start a conversation <ArrowUpRight /></Link>
      </section>
    </>
  );
}

function getFreelanceProjects(): ProjectContent[] {
  return freelanceProjects.map((project) => ({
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
}
