import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import Link from "next/link";
import { ArrowRight, BookOpenText, CheckCircle2, FileText, Image, Mic2, Video } from "lucide-react";
import GuestPostFaqList from "@/components/GuestPostFaqList";
import { createClient } from "@/lib/supabase/server";
import { serializeFaqStructuredData, type GuestPostFaq } from "@/lib/guest-post-faqs";

export const metadata: Metadata = {
  title: "Guest Post | Share Your Story",
  description: "Share useful technology research, articles, videos, or podcasts with the Sohaib Ahmed community.",
  alternates: { canonical: "/guest-post" },
  openGraph: {
    title: "Guest Post | Share Your Story",
    description: "Share an original technology publication for administrator review.",
    type: "website",
    url: "/guest-post"
  }
};

const benefits = [
  {
    title: "Share practical knowledge",
    description: "Contribute original, clear material that helps readers understand technology and solve real problems."
  },
  {
    title: "Build a public portfolio",
    description: "Published work can be connected to an author profile that you choose to make public."
  },
  {
    title: "Keep editorial control",
    description: "Save a private draft, review it, then submit it when it is ready for administrator review."
  }
];

const processSteps = [
  ["01", "Draft", "Write in Markdown or add your external video or audio link. Your saved draft stays private."],
  ["02", "Submit", "Send the finished draft to the administrator review queue from the Author Studio."],
  ["03", "Review", "The administrator reviews the submission and may approve it or request changes."],
  ["04", "Publish", "Approved work becomes public after the administrator publishes it."]
];

const formats = [
  { title: "Article", description: "A focused written article with a summary, Markdown body, and sources.", Icon: FileText },
  { title: "Video", description: "A video publication linked from YouTube or Vimeo.", Icon: Video },
  { title: "Podcast", description: "A podcast publication linked to an external audio URL.", Icon: Mic2 },
  { title: "Cover image", description: "Optional cover artwork for a publication; image-only posts are not a separate type.", Icon: Image }
];

export default async function GuestPostPage() {
  const supabase = await createClient();
  let faqs: GuestPostFaq[] = [];
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("guest_post_faqs")
        .select("id, question, answer, status, sort_order, created_at")
        .eq("status", "published")
        .order("sort_order")
        .order("created_at");

      if (error) {
        throw new Error(`Unable to load guest post FAQs: ${error.message}`);
      }

      faqs = (data ?? []) as GuestPostFaq[];
    } catch (error) {
      unstable_rethrow(error);
      console.error(
        "Unable to load guest post FAQs.",
        error instanceof Error ? error.message : "Unknown FAQ lookup error."
      );
    }
  }

  const structuredData = serializeFaqStructuredData(faqs);

  return (
    <div className="guest-post-page">
      <section className="guest-post-hero">
        <div className="container guest-post-hero-inner">
          <div className="guest-post-hero-copy">
            <p className="eyebrow">GUEST CONTRIBUTIONS</p>
            <h1>Share your story.<br /><span className="gradient-text">Help others build.</span></h1>
            <p>
              Publish practical ideas, carefully researched explainers, or useful technical lessons
              for readers exploring cloud, DevOps, AI, and emerging technologies.
            </p>
            <div className="hero-actions">
              <Link className="button" href="/author">Start writing <ArrowRight size={17} /></Link>
              <a className="button button-ghost" href="#guest-post-guidelines">Read the guidelines</a>
            </div>
          </div>
          <div className="guest-post-hero-card" aria-hidden="true">
            <BookOpenText size={42} />
            <span>IDEAS → DRAFT → REVIEW → PUBLISH</span>
          </div>
        </div>
      </section>

      <section className="section container" aria-labelledby="guest-benefits-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">WHY CONTRIBUTE</p>
            <h2 id="guest-benefits-heading">Make useful knowledge <span className="gradient-text">travel further.</span></h2>
          </div>
        </div>
        <div className="guest-post-benefits">
          {benefits.map((benefit) => (
            <article className="panel" key={benefit.title}>
              <CheckCircle2 aria-hidden="true" />
              <h3>{benefit.title}</h3>
              <p>{benefit.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="guest-process-heading">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">HOW IT WORKS</p>
              <h2 id="guest-process-heading">A clear path from idea to <span className="gradient-text">publication.</span></h2>
            </div>
          </div>
          <ol className="guest-post-process">
            {processSteps.map(([number, title, description]) => (
              <li className="panel" key={number}>
                <span className="guest-post-step-number">{number}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section container" id="guest-post-guidelines" aria-labelledby="guest-guidelines-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">SUBMISSION GUIDELINES</p>
            <h2 id="guest-guidelines-heading">Thoughtful, original, <span className="gradient-text">well-sourced.</span></h2>
          </div>
          <p className="section-note">There is no fixed article word count. Keep the work focused, readable, and detailed enough to support its main points.</p>
        </div>
        <div className="guest-post-formats">
          {formats.map(({ title, description, Icon }) => (
            <article className="panel" key={title}>
              <Icon aria-hidden="true" />
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
        <div className="guest-post-guideline-panel panel">
          <h3>Before you submit</h3>
          <ul>
            <li>Submit work you created or have permission to publish; credit sources and third-party assets.</li>
            <li>Add source titles and URLs, and distinguish verified facts, research findings, opinions, and proposed solutions.</li>
            <li>Use Markdown for article formatting. Raw HTML is not rendered.</li>
            <li>Video links support YouTube or Vimeo; podcast submissions need an external audio URL.</li>
            <li>Optional cover uploads support JPEG, PNG, WebP, GIF, or AVIF up to 5 MB.</li>
          </ul>
        </div>
      </section>

      <section className="section section-alt" id="guest-post-faq" aria-labelledby="guest-faq-heading">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">QUESTIONS & ANSWERS</p>
              <h2 id="guest-faq-heading">Guest post <span className="gradient-text">FAQ.</span></h2>
            </div>
          </div>
          {faqs.length > 0 ? (
            <GuestPostFaqList faqs={faqs} />
          ) : (
            <div className="empty-research"><p>Guest post FAQs are not published yet. Please contact us if you need help.</p></div>
          )}
          <p className="guest-faq-contact">
            Still have a question? <Link href="/contact">Contact Sohaib</Link>.
          </p>
        </div>
      </section>

      {faqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: structuredData }}
        />
      )}
    </div>
  );
}
