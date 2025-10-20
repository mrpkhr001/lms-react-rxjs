// -----------------------------
// RxJS-based store
// -----------------------------

import { BehaviorSubject, Subject } from 'rxjs';
import { LibraryState } from './types';
import { apiBorrow, apiFetchLibrary, apiReturn } from './services/api';

// Initial state
export const initialState: LibraryState = {
  books: [],
  loading: false,
  error: null,
};

// BehaviorSubject holds the current state
const state$ = new BehaviorSubject<LibraryState>(initialState);

// Actions are signaled through Subjects
const loadAction$ = new Subject<void>();
const borrowAction$ = new Subject<string>(); // bookId
const returnAction$ = new Subject<string>(); // bookId

// Utility: update state partial
function setState(patch: Partial<LibraryState>) {
  state$.next({ ...state$.getValue(), ...patch });
}

// Effects: subscribe to actions and call backend
loadAction$.subscribe(async () => {
  try {
    setState({ loading: true, error: null });
    const books = await apiFetchLibrary();
    setState({ books, loading: false });
  } catch (err: any) {
    setState({ loading: false, error: err.message || String(err) });
  }
});

// Borrow effect with optimistic update pattern
borrowAction$.subscribe(async (bookId) => {
  // optimistic update
  const prev = state$.getValue();
  const booksOptimistic = prev.books.map((b) =>
    b.id === bookId ? { ...b, borrowedCopies: Math.min(b.totalCopies, b.borrowedCopies + 1) } : b
  );
  setState({ books: booksOptimistic, error: null });

  try {
    const updated = await apiBorrow(bookId);
    // reconcile with server response
    setState({ books: prev.books.map((b) => (b.id === updated.id ? updated : b)) });
  } catch (err: any) {
    // rollback on failure
    setState({ books: prev.books, error: err.message || String(err) });
  }
});

// Return effect
returnAction$.subscribe(async (bookId) => {
  const prev = state$.getValue();
  const booksOptimistic = prev.books.map((b) =>
    b.id === bookId ? { ...b, borrowedCopies: Math.max(0, b.borrowedCopies - 1) } : b
  );
  setState({ books: booksOptimistic, error: null });

  try {
    const updated = await apiReturn(bookId);
    setState({ books: prev.books.map((b) => (b.id === updated.id ? updated : b)) });
  } catch (err: any) {
    setState({ books: prev.books, error: err.message || String(err) });
  }
});

// Public store interface
export const libraryStore = {
  // read: subscribe function
  subscribe: (cb: (s: LibraryState) => void) => {
    const sub = state$.subscribe(cb);
    return () => sub.unsubscribe();
  },
  // actions
  load: () => loadAction$.next(),
  borrow: (bookId: string) => borrowAction$.next(bookId),
  return: (bookId: string) => returnAction$.next(bookId),
  // helpers
  checkAvailability: (bookId: string) => {
    const s = state$.getValue();
    const book = s.books.find((b) => b.id === bookId);
    if (!book) return false;
    return book.borrowedCopies < book.totalCopies;
  },
};
