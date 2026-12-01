export const CONTACT_SERVICES = [
  {
    slug: "web-app",
    label: "Web App Development",
    subject: "Web App Development inquiry"
  },
  {
    slug: "devops",
    label: "DevOps Engineering",
    subject: "DevOps Engineering inquiry"
  },
  {
    slug: "cross-platform",
    label: "Cross-platform app inquiry",
    subject: "Cross-platform app inquiry"
  },
  {
    slug: "mobile",
    label: "Mobile app inquiry",
    subject: "Mobile app inquiry"
  }
] as const;

export function getContactService(value: unknown): (typeof CONTACT_SERVICES)[number] | null {
  return CONTACT_SERVICES.find((service) => service.slug === value) ?? null;
}
