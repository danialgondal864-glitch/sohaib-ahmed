import Link from "next/link";
import { redirect } from "next/navigation";
import NextImage from "next/image";
import { ArrowRight, BookOpenText, Image, Mic2, Video } from "lucide-react";
import { completeOnboarding } from "@/app/welcome/actions";
import { requireUser } from "@/lib/auth/user";
import { resolvePostLoginPath } from "@/lib/auth/redirect";
import { profile } from "@/lib/data";
import { getSiteSettings } from "@/lib/settings";
import { HIRE_ME_HREF } from "@/lib/site-links";

type WelcomePageProps = {
  searchParams: Promise<{ next?: string }>;
};

const publicationOptions = [
  {
    title: "Written article",
    description: "Share a clear, original article with sources and structured Markdown.",
    next: "/author",
    Icon: BookOpenText
  },
  {
    title: "Video",
    description: "Submit a YouTube or Vimeo link with your summary and show notes.",
    next: "/author",
    Icon: Video
  },
  {
    title: "Image / cover",
    description: "Add an optional cover image to an article, video, or podcast publication.",
    next: "/author",
    Icon: Image
  },
  {
    title: "Podcast",
    description: "Share a podcast publication with an external audio URL.",
    next: "/author",
    Icon: Mic2
  }
];

function ContinueForm({
  next,
  children,
  className = "button"
}: {
  next: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <form action={completeOnboarding}>
      <input type="hidden" name="next" value={next} />
      <button className={className} type="submit">{children}</button>
    </form>
  );
}

export default async function WelcomePage({ searchParams }: WelcomePageProps) {
  const { supabase, user } = await requireUser();
  const { next: requestedNext } = await searchParams;
  const nextPath = resolvePostLoginPath(requestedNext);
  const { data: accountProfile, error: profileError } = await supabase
    .from("profiles")
    .select("onboarding_completed_at")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    throw new Error(`Unable to load onboarding status: ${profileError.message}`);
  }
  if (!accountProfile) {
    throw new Error("Your account profile is missing; the welcome page cannot be shown.");
  }
  if (accountProfile.onboarding_completed_at) {
    redirect(nextPath);
  }

  const settings = await getSiteSettings();
  const { error: seenError } = await supabase
    .from("profiles")
    .update({ onboarding_completed_at: new Date().toISOString() })
    .eq("id", user.id)
    .is("onboarding_completed_at", null);

  if (seenError) {
    throw new Error(`Unable to record the welcome page visit: ${seenError.message}`);
  }

  const socialLinks = settings.socialLinks.filter((link) =>
    ["linkedin", "github"].includes(link.label.trim().toLowerCase())
  );

  return (
    <div className="welcome-page">
      <section className="welcome-hero">
        <div className="container welcome-hero-inner">
          <div className="welcome-intro">
            <p className="eyebrow">YOUR FIRST VISIT</p>
            <h1>Welcome.<br /><span className="gradient-text">Let&apos;s get you started.</span></h1>
            <p>Meet the person behind the platform, explore ways to contribute, and find the right next step.</p>
          </div>
          <div className="welcome-profile-card panel">
            <NextImage
              className="welcome-avatar"
              src="/images/sohaib-portrait.webp"
              alt="Sohaib Ahmed Gondal"
              width={800}
              height={1200}
              sizes="(max-width: 620px) 112px, 150px"
              priority
            />
            <div>
              <p className="eyebrow">MEET THE HOST</p>
              <h2>Sohaib Ahmed Gondal</h2>
              <p>{profile.summary}</p>
              <div className="welcome-social-links">
                {socialLinks.map((link) => (
                  <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section container" aria-labelledby="welcome-skills-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">CURRENT FOCUS</p>
            <h2 id="welcome-skills-heading">Skills and <span className="gradient-text">technologies.</span></h2>
          </div>
        </div>
        <div className="welcome-skill-groups">
          {profile.skills.map((skill) => (
            <section className="panel" key={skill.group}>
              <h3>{skill.group}</h3>
              <div className="tag-row">
                {skill.items.map((item) => <span key={item}>{item}</span>)}
              </div>
            </section>
          ))}
        </div>
      </section>

      <section className="section section-alt" aria-labelledby="welcome-publish-heading">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">PUBLISH YOUR POST</p>
              <h2 id="welcome-publish-heading">Choose a way to <span className="gradient-text">contribute.</span></h2>
            </div>
            <Link className="text-link" href="/guest-post">Read contributor guidelines ↗</Link>
          </div>
          <div className="welcome-publication-grid">
            {publicationOptions.map(({ title, description, next, Icon }) => (
              <ContinueForm key={title} next={next} className="welcome-publication-card">
                <Icon aria-hidden="true" />
                <span>
                  <strong>{title}</strong>
                  <small>{description}</small>
                </span>
                <ArrowRight aria-hidden="true" />
              </ContinueForm>
            ))}
          </div>
        </div>
      </section>

      <section className="section container welcome-next-steps" aria-label="More ways to connect">
        <article className="panel">
          <p className="eyebrow">HIRE ME</p>
          <h2>Let&apos;s talk about the right opportunity.</h2>
          <p>{profile.careerObjective}</p>
          <ContinueForm next={HIRE_ME_HREF}>Contact Sohaib <ArrowRight size={17} /></ContinueForm>
        </article>
        <article className="panel">
          <p className="eyebrow">ASK A QUESTION</p>
          <h2>Need help getting started?</h2>
          <p>Browse contributor answers or get in touch if your question is not covered.</p>
          <div className="welcome-question-actions">
            <ContinueForm next="/guest-post#guest-post-faq" className="button button-ghost">
              Read the FAQ
            </ContinueForm>
            <ContinueForm next="/contact" className="button button-ghost">
              Contact
            </ContinueForm>
          </div>
        </article>
      </section>

      <div className="container welcome-finish">
        <ContinueForm next="/dashboard" className="button button-ghost">
          Skip / Continue to dashboard
        </ContinueForm>
      </div>
    </div>
  );
}
