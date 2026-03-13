/**
 * Parsing ARES ekonomicke-subjekty/vyhledat API response.
 * Vyhledat aggregates data from RES, RZP, ROS, VR and returns a flatter structure.
 * Does not include statutarniOrgan (only available in VR endpoint).
 */

import type { CompanyDetail, CompanyDetailSidlo } from "@/lib/types/company";

interface AresVyhledatSidlo {
  textovaAdresa?: string;
  [key: string]: unknown;
}

interface AresVyhledatSubjekt {
  ico?: string;
  icoId?: string;
  obchodniJmeno?: string;
  sidlo?: AresVyhledatSidlo;
  pravniForma?: string;
  datumVzniku?: string;
  datumAktualizace?: string;
  dic?: string;
  czNace?: string[];
  czNace2008?: string[];
  [key: string]: unknown;
}

export interface AresVyhledatResponse {
  pocetCelkem?: number;
  ekonomickeSubjekty?: AresVyhledatSubjekt[];
}

export function parseAresVyhledatResponse(raw: AresVyhledatResponse): CompanyDetail {
  const subjekty = raw.ekonomickeSubjekty ?? [];
  const subjekt = subjekty[0];

  if (!subjekt) {
    throw new Error("Company not found in ARES vyhledat response");
  }

  const ico = subjekt.ico ?? subjekt.icoId;
  const sidlo: CompanyDetailSidlo | undefined = subjekt.sidlo
    ? { textovaAdresa: subjekt.sidlo.textovaAdresa, ...subjekt.sidlo }
    : undefined;

  return {
    ico,
    obchodniJmeno: subjekt.obchodniJmeno,
    sidlo,
    pravniForma: subjekt.pravniForma,
    datumVzniku: subjekt.datumVzniku,
    datumAktualizace: subjekt.datumAktualizace,
    dic: subjekt.dic,
    czNace: subjekt.czNace,
    czNace2008: subjekt.czNace2008,
    // statutarniOrgan not available from vyhledat endpoint
  };
}
