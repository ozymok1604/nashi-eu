type JsonLdProps = {
  /** schema.org object(s); serialized as-is into the page. */
  data: object;
};

/** Structured data for search engines (schema.org JSON-LD). */
export function JsonLd({ data }: JsonLdProps) {
  // Escape `<` so the JSON can never close the script tag early.
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
