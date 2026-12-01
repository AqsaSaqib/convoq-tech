/**
 * Full ISO 3166-1 alpha-2 country list (249) plus Kosovo (XK, widely used and
 * supported by phone numbering). Names come from the browser via Intl.DisplayNames,
 * flags are local SVGs (Windows does not render flag emoji).
 */
const ISO_CODES =
  'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW XK'.split(
    ' ',
  );

const flagUrls = import.meta.glob<string>('/node_modules/country-flag-icons/3x2/*.svg', {
  query: '?no-inline', // separate cacheable files, fetched only when a flag is shown
  import: 'default',
  eager: true,
});

export function flagUrl(code: string): string | undefined {
  return flagUrls[`/node_modules/country-flag-icons/3x2/${code}.svg`];
}

let regionNames: Intl.DisplayNames | null = null;
function displayName(code: string) {
  try {
    regionNames ??= new Intl.DisplayNames(['en'], { type: 'region' });
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
}

export type Country = { code: string; name: string };

export const countries: Country[] = ISO_CODES.map((code) => ({ code, name: displayName(code) })).sort((a, b) =>
  a.name.localeCompare(b.name, 'en'),
);

const codeSet = new Set(ISO_CODES);
export function isCountryCode(value: unknown): value is string {
  return typeof value === 'string' && codeSet.has(value.toUpperCase());
}

export function countryName(code: string) {
  return displayName(code);
}
