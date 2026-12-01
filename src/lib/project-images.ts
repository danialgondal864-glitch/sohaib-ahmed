import type { ProjectContent } from "@/lib/projects";

type ProjectImageSource = Pick<ProjectContent, "slug" | "title"> & {
  image?: unknown;
};

const PROJECT_IMAGES = [
  { keyword: "forex", path: "/images/forexcompanion.png" },
  { keyword: "bus", path: "/images/bus-tracking.png" },
  { keyword: "lead craft", path: "/images/lead-craft-ai.png" },
  { keyword: "unified", path: "/images/unified-school.png" },
  { keyword: "school", path: "/images/unified-school.png" },
  { keyword: "careerbridge", path: "/images/careerbridge.png" },
  { keyword: "paw", path: "/images/paw-favortees.png" }
];

function getProjectSearchText(project: Pick<ProjectContent, "slug" | "title">): string {
  return `${project.slug} ${project.title}`
    .toLowerCase()
    .replace(/[-_]+/g, " ");
}

export function matchesProjectKeyword(
  project: Pick<ProjectContent, "slug" | "title">,
  keyword: string
): boolean {
  return getProjectSearchText(project).includes(keyword.toLowerCase());
}

export function getProjectImage(project: ProjectImageSource): string | null {
  if (typeof project.image === "string" && project.image.trim()) {
    return project.image.trim();
  }

  return PROJECT_IMAGES.find(({ keyword }) => matchesProjectKeyword(project, keyword))?.path ?? null;
}
