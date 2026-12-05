"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Menu, Terminal, X } from "lucide-react";
import { HIRE_ME_HREF } from "@/lib/site-links";
import { logout, switchPreferredLanding } from "@/app/auth/actions";

const links = [
  ["Home", "/"],
  ["About", "/about"],
  ["Projects", "/projects"],
  ["Contact", "/contact"]
];

type HeaderMenuProps = {
  isAuthenticated: boolean;
  isAdmin: boolean;
  displayName: string | null;
  avatarUrl: string | null;
  showBlogLink: boolean;
};

function AccountAvatar({ displayName, avatarUrl }: { displayName: string | null; avatarUrl: string | null }) {
  const initials = (displayName ?? "A")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "A";

  return (
    <span className="account-avatar" aria-hidden="true">
      {avatarUrl ? (
        <Image src={avatarUrl} alt="" width={30} height={30} sizes="30px" />
      ) : (
        initials
      )}
    </span>
  );
}

export default function HeaderMenu({ isAuthenticated, isAdmin, displayName, avatarUrl, showBlogLink }: HeaderMenuProps) {
  const [open, setOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const accountTriggerRef = useRef<HTMLButtonElement>(null);

  function closeMenu() {
    setOpen(false);
    setAccountMenuOpen(false);
  }

  useEffect(() => {
    if (!accountMenuOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
        accountTriggerRef.current?.focus();
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (!accountMenuRef.current?.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [accountMenuOpen]);

  function renderAccountLinks() {
    return (
      <>
        {isAdmin && <Link href="/admin" onClick={closeMenu}>Admin</Link>}
        <Link href="/dashboard" onClick={closeMenu}>Dashboard</Link>
        <div className="account-mode-switch">
          <span>Switch mode</span>
          {([
            ["author", "Author"],
            ["hire", "Hire Me"],
            ["explore", "Explore"]
          ] as const).map(([preferredLanding, label]) => (
            <form action={switchPreferredLanding} key={preferredLanding}>
              <input type="hidden" name="preferred_landing" value={preferredLanding} />
              <button type="submit">{label}</button>
            </form>
          ))}
        </div>
        <form action={logout}>
          <button type="submit">Log out</button>
        </form>
      </>
    );
  }

  return (
    <>
      <Link className="brand" href="/" onClick={closeMenu}>
        <span className="brand-mark"><Terminal size={19} /></span>
        <span>SOHAIB<span className="accent">.</span></span>
      </Link>
      <nav className={open ? "nav-links show" : "nav-links"} aria-label="Main navigation">
        {links.map(([name, href]) => (
          <Link key={href} href={href} onClick={closeMenu}>{name}</Link>
        ))}
        {showBlogLink && (
          <Link href="/blogs" onClick={closeMenu}>Research & Blogs</Link>
        )}
        <div className="nav-cta-group">
          <Link className="hire-me-link" href={HIRE_ME_HREF} onClick={closeMenu}>
            Hire me
          </Link>
        </div>
        <div className="mobile-auth-links">
          {isAuthenticated ? (
            <div className="mobile-account">
              <span className="mobile-account-identity">
                <AccountAvatar displayName={displayName} avatarUrl={avatarUrl} />
                <span className="account-display-name">{displayName}</span>
              </span>
              {renderAccountLinks()}
            </div>
          ) : (
            <>
              <Link href="/login" onClick={closeMenu}>Log in</Link>
            </>
          )}
        </div>
      </nav>
      <div className="nav-actions">
        {isAuthenticated ? (
          <div className="account-menu" ref={accountMenuRef}>
            <button
              className="account-menu-trigger"
              type="button"
              aria-expanded={accountMenuOpen}
              aria-controls="header-account-menu"
              onClick={() => setAccountMenuOpen(!accountMenuOpen)}
              ref={accountTriggerRef}
            >
              <AccountAvatar displayName={displayName} avatarUrl={avatarUrl} />
              <span className="account-menu-name">{displayName ?? "Account"}</span>
            </button>
            <div
              className="account-menu-panel"
              id="header-account-menu"
              aria-label="Account options"
              hidden={!accountMenuOpen}
            >
              {renderAccountLinks()}
            </div>
          </div>
        ) : (
          <>
            <Link className="login-link" href="/login">Log in</Link>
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
