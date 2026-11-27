import { BLOG_ARTICLES_PART1, type BlogArticle } from './articles-part1';
import { BLOG_ARTICLES_PART2 } from './articles-part2';

export type { BlogArticle } from './articles-part1';

export const INITIAL_BLOG_ARTICLES: BlogArticle[] = [
  ...BLOG_ARTICLES_PART1,
  ...BLOG_ARTICLES_PART2,
];
