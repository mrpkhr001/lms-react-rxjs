// -----------------------------
// Types
// -----------------------------
export type Book = {
  id: string;
  title: string;
  author: string;
  totalCopies: number;
  borrowedCopies: number;
};

export type LibraryState = {
  books: Book[];
  loading: boolean;
  error?: string | null;
};
