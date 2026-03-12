import type { AresAdresa } from "@/lib/types/company";

/**
 * Builds text address from ARES address object.
 */
export function formatAddress(adresa: AresAdresa | undefined): string {
  if (!adresa) return "";

  const parts: string[] = [];

  const ulice = [adresa.ulice, adresa.cisloPopisne, adresa.cisloOrientacni]
    .filter(Boolean)
    .join(" ");
  if (ulice) parts.push(ulice);

  const obec = [adresa.castObce, adresa.obec].filter(Boolean).join(" ");
  if (obec) parts.push(obec);

  if (adresa.psc) parts.push(adresa.psc);

  return parts.join(", ");
}

/**
 * Returns registered office text address from VR API (textovaAdresa).
 */
export function formatSidlo(sidlo: { textovaAdresa?: string } | undefined): string {
  return sidlo?.textovaAdresa ?? "";
}

/**
 * Builds full name of organ member (title before + name + title after).
 */
export function formatClenJmeno(clen: {
  titulPred?: string;
  jmeno?: string;
  titulZa?: string;
}): string {
  const parts = [clen.titulPred, clen.jmeno, clen.titulZa].filter(Boolean);
  return parts.join(" ");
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
