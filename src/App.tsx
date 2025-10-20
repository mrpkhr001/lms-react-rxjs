// File: src/App.tsx
// React + TypeScript single-file demo app that uses RxJS as the state manager.
// ------------------------------------------------------------
// This file contains a minimal project structure in one file for easy copy-paste.
// In a real project, split into multiple files (store, api, components, types).

import React, { useEffect, useState } from 'react';

// RxJS imports
import { BehaviorSubject, Subject } from 'rxjs';
import { filter } from 'rxjs/operators';
import { LibraryState } from './types';
import { initialState, libraryStore } from './store';

// -----------------------------
// UI Component: App
// -----------------------------

export default function App(): JSX.Element {
  const [state, setStateLocal] = useState<LibraryState>(initialState);
  const [query, setQuery] = useState('');

  useEffect(() => {
    // subscribe to store
    const unsub = libraryStore.subscribe((s) => setStateLocal(s));
    // load initial data
    libraryStore.load();
    return unsub;
  }, []);

  const filtered = state.books.filter((b) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-4xl">
        <header className="mb-6">
          <h1 className="text-3xl font-bold">Library Management</h1>
          <p className="text-sm text-gray-600">RxJS store + backend sync (TypeScript + React)</p>
        </header>

        <div className="mb-4 flex gap-3 items-center">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title or author..."
            className="flex-1 rounded-md border px-3 py-2"
          />
          <button className="rounded-md border px-4 py-2" onClick={() => libraryStore.load()} disabled={state.loading}>
            Refresh
          </button>
        </div>

        {state.loading && <div className="mb-4">Loading library…</div>}
        {state.error && <div className="mb-4 text-red-600">{state.error}</div>}

        <div className="grid grid-cols-1 gap-4">
          {filtered.length === 0 && <div className="rounded bg-white p-4 shadow">No books found.</div>}

          {filtered.map((book) => {
            const available = book.borrowedCopies < book.totalCopies;
            return (
              <div key={book.id} className="rounded bg-white p-4 shadow flex items-center justify-between">
                <div>
                  <div className="text-lg font-semibold">{book.title}</div>
                  <div className="text-sm text-gray-600">by {book.author}</div>
                  <div className="mt-2 text-sm">
                    {book.borrowedCopies} / {book.totalCopies} borrowed
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div
                    className={`rounded-full px-3 py-1 text-sm ${
                      available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {available ? 'Available' : 'Unavailable'}
                  </div>

                  <div className="flex gap-2">
                    <button
                      className="rounded border px-3 py-1 disabled:opacity-50"
                      onClick={() => libraryStore.borrow(book.id)}
                      disabled={!available}
                    >
                      Borrow
                    </button>

                    <button
                      className="rounded border px-3 py-1 disabled:opacity-50"
                      onClick={() => libraryStore.return(book.id)}
                      disabled={book.borrowedCopies === 0}
                    >
                      Return
                    </button>

                    <button
                      className="rounded border px-3 py-1"
                      onClick={() =>
                        alert(
                          libraryStore.checkAvailability(book.id)
                            ? 'This book is available'
                            : 'This book is not available'
                        )
                      }
                    >
                      Check
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <footer className="mt-6 text-xs text-gray-500">
          Tip: implement real auth and per-user loans on the backend for production.
        </footer>
      </div>
    </div>
  );
}

// ------------------------------------------------------------
// Notes / Integration tips (copy to a README):
// 1) Split this file into smaller modules: src/store/libraryStore.ts, src/api.ts, src/types.ts, src/components/BookCard.tsx, etc.
// 2) Install dependencies: react, react-dom, typescript, rxjs, tailwindcss (for styling) and your bundler (Vite / CRA).
//    npm install rxjs
// 3) Backend endpoints used:
//    GET  /api/library        -> returns Book[]
//    POST /api/borrow        -> body { bookId } -> returns updated Book
//    POST /api/return        -> body { bookId } -> returns updated Book
//    Adjust URLs / request shapes to match your server.
// 4) Error handling: currently shown in state.error; you may want to show per-book error UI.
// 5) Concurrency: for robust handling, consider request queues or using RxJS mergeMap/exhaustMap to manage parallel requests.
// 6) If you want optimistic vs guaranteed updates, tweak the optimistic update and reconciliation behavior.
// ------------------------------------------------------------
