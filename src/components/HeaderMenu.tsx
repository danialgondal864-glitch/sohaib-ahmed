"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { HIRE_ME_HREF } from "@/lib/site-links";

const links = [
  ["Home", "/"],
  ["About", "/about"],
  ["Projects", "/projects"],
  ["Research & Blogs", "/blogs"],
  ["Contact", "/contact"]
];

export default function HeaderMenu({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [open, setOpen] = useState(false);
  const guestPostHref = isAuthenticated ? "/guest-post" : "/login?next=%2Fguest-post";

  function closeMenu() {
    setOpen(false);
  }

  return (
    <>
      <nav className={open ? "nav-links show" : "nav-links"} aria-label="Main navigation">
        {links.map(([name, href]) => (
          <Link key={href} href={href} onClick={closeMenu}>{name}</Link>
        ))}
        <div className="nav-cta-group">
          <Link className="guest-post-link" href={guestPostHref} onClick={closeMenu}>
            Share Your Story
          </Link>
          <Link className="hire-me-link" href={HIRE_ME_HREF} onClick={closeMenu}>
            Hire Me
          </Link>
        </div>
        <div className="mobile-auth-links">
          {isAuthenticated ? (
            <Link href="/dashboard" onClick={closeMenu}>Dashboard</Link>
          ) : (
            <>
              <Link href="/login" onClick={closeMenu}>Log in</Link>
              <Link className="button button-small" href="/signup" onClick={closeMenu}>
                Get started <span>↗</span>
              </Link>
            </>
          )}
        </div>
      </nav>
      <div className="nav-actions">
        {isAuthenticated ? (
          <Link className="dashboard-link" href="/dashboard">Dashboard</Link>
        ) : (
          <>
            <Link className="login-link" href="/login">Log in</Link>
            <Link className="button button-small" href="/signup">Get started <span>↗</span></Link>
          </>
        )}
      </div>
      <button
        className="menu-toggle"
        aria-label={open ? "Close menu" : "Toggle menu"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        type="button"
      >
        {open ? <X /> : <Menu />}
      </button>
    </>
  );
}
