// -----------------------------
// API helpers (backend interaction)
// Replace endpoints with your real backend. These functions return JSON and may throw.

import { Book } from '../types';

// -----------------------------
export async function apiFetchLibrary(): Promise<Book[]> {
  const res = await fetch('/api/library');
  if (!res.ok) throw new Error('Failed to load library');
  return res.json();
}

export async function apiBorrow(bookId: string): Promise<Book> {
  const res = await fetch(`/api/borrow`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookId }),
  });
  if (!res.ok) throw new Error('Failed to borrow book');
  return res.json();
}

export async function apiReturn(bookId: string): Promise<Book> {
  const res = await fetch(`/api/return`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookId }),
  });
  if (!res.ok) throw new Error('Failed to return book');
  return res.json();
}
