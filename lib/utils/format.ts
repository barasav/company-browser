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
