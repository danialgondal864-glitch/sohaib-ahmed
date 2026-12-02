import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/settings";
import { getContactService } from "@/lib/contact-services";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "Hire Sohaib Ahmed",
  description: "Get a free quote for cloud deployment, CI/CD, hosting, DNS or HTTPS.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Hire Sohaib Ahmed",
    description: "Get a free quote for your cloud or DevOps project.",
    type: "website",
    url: "/contact"
  }
};

type ContactPageProps = {
  searchParams: Promise<{ service?: string | string[] }>;
};

export default async function Contact({ searchParams }: ContactPageProps) {
  const { service: requestedService } = await searchParams;
  const service = typeof requestedService === "string"
    ? getContactService(requestedService)
    : null;
  const settings = await getSiteSettings();
  return (
    <div className="page-shell container">
      <div className="page-intro">
        <p className="eyebrow">CONTACT</p>
        <h1>Good things start<br /><span className="gradient-text">with a conversation.</span></h1>
        <p>For professional opportunities, technical discussions or collaboration, get in touch.</p>
      </div>
      <div className="contact-grid">
        <div className="panel contact-details">
          <p className="eyebrow">CONTACT DETAILS</p>
          <h2>Let&apos;s connect.</h2>
          <p><span className="muted">EMAIL</span><br /><a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a></p>
          {settings.contactPhones.length > 0 && (
            <p><span className="muted">PHONE</span><br />{settings.contactPhones.join(" · ")}</p>
          )}
          {settings.contactLocation && (
            <p><span className="muted">LOCATION</span><br />{settings.contactLocation}</p>
          )}
          <p>
            <span className="muted">LINKEDIN</span><br />
            <a href="https://linkedin.com/in/sohaib-ahmed-gondal-517a98225" target="_blank" rel="noopener noreferrer">
              linkedin.com/in/sohaib-ahmed-gondal-517a98225
            </a>
          </p>
          <p>
            <span className="muted">GITHUB</span><br />
            <a href="https://github.com/asifgondal786" target="_blank" rel="noopener noreferrer">
              github.com/asifgondal786
            </a>
          </p>
          {/* TODO: add WhatsApp link */}
          {/* TODO: add Calendly link */}
          <p className="fine-print">Public contact details can be updated in the administrator settings.</p>
        </div>
        <ContactForm
          key={service?.slug ?? "default"}
          contactEmail={settings.contactEmail}
          initialSubject={service?.subject ?? null}
        />
      </div>
    </div>
  );
}
