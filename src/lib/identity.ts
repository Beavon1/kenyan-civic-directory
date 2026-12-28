/* Canonical person identity.
 *
 * The same person can be seeded from several sources: a county incumbent
 * record, a national 2027 aspirant record and a legacy profile can all describe
 * one human being under different slugs and slightly different display names
 * ("Edwin Watenya Sifuna", "Edwine Watenya Sifuna", "Hon. Edwin Watenya
 * Sifuna"). These helpers derive a stable identity key from the person's name
 * so the directory can merge those records into a single card without losing
 * party/movement affiliations, track-record items or recent notes.
 */

/** Leading styles/titles that carry no identity information. */
const LEADING_HONORIFIC_RE =
  /^(?:(?:dr|hon|mr|mrs|ms|miss|prof|eng|rev|fr|capt|lt|col|gen|maj|amb|adv|cllr|sheikh|haji|bishop|pastor|imam)\.?\s+)+/i;

/** Post-nominal letters (decorations/degrees) that carry no identity information. */
const TRAILING_POSTNOMINAL_RE =
  /(?:[\s,]+(?:cgh|egh|hsc|cbs|mbs|ebs|mp|mca|phd|llb|llm|sc|kc|esq)\.?)+$/i;

/** Tokens stripped anywhere before comparing two names. */
const HONORIFIC_TOKEN_RE =
  /\b(?:dr|hon|mr|mrs|ms|miss|prof|eng|rev|fr|capt|lt|col|gen|maj|amb|adv|cllr|sheikh|haji|bishop|pastor|imam)\.?\b/gi;

const POSTNOMINAL_TOKEN_RE =
  /\b(?:cgh|egh|hsc|cbs|mbs|ebs|mp|mca|phd|llb|llm|sc|kc|esq)\b/gi;

/**
 * Normalize a display name for identity comparison: lowercase, drop
 * apostrophes/punctuation, strip honorifics and post-nominal letters, collapse
 * whitespace. "Hon. Edwin Watenya Sifuna" and "Edwin Watenya Sifuna" collide.
 */
export function normalizePersonName(name: string): string {
  return (name ?? "")
    .toLowerCase()
    .replace(/[\u2018\u2019'"]/g, "")
    .replace(HONORIFIC_TOKEN_RE, " ")
    .replace(POSTNOMINAL_TOKEN_RE, " ")
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Identity key used to group records that describe the same person. */
export function personIdentityKey(name: string): string {
  return normalizePersonName(name);
}

/** Display name with leading honorifics and trailing post-nominals removed. */
export function canonicalDisplayName(name: string): string {
  return (name ?? "")
    .replace(LEADING_HONORIFIC_RE, "")
    .replace(TRAILING_POSTNOMINAL_RE, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** URL-safe slug for an arbitrary string. */
export function slugify(value: string): string {
  return (value ?? "")
    .toLowerCase()
    .replace(/[\u2018\u2019']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Canonical slug derived from the full normalized name. */
export function canonicalSlug(name: string): string {
  return slugify(normalizePersonName(name));
}

/** Short slug derived from the first and last name tokens ("edwin-sifuna"). */
export function shortSlug(name: string): string {
  const tokens = normalizePersonName(name).split(" ").filter(Boolean);
  if (tokens.length === 0) return "";
  if (tokens.length === 1) return slugify(tokens[0]);
  return `${slugify(tokens[0])}-${slugify(tokens[tokens.length - 1])}`;
}

/** Join party/movement affiliations, de-duplicated, preserving first-seen order. */
export function mergeAffiliations(
  values: Array<string | null | undefined>
): string {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of values) {
    const value = (raw ?? "").trim().replace(/\s+/g, " ");
    if (!value) continue;
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(value);
  }
  return out.join(" / ");
}
