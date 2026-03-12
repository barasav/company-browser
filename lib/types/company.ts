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
