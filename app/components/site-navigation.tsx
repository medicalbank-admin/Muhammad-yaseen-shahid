"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, X, Menu } from "lucide-react";

const links = [
  { href: "/books", label: "Bookstore", note: "Print & digital editions" },
  { href: "/about", label: "The Author", note: "A little about the writer" },
  { href: "/library", label: "Literary Library", note: "Poetry, prose & reflections" },
  { href: "/journal", label: "Journal", note: "Ideas, essays & observations" },
  { href: "/contact", label: "Contact", note: "Correspondence & enquiries" },
];

export default function SiteNavigation() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [open]);

  return <>
    <header className="ed-nav">
      <Link href="/" className="ed-brand" onClick={() => setOpen(false)}>
        <img className="ed-brand-logo" src="/author-logo.svg" alt="Muhammad Yaseen Shahid logo" />
        <span>MUHAMMAD YASEEN SHAHID<small>AUTHOR · POET · RESEARCHER</small></span>
      </Link>
      <nav aria-label="Main navigation">
        <Link href="/books">BOOKSTORE</Link><Link href="/about">THE AUTHOR</Link>
        <Link href="/library">WRITING</Link><Link href="/journal">JOURNAL</Link>
      </nav>
      <Link className="ed-contact-link" href="/contact">LET'S CONNECT <ArrowUpRight size={14}/></Link>
      <button className={`ed-mobile-menu ${open ? "is-open" : ""}`} type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="ed-mobile-panel" onClick={() => setOpen(value => !value)}>
        {open ? <X size={23}/> : <Menu size={23}/>}
      </button>
    </header>
    <div className={`ed-menu-backdrop ${open ? "visible" : ""}`} onClick={() => setOpen(false)} aria-hidden="true"/>
    <aside id="ed-mobile-panel" className={`ed-mobile-panel ${open ? "visible" : ""}`} aria-hidden={!open}>
      <div className="ed-panel-top"><span>EXPLORE THE WEBSITE</span><span>OFFICIAL MARK / 2026</span></div>
      <div className="ed-panel-links">
        {links.map((link, index) => <Link href={link.href} key={link.href} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
          <span className="ed-panel-number">0{index + 1}</span><span className="ed-panel-link-copy"><strong>{link.label}</strong><small>{link.note}</small></span><ArrowUpRight className="ed-panel-arrow" size={20}/>
        </Link>)}
      </div>
      <div className="ed-panel-bottom"><span>WORDS THAT REMAIN.</span><span>MUHAMMAD YASEEN SHAHID</span></div>
    </aside>
  </>;
}
