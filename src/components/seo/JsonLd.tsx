type JsonLdData = Record<string, unknown> | Array<Record<string, unknown>>;

type JsonLdProps = {
  data: JsonLdData;
};

const UNSAFE_SCRIPT_CHARACTERS: Record<string, string> = {
  '<': '\\u003c',
  '>': '\\u003e',
  '&': '\\u0026',
  '\u2028': '\\u2028',
  '\u2029': '\\u2029',
};

/**
 * JSON for an inline <script>. CMS strings such as "</script>" must not end
 * the script element early, so <, > and & are written as unicode escapes, as
 * are the U+2028/U+2029 line separators. JSON.parse returns the same data.
 */
export function serializeJsonLd(data: JsonLdData): string {
  return JSON.stringify(data).replace(
    /[<>&\u2028\u2029]/g,
    character => UNSAFE_SCRIPT_CHARACTERS[character] ?? character,
  );
}

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
