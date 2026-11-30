export const profile = {
  name: "Sohaib Ahmed",
  role: "Computer Science Graduate",
  headline: "Building reliable infrastructure. Exploring intelligent technologies.",
  summary: "Computer Science graduate from the University of Lahore with practical experience in Linux system administration, cloud deployment, DevOps workflows, and web application infrastructure. Skilled in managing cloud-based Linux servers via SSH, DNS and HTTPS routing, permissions and process management, containerization fundamentals, and production troubleshooting.",
  careerObjective: "Seeking a System Administrator, Cloud Support, or Junior DevOps Engineer role to maintain secure, reliable IT infrastructure.",
  email: "sohaibg446@gmail.com",
  phones: ["0321-5085443", "0314-3310064"],
  location: "Yusuf Town, 49 Tail, Sargodha, Punjab, Pakistan",
  experience: [
    {
      role: "Intern",
      company: "SparkSolution",
      period: "November 2026 – Present",
      location: "Sargodha, Punjab, Pakistan",
      responsibilities: [
        "Assisting with server administration, cloud application deployment, environment configuration, and day-to-day technical operations.",
        "Supporting Git/GitHub workflows, DNS/HTTPS setup, and system troubleshooting across development and production environments."
      ]
    }
  ],
  education: [
    { degree: "BS Computer Science", school: "University of Lahore, Punjab, Pakistan", years: "2022–2026" },
    { degree: "FSc Pre-Engineering", school: "Fazaia Model Inter College, Mushaf Sargodha", years: "2020–2022" },
    { degree: "Matriculation", school: "Air Base Inter College, Mushaf Sargodha", years: "2018–2020" }
  ],
  skills: [
    { group: "Operating Systems", items: ["Linux (Ubuntu, CentOS)", "Windows Server"] },
    { group: "System Administration", items: ["Linux Administration", "SSH & Remote Access", "File Permissions (chmod/chown)", "Process & Service Management", "Cron Jobs / Scheduling", "System Monitoring", "Basic Troubleshooting"] },
    { group: "Cloud & DevOps", items: ["AWS (EC2, S3, IAM)", "Oracle Cloud Infrastructure (OCI)", "Docker & Containerization", "Git & GitHub", "CI/CD Pipelines", "Vercel Cloud Deployment"] },
    { group: "Networking & Security", items: ["TCP/IP", "DNS Configuration", "HTTP/HTTPS", "Ports & Firewalls", "Virtualization Fundamentals", "IAM / Access Control", "Information Security Basics"] },
    { group: "Scripting and Tools", items: ["Python", "Bash/Shell Scripting", "JavaScript", "VS Code"] }
  ],
  training: [
    "Linux Administration",
    "AWS Cloud Practitioner (In Progress)",
    "Docker & Containerization (In Progress)",
    "Git & GitHub (Completed)",
    "Bash/Shell Scripting (Self Learning)",
    "Networking Fundamentals (Self Learning)"
  ],
  project: {
    title: "Bus Tracking System – Cloud Deployment & Infrastructure",
    stack: ["Oracle Cloud Infrastructure (OCI)", "Linux", "Full-Stack Application"],
    description: "Deployed and administered a full-stack application on an Oracle Cloud Linux VM using SSH for remote server configuration, service management, API/database connectivity, firewall setup, and troubleshooting."
  }
};

export const freelanceProjects = [
  {
    title: "ForexCompanion",
    slug: "forexcompanion",
    description: "An AI-assisted forex co-pilot that combines a 7-indicator consensus engine with an LLM explanation layer. I built it and ran the live deployment, custom DNS and HTTPS routing.",
    stack: ["AI", "DNS", "HTTPS"],
    projectUrl: "https://forexcompanion.trade"
  },
  {
    title: "Bus Tracking System",
    slug: "bus-tracking",
    description: "Deployed and administered a full-stack app on an Oracle Cloud Linux VM: SSH configuration, service management, API and database connectivity, firewall setup and troubleshooting.",
    stack: ["Oracle Cloud", "Linux", "Full-stack"],
    projectUrl: null
  },
  {
    title: "Lead Craft AI",
    slug: "lead-craft-ai",
    description: "AI web application deployed on Vercel with GitHub CI/CD for automated builds and zero-downtime releases.",
    stack: ["Vercel", "GitHub CI/CD"],
    projectUrl: null
  },
  {
    title: "CareerBridge",
    slug: "careerbridge",
    description: "Live web platform with custom-domain routing, DNS management, SSL/HTTPS certificates and cloud hosting.",
    stack: ["DNS", "SSL/HTTPS", "Cloud hosting"],
    projectUrl: null
  },
  {
    title: "Paw Favortees",
    slug: "paw-favortees",
    description: "Responsive web application developed and deployed with Git/GitHub version control and automated cloud deployment.",
    stack: ["Git", "GitHub", "Cloud deployment"],
    projectUrl: null
  }
];