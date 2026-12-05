import type { Metadata } from "next";
import "./globals.css";
import "./research.css";
import "./admin.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { unstable_rethrow } from "next/navigation";
import { DEFAULT_SITE_SETTINGS, getSiteSettings } from "@/lib/settings";

async function getSafeSiteSettings() {
  try {
    return await getSiteSettings();
  } catch (error) {
    unstable_rethrow(error);
    console.error(
      "Falling back to default website settings in the root layout.",
      error instanceof Error ? error.message : "Unknown settings error."
    );
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSafeSiteSettings();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://sohaib-ahmed-five.vercel.app").replace(/\/+$/, "");
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: "Sohaib Ahmed | Cloud and DevOps Engineer",
      template: "%s | Sohaib Ahmed"
    },
    description: settings.seoDescription,
    icons: {
      icon: "/favicon.ico"
    },
    openGraph: {
      title: "Sohaib Ahmed | Cloud and DevOps Engineer",
      description: settings.seoDescription,
      type: "website",
      url: siteUrl
    }
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSafeSiteSettings();
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: "Sohaib Ahmed",
              jobTitle: "Cloud and DevOps engineer",
              url: "https://sohaib-ahmed-five.vercel.app",
              sameAs: [
                "https://github.com/asifgondal786",
                "https://linkedin.com/in/sohaib-ahmed-gondal-517a98225"
              ]
            })
          }}
        />
        <Header />
        <main>{children}</main>
        <Footer settings={settings} />
      </body>
    </html>
  );
}