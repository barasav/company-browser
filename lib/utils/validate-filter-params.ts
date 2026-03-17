/**
 * Abuse guards for company list filter and cursor params.
 * Max lengths, psc digit pattern, cursor pair integrity.
 * Character whitelists removed; parameterized SQL handles the rest.
 */

export type ValidationError = { field: string; message: string };

const MAX_OBEC = 200;
const MAX_OKRESLAU = 100;
const MAX_PSC = 5;
const MAX_OBCHODNI_JMENO = 500;

/** 1–5 digits for PSČ prefix search. */
const PSC_REGEX = /^\d{1,5}$/;

/** Exactly 8 digits for IČO (cursor). */
const ICO_REGEX = /^\d{8}$/;

export type ValidateFilterParamsInput = {
  okreslau?: string;
  obec?: string;
  psc?: string;
  last_obchodniJmeno?: string;
  last_ico?: string;
};

export function validateFilterParams(
  input: ValidateFilterParamsInput
): ValidationError[] {
  const errors: ValidationError[] = [];

  if (input.okreslau != null && input.okreslau !== "") {
    const v = input.okreslau.trim();
    if (v.length > MAX_OKRESLAU) {
      errors.push({
        field: "okreslau",
        message: `Max length is ${MAX_OKRESLAU}`,
      });
    }
  }

  if (input.obec != null && input.obec !== "") {
    const v = input.obec.trim();
    if (v.length > MAX_OBEC) {
      errors.push({
        field: "obec",
        message: `Max length is ${MAX_OBEC}`,
      });
    }
  }

  if (input.psc != null && input.psc !== "") {
    const v = input.psc.trim();
    if (!PSC_REGEX.test(v)) {
      errors.push({
        field: "psc",
        message: "Must be 1–5 digits",
      });
    }
  }

  const hasLastObchodniJmeno = (input.last_obchodniJmeno ?? "").trim() !== "";
  const hasLastIco = (input.last_ico ?? "").trim() !== "";

  if (hasLastObchodniJmeno || hasLastIco) {
    if (!hasLastObchodniJmeno || !hasLastIco) {
      errors.push({
        field: "cursor",
        message: "Both last_obchodniJmeno and last_ico must be provided together",
      });
    } else {
      const obchodniJmeno = (input.last_obchodniJmeno ?? "").trim();
      const ico = (input.last_ico ?? "").trim();

      if (obchodniJmeno.length > MAX_OBCHODNI_JMENO) {
        errors.push({
          field: "last_obchodniJmeno",
          message: `Max length is ${MAX_OBCHODNI_JMENO}`,
        });
      }

      if (!ICO_REGEX.test(ico)) {
        errors.push({
          field: "last_ico",
          message: "Must be exactly 8 digits",
        });
      }
    }
  }

  return errors;
}
