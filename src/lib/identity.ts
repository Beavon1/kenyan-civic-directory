/* Canonical person identity.
 *
 * The same person can be seeded from several sources: a county incumbent
 * record, a national 2027 aspirant record and a legacy profile can all describe
 * one human being under different slugs and slightly different display names
 * ("Edwin Watenya Sifuna", "Edwin Sifuna", "Hon. Edwin Watenya Sifuna").
 * A known misspelling ("Edwine Watenya Sifuna", seen in deployed data under
 * slug ke-047-senator-nairobi-edwine-watenya-sifuna) is folded onto the
 * correct spelling by NAME_TOKEN_ALIASES below, so rows seeded before the
 * source JSON was corrected still merge — and display correctly — at read
 * time. These helpers derive a stable identity key from the person's name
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
 * Known misspellings folded onto their correct spelling when keying/displaying
 * a person. "edwine" appeared in deployed Nairobi data for Edwin Sifuna; the
 * source JSON (047-nairobi.json) is spelled correctly, so this alias makes
 * already-seeded typo rows merge with the canonical records until reseeded.
 */
const NAME_TOKEN_ALIASES: Record<string, string> = {
  edwine: "edwin",
};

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
    .trim()
    .split(" ")
    .map((token) => NAME_TOKEN_ALIASES[token] ?? token)
    .join(" ");
}

/** Identity key used to group records that describe the same person. */
export function personIdentityKey(name: string): string {
  return normalizePersonName(name);
}

/** True when every token of `shorter` appears in `longer`, in order. */
function isTokenSubsequence(shorter: string[], longer: string[]): boolean {
  let i = 0;
  for (const token of longer) {
    if (token === shorter[i]) i++;
    if (i === shorter.length) return true;
  }
  return i === shorter.length;
}

/**
 * Do two normalized identity keys refer to the same person?
 *
 * Besides exact matches, a shorter form of the name merges into a longer one
 * when they share the same first and last token and the shorter token
 * sequence is a subsequence of the longer one — e.g. "edwin sifuna" (legacy
 * short-name record) merges into "edwin watenya sifuna". Requiring the same
 * first AND last token plus subsequence (rather than first+last alone) keeps
 * genuinely different people apart: "farah maalim mohamed" (Garissa) and
 * "farah yussuf mohamed" (Wajir West) share first+last but neither name is a
 * subsequence of the other, so they stay separate cards.
 */
export function sameIdentityKey(keyA: string, keyB: string): boolean {
  if (!keyA || !keyB) return keyA === keyB;
  if (keyA === keyB) return true;
  const a = keyA.split(" ").filter(Boolean);
  const b = keyB.split(" ").filter(Boolean);
  if (a.length < 2 || a[0] !== b[0] || a[a.length - 1] !== b[b.length - 1]) {
    return false;
  }
  return a.length <= b.length
    ? isTokenSubsequence(a, b)
    : isTokenSubsequence(b, a);
}

/**
 * Group items by person identity (see sameIdentityKey), preserving first-seen
 * group order and item order within each group. Union-find over exact-key
 * buckets keeps this cheap: only names sharing first+last tokens can match.
 */
export function groupByPersonIdentity<T>(
  items: T[],
  getName: (item: T) => string
): T[][] {
  const keys = items.map((item) => personIdentityKey(getName(item)));
  const parent = items.map((_, i) => i);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  const union = (x: number, y: number) => {
    const rx = find(x);
    const ry = find(y);
    if (rx !== ry) parent[Math.max(rx, ry)] = Math.min(rx, ry);
  };

  const buckets = new Map<string, number[]>();
  keys.forEach((key, i) => {
    if (!key) return;
    const tokens = key.split(" ");
    const bucketKey = `${tokens[0]}\u0000${tokens[tokens.length - 1]}`;
    const bucket = buckets.get(bucketKey);
    if (bucket) bucket.push(i);
    else buckets.set(bucketKey, [i]);
  });
  for (const bucket of buckets.values()) {
    for (let i = 0; i < bucket.length; i++) {
      for (let j = i + 1; j < bucket.length; j++) {
        if (sameIdentityKey(keys[bucket[i]], keys[bucket[j]])) {
          union(bucket[i], bucket[j]);
        }
      }
    }
  }

  const groups = new Map<number, T[]>();
  items.forEach((item, i) => {
    const root = find(i);
    const group = groups.get(root);
    if (group) group.push(item);
    else groups.set(root, [item]);
  });
  return [...groups.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([, group]) => group);
}

/** Fold known name misspellings (NAME_TOKEN_ALIASES) in a display name. */
export function fixKnownNameSpellings(name: string): string {
  const aliasRe = new RegExp(
    `\\b(${Object.keys(NAME_TOKEN_ALIASES).join("|")})\\b`,
    "gi"
  );
  return (name ?? "").replace(aliasRe, (match) => {
    const fixed = NAME_TOKEN_ALIASES[match.toLowerCase()] ?? match;
    return match[0] === match[0]?.toUpperCase()
      ? fixed.charAt(0).toUpperCase() + fixed.slice(1)
      : fixed;
  });
}

/** Display name with leading honorifics and trailing post-nominals removed. */
export function canonicalDisplayName(name: string): string {
  return fixKnownNameSpellings(
    (name ?? "")
      .replace(LEADING_HONORIFIC_RE, "")
      .replace(TRAILING_POSTNOMINAL_RE, "")
      .replace(/\s+/g, " ")
      .trim()
  );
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
