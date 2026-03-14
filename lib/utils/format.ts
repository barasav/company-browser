/**
 * Parses obchodniJmeno from RES/ARES format.
 * Supports:
 * - "NAME" suffix (name in quotes)
 * - NAME, suffix (comma separates name from legal form, e.g. "DRUVT, družstvo v likvidaci")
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
