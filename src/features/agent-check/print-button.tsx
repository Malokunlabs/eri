"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="eri-press min-h-11 rounded-[12px] bg-eri-ink px-4 text-[14px] font-semibold text-eri-paper print:hidden">
      Print or save as PDF
    </button>
  );
}
