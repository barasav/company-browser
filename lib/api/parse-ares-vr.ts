/**
 * Parsing ARES ekonomicke-subjekty-vr API response.
 * VR API returns structure with historical records (datumZapisu/datumVymazu).
 * We extract current values (without datumVymazu).
 */

import type {
  CompanyDetail,
  CompanyDetailSidlo,
  ClenStatutarnihoOrganu,
} from "@/lib/types/company";

interface HodnotaZaznam {
  datumZapisu?: string;
  datumVymazu?: string;
  hodnota?: string;
}

interface AdresaZaznam {
  datumZapisu?: string;
  datumVymazu?: string;
  typAdresy?: string;
  adresa?: { textovaAdresa?: string; [key: string]: unknown };
}

interface FyzickaOsoba {
  jmeno?: string;
  prijmeni?: string;
  datumNarozeni?: string;
  adresa?: { textovaAdresa?: string; [key: string]: unknown };
}

interface ClenOrganu {
  datumZapisu?: string;
  datumVymazu?: string;
  clenstvi?: { funkce?: { nazev?: string } };
  fyzickaOsoba?: FyzickaOsoba;
}

interface StatutarniOrgan {
  clenoveOrganu?: ClenOrganu[];
}

interface ZaznamVr {
  primarniZaznam?: boolean;
  obchodniJmeno?: HodnotaZaznam[];
  ico?: HodnotaZaznam[];
  dic?: HodnotaZaznam[];
  pravniForma?: HodnotaZaznam[];
  adresy?: AdresaZaznam[];
  datumZapisu?: string;
  datumAktualizace?: string;
  cinnosti?: {
    predmetPodnikani?: HodnotaZaznam[];
    czNace?: HodnotaZaznam[];
  };
  statutarniOrgany?: StatutarniOrgan[];
  [key: string]: unknown;
}

export interface AresVrResponse {
  icoId?: string;
  dicId?: string;
  zaznamy?: ZaznamVr[];
}

function latestActive<T extends { datumVymazu?: string }>(items: T[]): T | undefined {
  if (!items?.length) return undefined;
  const active = items.filter((x) => !x.datumVymazu);
  if (active.length === 0) return undefined;
  return active[active.length - 1];
}

function latestValue(items: HodnotaZaznam[] | undefined): string | undefined {
  const item = latestActive(items ?? []);
  return item?.hodnota;
}

function mapStatutarniOrgan(clenove: ClenOrganu[] | undefined): ClenStatutarnihoOrganu[] {
  if (!clenove?.length) return [];
  const current = clenove.filter((c) => !c.datumVymazu);
  return current.map((c) => {
    const fo = c.fyzickaOsoba;
    const funkce = c.clenstvi?.funkce?.nazev;
    return {
      jmeno: fo?.jmeno,
      prijmeni: fo?.prijmeni,
      funkce,
      datumNarozeni: fo?.datumNarozeni,
      textovaAdresa: fo?.adresa?.textovaAdresa,
    };
  });
}

export function parseAresVrResponse(raw: AresVrResponse): CompanyDetail {
  const zaznamy = raw.zaznamy ?? [];
  const primarni = zaznamy.find((z) => z.primarniZaznam) ?? zaznamy[0];
  if (!primarni) {
    const dic = raw.dicId ?? (raw.icoId ? `CZ${raw.icoId}` : undefined);
    return {
      ico: raw.icoId,
      obchodniJmeno: undefined,
      dic,
    };
  }

  const ico = latestValue(primarni.ico) ?? raw.icoId;
  const dicFromApi = raw.dicId ?? latestValue(primarni.dic);
  const obchodniJmeno = latestValue(primarni.obchodniJmeno);
  const pravniForma = latestValue(primarni.pravniForma);

  const sidloAdresa = latestActive(
    (primarni.adresy ?? []).filter((a) => a.typAdresy === "SIDLO")
  );
  const sidlo: CompanyDetailSidlo | undefined = sidloAdresa?.adresa
    ? { textovaAdresa: sidloAdresa.adresa.textovaAdresa, ...sidloAdresa.adresa }
    : undefined;

  const statutarniOrgany = primarni.statutarniOrgany ?? [];
  const statutarniOrgan: ClenStatutarnihoOrganu[] = [];
  for (const organ of statutarniOrgany) {
    statutarniOrgan.push(...mapStatutarniOrgan(organ.clenoveOrganu));
  }

  return {
    ico,
    obchodniJmeno,
    pravniForma,
    sidlo,
    datumVzniku: primarni.datumZapisu,
    datumAktualizace: primarni.datumAktualizace,
    dic: dicFromApi ?? (ico ? `CZ${ico}` : undefined),
    czNace: primarni.cinnosti?.czNace
      ?.filter((x) => !x.datumVymazu)
      ?.map((x) => x.hodnota)
      ?.filter(Boolean) as string[] | undefined,
    statutarniOrgan: statutarniOrgan.length > 0 ? statutarniOrgan : undefined,
  };
}
