import Link from "next/link";
import { Terminal } from "lucide-react";
import HeaderMenu from "@/components/HeaderMenu";
import { getOptionalUser } from "@/lib/auth/user";

export default async function Header() {
  const session = await getOptionalUser();

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link className="brand" href="/">
          <span className="brand-mark"><Terminal size={19} /></span>
          <span>SOHAIB<span className="accent">.</span></span>
        </Link>
        <HeaderMenu isAuthenticated={Boolean(session)} />
      </div>
    </header>
  );
}
