import Link from "next/link";
import { redirect } from "next/navigation";
import NextImage from "next/image";
import { ArrowRight } from "lucide-react";
import { chooseWelcomeIntent, skipWelcome } from "@/app/welcome/actions";
import { requireUser } from "@/lib/auth/user";
import { resolveAuthenticatedLanding } from "@/lib/auth/redirect";
import { CONTACT_SERVICES } from "@/lib/contact-services";
import { profile } from "@/lib/data";
import { getSiteSettings } from "@/lib/settings";

type WelcomePageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default async function WelcomePage({ searchParams }: WelcomePageProps) {
  const { supabase, user } = await requireUser();
  const { next: requestedNext } = await searchParams;
  const { data: accountProfile, error: profileError } = await supabase
    .from("profiles")
    .select("onboarding_completed_at, preferred_landing")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    throw new Error(`Unable to load onboarding status: ${profileError.message}`);
  }
  if (!accountProfile) {
    throw new Error("Your account profile is missing; the welcome page cannot be shown.");
  }
  if (accountProfile.onboarding_completed_at) {
    redirect(resolveAuthenticatedLanding(accountProfile, requestedNext));
  }

  const settings = await getSiteSettings();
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

      <section className="section section-alt" aria-labelledby="welcome-intent-heading">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">YOUR NEXT STEP</p>
              <h2 id="welcome-intent-heading">How would you like to <span className="gradient-text">continue?</span></h2>
            </div>
            <Link className="text-link" href="/guest-post">Read contributor guidelines ↗</Link>
          </div>
          <div className="welcome-intent-grid">
            <article className="panel welcome-intent-card">
              <p className="eyebrow">AUTHOR</p>
              <h3>Continue as Author</h3>
              <p>Open Author Studio to draft or submit original work.</p>
              <form action={chooseWelcomeIntent}>
                <input type="hidden" name="preferred_landing" value="author" />
                <button className="button" type="submit">Continue as Author <ArrowRight size={17} /></button>
              </form>
            </article>
            <article className="panel welcome-intent-card">
              <p className="eyebrow">HIRE ME</p>
              <h3>Start an inquiry</h3>
              <p>Choose a topic to prefill the contact form. You can edit the subject before sending.</p>
              <form action={chooseWelcomeIntent}>
                <input type="hidden" name="preferred_landing" value="hire" />
                <label htmlFor="welcome-service">Inquiry topic</label>
                <select id="welcome-service" name="service" defaultValue="web-app">
                  {CONTACT_SERVICES.map((service) => (
                    <option key={service.slug} value={service.slug}>{service.label}</option>
                  ))}
                </select>
                <button className="button" type="submit">Continue to contact <ArrowRight size={17} /></button>
              </form>
            </article>
            <article className="panel welcome-intent-card">
              <p className="eyebrow">EXPLORE</p>
              <h3>Just explore</h3>
              <p>Go to the public homepage and browse at your own pace.</p>
              <form action={chooseWelcomeIntent}>
                <input type="hidden" name="preferred_landing" value="explore" />
                <button className="button button-ghost" type="submit">Explore the site <ArrowRight size={17} /></button>
              </form>
            </article>
          </div>
        </div>
      </section>

      <div className="container welcome-finish">
        <form action={skipWelcome}>
          <button className="button button-ghost" type="submit">Skip and continue to dashboard</button>
        </form>
      </div>
    </div>
  );
}
