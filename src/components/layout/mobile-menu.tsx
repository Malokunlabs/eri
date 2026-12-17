"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";

const emptySubscribe = () => () => {};

const evidenceLinks = [
  { label: "Video Diaries", href: "/video-diaries" },
  { label: "Windows", href: "/insights" },
  { label: "Case Studies", href: "/case-studies" },
] as const;

const navigationLinks = [
  { label: "Services", href: "/services" },
  { label: "Run a study", href: "/studies" },
  { label: "GroundAPI", href: "/groundapi" },
  { label: "Studio", href: "/studio" },
  { label: "Reports", href: "/reports" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

type MobileMenuProps = {
  variant?: "dark" | "light";
};

export function MobileMenu({ variant = "dark" }: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [isEvidenceOpen, setIsEvidenceOpen] = useState(true);
  const pathname = usePathname();
  const isLight = variant === "light";
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setIsOpen(false);
  }

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  // Close on Escape, keep Tab inside the open drawer, and hand focus back to
  // the menu button when it closes.
  useEffect(() => {
    if (!isOpen) return;
    const toggle = toggleRef.current;
    const focusables = () =>
      Array.from(drawerRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []);
    const t = window.setTimeout(() => focusables()[0]?.focus(), 50);

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const list = focusables();
      if (list.length === 0) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", handleKeyDown);
      toggle?.focus();
    };
  }, [isOpen]);

  const isEvidenceActive = evidenceLinks.some((link) => link.href === pathname);

  return (
    <div className="lg:hidden">
      {/* Hamburger Toggle Button */}
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls="mobile-navigation"
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex size-10 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
          isLight
            ? "text-eri-dark hover:bg-eri-dark/10 focus-visible:outline-eri-dark"
            : "text-eri-white hover:bg-white/10 focus-visible:outline-eri-white"
        }`}
      >
        <span className="sr-only">Toggle navigation</span>
        <div className="flex flex-col items-center justify-center gap-1.25">
          <span
            className={`block h-0.5 w-5 rounded-full transition-all duration-250 ease-out ${
              isLight ? "bg-eri-dark" : "bg-eri-white"
            } ${isOpen ? "translate-y-1.75 rotate-45" : ""}`}
          />
          <span
            className={`block h-0.5 w-5 rounded-full transition-all duration-200 ease-out ${
              isLight ? "bg-eri-dark" : "bg-eri-white"
            } ${isOpen ? "opacity-0" : ""}`}
          />
          <span
            className={`block h-0.5 w-5 rounded-full transition-all duration-250 ease-out ${
              isLight ? "bg-eri-dark" : "bg-eri-white"
            } ${isOpen ? "-translate-y-1.75 -rotate-45" : ""}`}
          />
        </div>
      </button>

      {/* Full-Screen Mobile Drawer */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                ref={drawerRef}
                id="mobile-navigation"
                role="dialog"
                aria-modal="true"
                aria-label="Mobile Navigation"
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="fixed inset-0 z-100 flex flex-col overflow-y-auto bg-eri-menu text-eri-white"
              >
                {/* Header row with logo and close button */}
                <div className="flex h-20 shrink-0 items-center justify-between px-6 sm:px-8">
                  <Link
                    href="/"
                    onClick={() => setIsOpen(false)}
                    aria-label="Eri home"
                    className="shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-eri-white"
                  >
                    <Image
                      src="/logo/header/reworked-white.svg"
                      alt="Eri, a Malokun Labs company"
                      width={184}
                      height={32}
                      className="h-7 w-auto"
                      priority
                    />
                  </Link>

                  <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() => setIsOpen(false)}
                    className="flex size-10 items-center justify-center rounded-full text-eri-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eri-white"
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 18 18"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <path
                        d="M13.5 4.5L4.5 13.5M4.5 4.5L13.5 13.5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>

                {/* Navigation links */}
                <div className="flex flex-1 flex-col justify-between px-6 py-6 sm:px-8">
                  <nav aria-label="Mobile primary navigation" className="space-y-6">
                    {/* Evidence Accordion / Group */}
                    <div className="border-b border-white/10 pb-5">
                      <button
                        type="button"
                        onClick={() => setIsEvidenceOpen((prev) => !prev)}
                        className="flex w-full items-center justify-between py-1 text-left font-display text-[26px] font-semibold leading-tight tracking-[-0.01em] text-eri-white transition-colors"
                      >
                        <span
                          className={
                            isEvidenceActive ? "text-eri-coral" : "text-eri-white"
                          }
                        >
                          Evidence
                        </span>
                        <svg
                          width="18"
                          height="10"
                          viewBox="0 0 12 7"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          aria-hidden="true"
                          className={`shrink-0 translate-y-[1px] text-eri-grey-8 transition-transform duration-200 ${
                            isEvidenceOpen ? "rotate-180" : ""
                          }`}
                        >
                          <path
                            d="M1 1.25L6 5.75L11 1.25"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>

                      <AnimatePresence initial={false}>
                        {isEvidenceOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                            className="overflow-hidden"
                          >
                            <ul className="mt-3 space-y-3.5 pl-3">
                              {evidenceLinks.map((link) => {
                                const isActive = pathname === link.href;

                                return (
                                  <li key={link.label}>
                                    <Link
                                      href={link.href}
                                      onClick={() => setIsOpen(false)}
                                      className={`block py-1 font-display text-[20px] font-medium transition-colors ${
                                        isActive
                                          ? "text-eri-coral"
                                          : "text-eri-grey-6 hover:text-eri-white"
                                      }`}
                                    >
                                      {link.label}
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Other primary links */}
                    {navigationLinks.map((item) => {
                      const isActive = pathname === item.href;

                      return (
                        <div
                          key={item.label}
                          className="border-b border-white/10 pb-5"
                        >
                          <Link
                            href={item.href}
                            onClick={() => setIsOpen(false)}
                            className={`block py-1 font-display text-[26px] font-semibold leading-tight tracking-[-0.01em] transition-colors ${
                              isActive
                                ? "text-eri-coral"
                                : "text-eri-white hover:text-eri-grey-6"
                            }`}
                          >
                            {item.label}
                          </Link>
                        </div>
                      );
                    })}
                  </nav>

                  {/* Bottom CTAs */}
                  <div className="pt-8">
                    <Link
                      href="/contact"
                      onClick={() => setIsOpen(false)}
                      className="eri-pill eri-pill--primary flex min-h-12 w-full items-center justify-center text-[16px] font-semibold"
                    >
                      Contact Us
                    </Link>

                    <div className="mt-6 flex items-center justify-between text-[13px] text-eri-grey-8">
                      <span>Ground truth across Nigeria</span>
                      <Link
                        href="/contact"
                        onClick={() => setIsOpen(false)}
                        className="underline hover:text-eri-white"
                      >
                        Need assistance?
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
