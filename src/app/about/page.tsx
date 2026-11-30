import type { Metadata } from "next";
import { profile } from "@/lib/data";

export const metadata: Metadata = {
  title: "About Sohaib Ahmed | Cloud and DevOps Engineer",
  description: "About Sohaib Ahmed, a cloud and DevOps engineer in Sargodha taking freelance deployment, CI/CD and DNS/HTTPS projects.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Sohaib Ahmed",
    description: "Freelance cloud and DevOps engineer in Sargodha, Pakistan.",
    type: "website",
    url: "/about"
  }
};

export default function About() {
  return (
    <div className="page-shell container">
      <div className="page-intro">
        <p className="eyebrow">ABOUT ME</p>
        <h1>Cloud and DevOps,<br /><span className="gradient-text">done carefully.</span></h1>
        <p>
          I am a Computer Science graduate from the University of Lahore. I take freelance projects
          that put web apps online: Linux servers, CI/CD, DNS and HTTPS.
        </p>
        <p className="status"><i /> Available for freelance projects</p>
      </div>

      <section className="section-inner">
        <p className="eyebrow">EXPERIENCE</p>
        <h2>Experience</h2>
        {profile.experience.map((experience) => (
          <article className="panel timeline-item" key={`${experience.company}-${experience.role}`}>
            <span className="timeline-date">{experience.period}</span>
            <h3>{experience.role}, {experience.company}</h3>
            <p>{experience.location}</p>
            <ul>
              {experience.responsibilities.map((responsibility) => (
                <li key={responsibility}>{responsibility}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section className="section-inner">
        <p className="eyebrow">EDUCATION</p>
        <h2>Education</h2>
        <div className="two-col">
          {profile.education.map((education) => (
            <div className="panel timeline-item" key={education.degree}>
              <span className="timeline-date">{education.years}</span>
              <h3>{education.degree}</h3>
              <p>{education.school}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section-inner">
        <p className="eyebrow">TECHNICAL TOOLKIT</p>
        <h2>Skills</h2>
        <div className="skill-grid">
          {[
            {
              group: "Cloud and DevOps",
              items: ["AWS (EC2, S3, IAM)", "Oracle Cloud", "Docker", "Git and GitHub", "CI/CD pipelines", "Vercel"]
            },
            {
              group: "Linux administration",
              items: ["Ubuntu", "CentOS", "Windows Server", "SSH", "File permissions", "Processes and services", "Cron jobs", "Monitoring", "Troubleshooting"]
            },
            {
              group: "Networking and security",
              items: ["TCP/IP", "DNS", "HTTP/HTTPS", "Ports and firewalls", "IAM", "Virtualization", "Security fundamentals"]
            },
            {
              group: "Scripting",
              items: ["Bash", "Python", "JavaScript", "VS Code"]
            }
          ].map((skill) => (
            <div className="skill-card" key={skill.group}>
              <h3>{skill.group}</h3>
              <div className="tag-row">
                {skill.items.map((item) => <span key={item}>{item}</span>)}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <p className="eyebrow">LEARNING NOW</p>
        <h2>Learning now</h2>
        <div className="tag-row">
          {[
            "Linux Administration",
            "AWS Cloud Practitioner (In Progress)",
            "Docker and containerization (In Progress)",
            "Git and GitHub (Completed)",
            "Bash scripting (Self Learning)",
            "Networking fundamentals (Self Learning)"
          ].map((item) => <span key={item}>{item}</span>)}
        </div>
      </section>
    </div>
  );
}
