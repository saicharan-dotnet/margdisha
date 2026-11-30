/** A long-form guide written by MargDisha for one exam, job or scholarship (its page is indexed by Google). */
export interface Article {
  /** One or two sentences shown under the heading and used as the Google description. */
  summary: string;
  /** ISO date the facts were last checked. */
  updated: string;
  sections: { h: string; p?: string[]; list?: string[] }[];
  faq?: [string, string][];
}
