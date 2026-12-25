import type { Appearance } from "@/lib/appearance/settings";

export function SiteFooter({ footerText, footerLinks }: Pick<Appearance, "footerText" | "footerLinks">) {
  if (!footerText && footerLinks.length === 0) return null;

  return (
    <footer className="text-muted-foreground flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t px-4 py-3 wrap-anywhere md:px-6">
      {footerText && <p>{footerText}</p>}
      {footerLinks.length > 0 && (
        <ul className="flex flex-wrap gap-x-6">
          {footerLinks.map((link) => (
            <li key={`${link.label} ${link.url}`}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground focus-visible:ring-ring flex min-h-11 min-w-11 items-center rounded-sm underline underline-offset-4 outline-none focus-visible:ring-2"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </footer>
  );
}
