/**
 * Known legal form suffixes at end of obchodniJmeno (no comma).
 * Order: longer patterns first so "spol. s r.o." matches before "s.r.o.".
 */
const LEGAL_FORM_SUFFIX_PATTERN = new RegExp(
  "^(.+?)\\s+" +
    "(spol\\.\\s+s\\s+r\\.o\\.|" + // spol. s r.o.
    "v\\.\\s*o\\.\\s*s\\.|v\\.o\\.s\\.|" + // v. o. s. / v.o.s.
    "o\\.\\s*p\\.\\s*s\\.|o\\.p\\.s\\.|" + // o. p. s. / o.p.s.
    "s\\.r\\.o\\.|a\\.s\\.|k\\.s\\.|z\\.s\\.|" + // s.r.o., a.s., k.s., z.s.
    "vinařský spolek|bytové družstvo|družstvo)$",
  "i"
);

/**
 * Parses obchodniJmeno from RES/ARES format.
 * Supports:
 * - "NAME" suffix (name in quotes)
 * - NAME, suffix (comma separates name from legal form, e.g. "DRUVT, družstvo v likvidaci")
 * - NAME suffix (known legal form at end without comma, e.g. "ACME s.r.o.", "AUSTRA a.s.")
 */
export function parseObchodniJmeno(raw: string): {
  name: string;
  suffix?: string;
} {
  const trimmed = raw.trim();
  // Pattern 1: "NAME" suffix
  const quoteMatch = trimmed.match(/^"([^"]*)"\s*(.*)$/);
  if (quoteMatch) {
    const name = quoteMatch[1].trim();
    const suffix = quoteMatch[2].trim();
    return suffix ? { name, suffix } : { name };
  }
  // Pattern 2: NAME, suffix (comma separates name from legal form)
  const commaMatch = trimmed.match(/^(.+?),\s*(.+)$/);
  if (commaMatch) {
    const name = commaMatch[1].trim();
    const suffix = commaMatch[2].trim();
    return { name, suffix };
  }
  // Pattern 3: NAME suffix (known legal form at end, no comma)
  const suffixMatch = trimmed.match(LEGAL_FORM_SUFFIX_PATTERN);
  if (suffixMatch) {
    const name = suffixMatch[1].trim();
    const suffix = suffixMatch[2].trim();
    return name ? { name, suffix } : { name: trimmed };
  }
  return { name: trimmed };
}

/**
 * Returns registered office text address from VR API (textovaAdresa).
 */
export function formatSidlo(sidlo: { textovaAdresa?: string } | undefined): string {
  return sidlo?.textovaAdresa ?? "";
}

/**
 * Builds text for statutory organ member (name + surname + function).
 */
export function formatClenStatutarnihoOrganu(clen: {
  jmeno?: string;
  prijmeni?: string;
  funkce?: string;
}): string {
  const jmeno = [clen.jmeno, clen.prijmeni].filter(Boolean).join(" ");
  if (clen.funkce) return `${jmeno} (${clen.funkce})`;
  return jmeno || "—";
}
