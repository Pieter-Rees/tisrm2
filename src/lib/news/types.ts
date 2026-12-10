import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical';

import type { NewsAttachmentView, NewsCardView, NewsCategoryView } from '@/types/news';

/** A published post as the detail page needs it. */
export type NewsArticleView = NewsCardView & {
  /** Lexical editor state (JSON); render with the news rich-text component. */
  body: SerializedEditorState;
  attachments: NewsAttachmentView[];
  metaTitle?: string | undefined;
  metaDescription?: string | undefined;
  /** ISO 8601 date-time string. */
  updatedAt: string;
};

export type NewsPageResult = {
  items: NewsCardView[];
  /** At least 1, also when there are no posts. */
  totalPages: number;
  totalDocs: number;
  page: number;
};

export type NewsSitemapEntry = {
  slug: string;
  /** ISO 8601 date-time string. */
  updatedAt: string;
};

export type { NewsCategoryView };
