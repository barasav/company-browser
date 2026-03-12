export interface AresCompanySearchParams {
  obchodniJmeno?: string;
  ico?: string[];
  start?: number;
  pocet?: number;
  razeni?: string[];
}

export interface AresCompanySearchResult {
  subjekty?: AresCompany[];
  /** Total count of found entities (ARES returns as pocetCelkem) */
  pocetCelkem?: number;
  /** Alias for pocetCelkem (for backward compatibility) */
  celkem?: number;
}

/** Address in ARES (street, municipality, postal code, etc.) */
export interface AresAdresa {
  ulice?: string;
  cisloPopisne?: string;
  cisloOrientacni?: string;
  castObce?: string;
  obec?: string;
  psc?: string;
  okres?: string;
  kraj?: string;
  [key: string]: unknown;
}

/** Statutory organ member (director, board member, etc.) */
export interface AresClenOrganu {
  jmeno?: string;
  titulPred?: string;
  titulZa?: string;
  datumVzniku?: string;
  datumZaniku?: string;
  zpusobZastupovani?: string;
  adresy?: AresAdresa[];
  [key: string]: unknown;
}

/** Legal entity organ (directors, board, statutory organ) */
export interface AresOrganVr {
  typ?: string;
  clenove?: AresClenOrganu[];
  [key: string]: unknown;
}

export interface AresCompany {
  ico?: string;
  obchodniJmeno?: string;
  pravniForma?: string;
  sidlo?: string;
  datumVzniku?: string;
  datumZaniku?: string;
  /** Registered office addresses */
  adresySidla?: AresAdresa[];
  /** Residence addresses */
  adresyMistaPobytu?: AresAdresa[];
  /** Branch addresses */
  adresyProvozovny?: AresAdresa[];
  /** Organs (directors, statutory organ, board) */
  organVr?: AresOrganVr[];
  [key: string]: unknown;
}

/** Registered office – structured object with textovaAdresa (from VR API) */
export interface CompanyDetailSidlo {
  textovaAdresa?: string;
  [key: string]: unknown;
}

/** Economic entity detail from ARES ekonomicke-subjekty-vr API */
export interface CompanyDetail {
  ico?: string;
  obchodniJmeno?: string;
  sidlo?: CompanyDetailSidlo;
  pravniForma?: string;
  datumVzniku?: string;
  datumAktualizace?: string;
  dic?: string;
  czNace?: string[];
  czNace2008?: string[];
  statutarniOrgan?: ClenStatutarnihoOrganu[];
  [key: string]: unknown;
}

/** Statutory organ member (director, board member) */
export interface ClenStatutarnihoOrganu {
  jmeno?: string;
  prijmeni?: string;
  funkce?: string;
  datumNarozeni?: string;
  textovaAdresa?: string;
}
