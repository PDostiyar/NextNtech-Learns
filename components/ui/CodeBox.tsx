/** Dark code sample block. Always LTR, even on Dari/Pashto pages. */
export function CodeBox({ code, language }: { code: string; language?: string }) {
  return (
    <pre
      dir="ltr"
      data-language={language}
      // Focusable so keyboard users can scroll long lines sideways.
      tabIndex={0}
      aria-label={language ? `${language} code` : "Code"}
      className="my-4 overflow-x-auto rounded-xl bg-ink p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap text-code focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
    >
      <code>{code}</code>
    </pre>
  );
}
