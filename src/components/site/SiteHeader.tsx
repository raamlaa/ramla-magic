"use client";

import Link from "next/link";
import { LogoMark } from "./LogoMark";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { about, blog, display, gallery, lab, person, routes, work } from "@/resources";
import { LocalTime } from "./LocalTime";
import { ThemeSwitch } from "./ThemeSwitch";

const navItems = [
  { href: work.path, label: work.label },
  { href: lab.path, label: lab.label },
  { href: about.path, label: about.label },
  { href: blog.path, label: blog.label },
  { href: gallery.path, label: gallery.label },
].filter((item) => routes[item.href as keyof typeof routes]);

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Close the mobile menu whenever the route changes (adjusting state during render).
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // The homepage draws its own header.
  // The homepage and /rates draw their own header.
  if (pathname === "/" || pathname === "/rates") return null;

  return (
    <header className="rz-header" data-scrolled={scrolled || undefined} data-open={open || undefined}>
      <div className="rz-header__bar">
        <Link href="/" className="rz-header__name" aria-label={`${person.name}, home`}>
          <LogoMark className="rz-header__mark" />
          <span className="rz-header__fullname">{person.name}</span>
        </Link>

        <nav className="rz-header__nav" aria-label="Main">
          <ul>
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rz-navlink"
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="rz-header__meta">
          {display.location && <span className="rz-header__place">{person.location}</span>}
          {display.time && <LocalTime timeZone={person.timeZone} className="rz-header__time" />}
          {display.themeSwitcher && <ThemeSwitch className="rz-theme" />}
          <button
            ref={toggleRef}
            type="button"
            className="rz-header__menu"
            aria-expanded={open}
            aria-controls="rz-mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      <div id="rz-mobile-menu" ref={menuRef} className="rz-mobile-menu" hidden={!open}>
        <nav aria-label="Main (mobile)">
          <ul>
            <li>
              <Link href="/" className="rz-mobile-menu__link" aria-current={pathname === "/" ? "page" : undefined}>
                Home
              </Link>
            </li>
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rz-mobile-menu__link"
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="rz-mobile-menu__foot">
          <span>
            {person.location} · <LocalTime timeZone={person.timeZone} />
          </span>
          {display.themeSwitcher && <ThemeSwitch className="rz-theme" />}
        </div>
      </div>
    </header>
  );
}
