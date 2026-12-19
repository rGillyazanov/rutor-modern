export type CommentEntry = {
  id?: string;
  title: string;
  href?: string;
  author: string;
  authorURL?: string;
  date: string;
  rating: string;
  extras?: string;
  pending?: boolean;
  edit?: string;
  remove?: () => void;
  quote?: () => string;
  body: string;
};
