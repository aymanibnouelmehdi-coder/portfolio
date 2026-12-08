import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { StatusDot } from "../ui/StatusDot";
import { profile } from "../../data/profile";
import { useActiveSection } from "../../hooks/useActiveSection";

const navItems = [
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#projects", label: "Projects" },
  { href: "#certifications", label: "Credentials" },
  { href: "#contact", label: "Contact" },
];

const navIds = navItems.map((item) => item.href.slice(1));

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const activeSection = useActiveSection(navIds);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMobileOpen(false);
    };
    if (isMobileOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isMobileOpen]);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors ${
        isScrolled || isMobileOpen
          ? "border-line bg-canvas/85 backdrop-blur-md"
          : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center px-5 sm:px-8">
        <a href="#hero" className="inline-flex items-center gap-3 font-display text-lg font-semibold tracking-tight text-fg">
          <span>
            {profile.firstName}
            <span className="text-accent">.</span>
          </span>
          <span className="hidden items-center gap-2 border-l border-line-strong pl-3 font-mono text-[10px] font-normal uppercase tracking-[0.16em] text-faint lg:inline-flex">
            <StatusDot pulse /> Lab online
          </span>
        </a>

        <nav className="ml-auto hidden items-center gap-1 md:flex" aria-label="Main">
          {navItems.map((item) => {
            const active = activeSection === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={active ? "true" : undefined}
                className={`relative px-3 py-2 text-sm transition-colors after:absolute after:inset-x-3 after:-bottom-px after:h-px after:transition-colors ${
                  active ? "text-fg after:bg-accent" : "text-muted after:bg-transparent hover:text-fg"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:hidden">
          <button
            type="button"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-line-strong text-fg"
            onClick={() => setIsMobileOpen((open) => !open)}
            aria-label={isMobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileOpen}
            aria-controls="mobile-nav"
          >
            {isMobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {isMobileOpen && (
        <nav
          id="mobile-nav"
          className="border-t border-line bg-canvas px-5 py-3 md:hidden"
          aria-label="Mobile"
        >
          {navItems.map((item) => {
            const active = activeSection === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileOpen(false)}
                aria-current={active ? "true" : undefined}
                className={`block border-l px-3 py-3 text-base ${
                  active ? "border-accent text-fg" : "border-transparent text-muted"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      )}
    </header>
  );
}
