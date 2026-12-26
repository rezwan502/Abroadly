import type { DocumentItem } from './types';

const DB_NAME = 'almapath-files-db';
const DB_VERSION = 1;
const STORE_NAME = 'files';

function isBrowserIndexedDbAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openFileDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isBrowserIndexedDbAvailable()) {
      reject(new Error('IndexedDB is not available in this browser context.'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open file storage.'));
  });
}

export async function saveStoredFile(docId: string, file: Blob): Promise<void> {
  const db = await openFileDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(file, docId);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('Failed to store file.'));
    tx.oncomplete = () => db.close();
  });
}

export async function getStoredFile(docId: string): Promise<Blob | null> {
  if (!isBrowserIndexedDbAvailable()) return null;
  const db = await openFileDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(docId);
    req.onsuccess = () => {
      const result = req.result;
      resolve(result instanceof Blob ? result : null);
    };
    req.onerror = () => reject(req.error ?? new Error('Failed to read file.'));
    tx.oncomplete = () => db.close();
  });
}

export async function deleteStoredFile(docId: string): Promise<void> {
  if (!isBrowserIndexedDbAvailable()) return;
  const db = await openFileDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(docId);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('Failed to remove file.'));
    tx.oncomplete = () => db.close();
  });
}

export async function clearAllStoredFiles(): Promise<void> {
  if (!isBrowserIndexedDbAvailable()) return;
  const db = await openFileDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.clear();
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('Failed to clear file storage.'));
    tx.oncomplete = () => db.close();
  });
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.max(1, Math.round(kb))} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildSampleTemplateBlob(doc: DocumentItem): { blob: Blob; filename: string } {
  const baseName = doc.filename.replace(/\.[^/.]+$/, '');
  const content = [
    `Abroadly — Document Template`,
    `========================================`,
    `Title:        ${doc.title}`,
    `Category:     ${doc.category ?? 'General Material'}`,
    `Target Scope: ${doc.targetScope}`,
    `Version:      ${doc.version}`,
    `Status:       ${doc.status}`,
    `Last Updated: ${doc.updatedAt}`,
    ``,
    `Description:`,
    `${doc.description ?? 'Graduate admissions application material.'}`,
    ``,
    `Notes:`,
    `This is a starter outline for "${doc.filename}".`,
    `Use the Replace File action in Abroadly Documents to attach your real PDF, DOCX, or scan.`,
    ``,
  ].join('\n');

  return {
    blob: new Blob([content], { type: 'text/plain;charset=utf-8' }),
    filename: `${baseName}_template.txt`,
  };
}
