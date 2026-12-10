/**
 * Plain view models for the news section. Components take these as props so
 * they stay decoupled from the CMS; the data layer maps CMS documents to them.
 */

export type NewsCategoryView = {
  name: string;
  slug: string;
};

export type NewsImageView = {
  url: string;
  alt: string;
  width: number;
  height: number;
};

export type NewsAttachmentView = {
  title: string;
  url: string;
  /** Size in bytes. */
  filesize: number;
  mimeType: string;
};

export type NewsCardView = {
  slug: string;
  title: string;
  summary: string;
  /** ISO 8601 date-time string. */
  publishedAt: string;
  category: NewsCategoryView;
  leadPhoto?: NewsImageView | undefined;
};
