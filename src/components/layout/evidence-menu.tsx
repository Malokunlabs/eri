"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const evidenceLinks = [
  { label: "Video Diaries", href: "/video-diaries" },
  { label: "Windows", href: "/insights" },
  { label: "Case Studies", href: "/case-studies" },
] as const;

type EvidenceMenuProps = {
  variant?: "dark" | "light";
};

export function EvidenceMenu({ variant = "dark" }: EvidenceMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const items = () => Array.from(menuRef.current?.querySelectorAll<HTMLAnchorElement>("#evidence-menu a") ?? []);
  const pathname = usePathname();
  const isLight = variant === "light";
  const isEvidenceActive = evidenceLinks.some(
    (link) => pathname === link.href || pathname.startsWith(`${link.href}/`),
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function closeOnOutsideClick(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div
      ref={menuRef}
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onBlur={(e) => {
        // Close when keyboard focus leaves the menu entirely.
        if (!menuRef.current?.contains(e.relatedTarget as Node | null)) setIsOpen(false);
      }}
      onKeyDown={(e) => {
        const list = items();
        const at = list.indexOf(document.activeElement as HTMLAnchorElement);
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setIsOpen(true);
          requestAnimationFrame(() => items()[Math.min(at + 1, list.length - 1)]?.focus());
        } else if (e.key === "ArrowUp" && at >= 0) {
          e.preventDefault();
          if (at === 0) buttonRef.current?.focus();
          else list[at - 1]?.focus();
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls="evidence-menu"
        aria-haspopup="true"
        onClick={() => setIsOpen((open) => !open)}
        className={`flex items-center gap-1 rounded-sm font-display text-[15px] font-semibold leading-[1.2] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 lg:text-[16px] xl:text-[18px] ${
          isLight
            ? isEvidenceActive
              ? "text-eri-coral-dark underline decoration-eri-coral-dark decoration-2 underline-offset-[6px] focus-visible:outline-eri-dark"
              : "text-eri-grey-11 hover:text-eri-dark focus-visible:outline-eri-dark"
            : isEvidenceActive
              ? "text-eri-grey-6 underline decoration-eri-grey-6 decoration-2 underline-offset-[6px] focus-visible:outline-eri-white"
              : "text-eri-white hover:text-eri-grey-6 focus-visible:outline-eri-white"
        }`}
      >
        <span>Evidence</span>
        <svg
          width="12"
          height="7"
          viewBox="0 0 12 7"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className={`shrink-0 translate-y-[2px] transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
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

      <div
        id="evidence-menu"
        className={`absolute left-0 top-full z-50 w-56 pt-4 transition duration-200 ${
          isOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <div className="overflow-hidden rounded-[28px] border-2 border-black bg-eri-menu shadow-[0_18px_30px_rgba(77,26,8,0.3)]">
          {evidenceLinks.map((link, index) => {
            const isActive =
              pathname === link.href || pathname.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`block min-h-18 px-8 py-6 font-display text-[20px] leading-[1.2] transition-colors hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none ${
                  isActive
                    ? "bg-white/12 text-eri-coral"
                    : "text-eri-white"
                } ${index > 0 ? "border-t border-black/15" : ""}`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
