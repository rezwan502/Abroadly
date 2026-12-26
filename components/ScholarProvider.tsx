'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import type {
  ApplicationRecord,
  ApplicationStage,
  CustomDeadline,
  DocumentItem,
  DocumentStatus,
  MailDraft,
  OutreachStatus,
  Professor,
  RecommenderItem,
  ScholarDataState,
  University,
} from '@/lib/types';
import { SEED_DATA } from '@/lib/seed-data';
import { addDaysIso, getInitials, getTodayIso } from '@/lib/date-utils';
import {
  buildSampleTemplateBlob,
  clearAllStoredFiles,
  deleteStoredFile,
  formatFileSize,
  getStoredFile,
  saveStoredFile,
  triggerBlobDownload,
} from '@/lib/file-store';
import {
  apiDownloadBlob,
  apiRequest,
  IS_API_MODE,
  type AuthResponse,
  type WorkspacePayload,
} from '@/lib/api-client';
import { GoogleSignInScreen } from './GoogleSignInScreen';

const STORAGE_KEY = 'abroadly-data-v1';
const PREV_STORAGE_KEY = 'almapath-data-v2';
const LEGACY_STORAGE_KEY = 'scholaros-data-v1';
const THEME_KEY = 'abroadly-theme';
const PREV_THEME_KEY = 'almapath-theme';
const LEGACY_THEME_KEY = 'scholaros-theme';

interface SendMailPayload {
  professorId: string;
  subject: string;
  body: string;
  attachments: string[];
  setReminder: boolean;
}

interface ScholarContextValue {
  data: ScholarDataState;
  hydrated: boolean;
  isApiMode: boolean;
  isAuthenticated: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  signOut: () => void;
  // Universities
  addUniversity: (u: Omit<University, 'id'>) => void;
  updateUniversity: (id: string, patch: Partial<University>) => void;
  deleteUniversity: (id: string) => void;
  // Professors
  addProfessor: (p: Omit<Professor, 'id' | 'initials' | 'outreachHistory' | 'lastUpdated'>) => void;
  updateProfessor: (id: string, patch: Partial<Professor>) => void;
  deleteProfessor: (id: string) => void;
  updateProfessorFeedback: (id: string, status: OutreachStatus, feedback: string) => void;
  // Applications
  addApplication: (a: Omit<ApplicationRecord, 'id'>) => void;
  updateApplicationStage: (id: string, stage: ApplicationStage) => void;
  updateApplication: (id: string, patch: Partial<ApplicationRecord>) => void;
  deleteApplication: (id: string) => void;
  // Documents & LORs
  addDocument: (d: Omit<DocumentItem, 'id' | 'updatedAt'>, file?: File | null) => Promise<DocumentItem>;
  updateDocument: (id: string, patch: Partial<DocumentItem>, file?: File | null) => Promise<void>;
  updateDocumentStatus: (id: string, status: DocumentStatus) => void;
  downloadDocumentFile: (doc: DocumentItem) => Promise<'uploaded' | 'template'>;
  deleteDocument: (id: string) => Promise<void>;
  adjustRecommenderCount: (id: string, delta: number) => void;
  addRecommender: (r: Omit<RecommenderItem, 'id'>) => void;
  // Deadlines
  addCustomDeadline: (d: Omit<CustomDeadline, 'id' | 'completed'>) => void;
  toggleCustomDeadline: (id: string) => void;
  deleteCustomDeadline: (id: string) => void;
  // Mail
  saveDraft: (draft: MailDraft) => void;
  sendMail: (payload: SendMailPayload) => void;
  // Utilities
  resetDemoData: () => void;
}

const EMPTY_API_STATE: ScholarDataState = {
  universities: [],
  professors: [],
  applications: [],
  documents: [],
  recommenders: [],
  customDeadlines: [],
  drafts: {},
  profileName: '',
  profileInitials: 'U',
  profileEmail: '',
  cycleLabel: 'Fall 2027 · Graduate Admissions Cycle',
};

const ScholarContext = createContext<ScholarContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function mapWorkspaceToState(ws: WorkspacePayload): ScholarDataState {
  return {
    universities: ws.universities,
    professors: ws.professors,
    applications: ws.applications,
    documents: ws.documents,
    recommenders: ws.recommenders,
    customDeadlines: ws.customDeadlines,
    drafts: ws.drafts ?? {},
    profileName: ws.user.name,
    profileInitials: ws.user.initials,
    profileEmail: ws.user.email,
    cycleLabel: ws.user.cycleLabel,
  };
}

export function ScholarProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<ScholarDataState>(IS_API_MODE ? EMPTY_API_STATE : SEED_DATA);
  const [hydrated, setHydrated] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Bearer token held strictly in JS memory — never persisted to localStorage/sessionStorage
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const tokenRef = useRef<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [localSignedOut, setLocalSignedOut] = useState(true);
  const [justSignedOut, setJustSignedOut] = useState(false);

  useEffect(() => {
    tokenRef.current = accessToken;
  }, [accessToken]);

  const signOut = useCallback(() => {
    tokenRef.current = null;
    setAccessToken(null);
    setAuthError('');
    setJustSignedOut(true);
    if (IS_API_MODE) {
      setData(EMPTY_API_STATE);
    } else {
      setLocalSignedOut(true);
    }
  }, []);

  const continuePreview = useCallback(() => {
    if (IS_API_MODE) return;
    setLocalSignedOut(false);
    setJustSignedOut(false);
  }, []);

  const handleUnauthorized = useCallback(() => {
    tokenRef.current = null;
    setAccessToken(null);
    setJustSignedOut(false);
    setAuthError('Your session expired. Please sign in with Google again.');
  }, []);

  // Hydrate theme (and local preview data when backend URL is not configured)
  useEffect(() => {
    let active = true;
    const saved = IS_API_MODE
      ? null
      : (() => {
          try {
            return (
              window.localStorage.getItem(STORAGE_KEY) ??
              window.localStorage.getItem(PREV_STORAGE_KEY) ??
              window.localStorage.getItem(LEGACY_STORAGE_KEY)
            );
          } catch {
            return null;
          }
        })();
    const savedTheme = (() => {
      try {
        return (
          window.localStorage.getItem(THEME_KEY) ??
          window.localStorage.getItem(PREV_THEME_KEY) ??
          window.localStorage.getItem(LEGACY_THEME_KEY)
        );
      } catch {
        return null;
      }
    })();

    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    queueMicrotask(() => {
      if (!active) return;
      if (!IS_API_MODE && saved) {
        try {
          const parsed = JSON.parse(saved) as Partial<ScholarDataState>;
          if (parsed && Array.isArray(parsed.universities) && Array.isArray(parsed.professors)) {
            setData({ ...SEED_DATA, ...parsed });
          }
        } catch {
          // Keep seed data on corrupt storage
        }
      }
      setTheme(savedTheme === 'dark' ? 'dark' : 'light');
      setHydrated(true);
    });

    return () => {
      active = false;
    };
  }, []);

  // Persist local preview state only when backend API mode is disabled
  useEffect(() => {
    if (IS_API_MODE || !hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota errors
    }
  }, [data, hydrated]);

  const handleGoogleCredential = useCallback(
    async (idToken: string) => {
      setAuthLoading(true);
      setAuthError('');
      try {
        const auth = await apiRequest<AuthResponse>('/auth/google', {
          method: 'POST',
          body: { idToken },
        });
        tokenRef.current = auth.accessToken;
        setAccessToken(auth.accessToken);
        setJustSignedOut(false);

        const ws = await apiRequest<WorkspacePayload>('/workspace', {
          token: auth.accessToken,
          onUnauthorized: handleUnauthorized,
        });
        setData(mapWorkspaceToState(ws));
      } catch (err) {
        setAccessToken(null);
        tokenRef.current = null;
        setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
      } finally {
        setAuthLoading(false);
      }
    },
    [handleUnauthorized]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      if (next === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      try {
        window.localStorage.setItem(THEME_KEY, next);
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  // ---- Universities ----
  const addUniversity = useCallback(
    (u: Omit<University, 'id'>) => {
      if (IS_API_MODE && tokenRef.current) {
        void apiRequest<University>('/universities', {
          method: 'POST',
          token: tokenRef.current,
          body: u,
          onUnauthorized: handleUnauthorized,
        }).then((created) => {
          setData((prev) => ({ ...prev, universities: [created, ...prev.universities] }));
        });
        return;
      }
      setData((prev) => ({
        ...prev,
        universities: [{ ...u, id: makeId('uni') }, ...prev.universities],
      }));
    },
    [handleUnauthorized]
  );

  const updateUniversity = useCallback(
    (id: string, patch: Partial<University>) => {
      setData((prev) => ({
        ...prev,
        universities: prev.universities.map((u) => (u.id === id ? { ...u, ...patch } : u)),
      }));
      if (IS_API_MODE && tokenRef.current) {
        void apiRequest<University>(`/universities/${id}`, {
          method: 'PATCH',
          token: tokenRef.current,
          body: {
            status: patch.status,
            recruiting: patch.recruiting,
            qsRank: patch.qsRank,
            deadline: patch.deadline,
            website: patch.website,
          },
          onUnauthorized: handleUnauthorized,
        });
      }
    },
    [handleUnauthorized]
  );

  const deleteUniversity = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        universities: prev.universities.filter((u) => u.id !== id),
      }));
      if (IS_API_MODE && tokenRef.current) {
        void apiRequest<void>(`/universities/${id}`, {
          method: 'DELETE',
          token: tokenRef.current,
          onUnauthorized: handleUnauthorized,
        });
      }
    },
    [handleUnauthorized]
  );

  // ---- Professors ----
  const addProfessor = useCallback(
    (p: Omit<Professor, 'id' | 'initials' | 'outreachHistory' | 'lastUpdated'>) => {
      if (IS_API_MODE && tokenRef.current) {
        void apiRequest<Professor>('/professors', {
          method: 'POST',
          token: tokenRef.current,
          body: p,
          onUnauthorized: handleUnauthorized,
        }).then((created) => {
          setData((prev) => ({ ...prev, professors: [created, ...prev.professors] }));
        });
        return;
      }
      const newProf: Professor = {
        ...p,
        id: makeId('prof'),
        initials: getInitials(p.name),
        lastUpdated: getTodayIso(),
        outreachHistory: [],
      };
      setData((prev) => ({
        ...prev,
        professors: [newProf, ...prev.professors],
      }));
    },
    [handleUnauthorized]
  );

  const updateProfessor = useCallback((id: string, patch: Partial<Professor>) => {
    setData((prev) => ({
      ...prev,
      professors: prev.professors.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const deleteProfessor = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        professors: prev.professors.filter((p) => p.id !== id),
      }));
      if (IS_API_MODE && tokenRef.current) {
        void apiRequest<void>(`/professors/${id}`, {
          method: 'DELETE',
          token: tokenRef.current,
          onUnauthorized: handleUnauthorized,
        });
      }
    },
    [handleUnauthorized]
  );

  const updateProfessorFeedback = useCallback(
    (id: string, status: OutreachStatus, feedback: string) => {
      if (IS_API_MODE && tokenRef.current) {
        void apiRequest<Professor>(`/professors/${id}/feedback`, {
          method: 'POST',
          token: tokenRef.current,
          body: { status, feedback },
          onUnauthorized: handleUnauthorized,
        }).then((updated) => {
          setData((prev) => ({
            ...prev,
            professors: prev.professors.map((p) => (p.id === id ? updated : p)),
          }));
        });
        return;
      }
      const today = getTodayIso();
      setData((prev) => ({
        ...prev,
        professors: prev.professors.map((p) =>
          p.id === id
            ? {
                ...p,
                status,
                feedback,
                lastUpdated: today,
                outreachHistory: [
                  {
                    id: makeId('log'),
                    date: today,
                    subject: `Marked: ${status}`,
                    body: feedback,
                    attachments: [],
                    kind: status === 'Positive Reply' ? 'reply' : 'note',
                  },
                  ...p.outreachHistory,
                ],
              }
            : p
        ),
      }));
    },
    [handleUnauthorized]
  );

  // ---- Applications ----
  const addApplication = useCallback(
    (a: Omit<ApplicationRecord, 'id'>) => {
      if (IS_API_MODE && tokenRef.current) {
        void apiRequest<ApplicationRecord>('/applications', {
          method: 'POST',
          token: tokenRef.current,
          body: a,
          onUnauthorized: handleUnauthorized,
        }).then((created) => {
          setData((prev) => ({ ...prev, applications: [created, ...prev.applications] }));
        });
        return;
      }
      setData((prev) => ({
        ...prev,
        applications: [{ ...a, id: makeId('app') }, ...prev.applications],
      }));
    },
    [handleUnauthorized]
  );

  const updateApplication = useCallback(
    (id: string, patch: Partial<ApplicationRecord>) => {
      setData((prev) => ({
        ...prev,
        applications: prev.applications.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      }));
      if (IS_API_MODE && tokenRef.current) {
        void apiRequest<ApplicationRecord>(`/applications/${id}`, {
          method: 'PATCH',
          token: tokenRef.current,
          body: {
            stage: patch.stage,
            nextStep: patch.nextStep,
            milestone: patch.milestone,
            deadline: patch.deadline,
            portalUrl: patch.portalUrl,
          },
          onUnauthorized: handleUnauthorized,
        });
      }
    },
    [handleUnauthorized]
  );

  const updateApplicationStage = useCallback(
    (id: string, stage: ApplicationStage) => {
      updateApplication(id, { stage });
    },
    [updateApplication]
  );

  const deleteApplication = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        applications: prev.applications.filter((a) => a.id !== id),
      }));
      if (IS_API_MODE && tokenRef.current) {
        void apiRequest<void>(`/applications/${id}`, {
          method: 'DELETE',
          token: tokenRef.current,
          onUnauthorized: handleUnauthorized,
        });
      }
    },
    [handleUnauthorized]
  );

  // ---- Documents ----
  const addDocument = useCallback(
    async (d: Omit<DocumentItem, 'id' | 'updatedAt'>, file?: File | null): Promise<DocumentItem> => {
      if (IS_API_MODE && tokenRef.current) {
        const formData = new FormData();
        formData.append('title', d.title);
        if (d.category) formData.append('category', d.category);
        if (d.description) formData.append('description', d.description);
        formData.append('version', d.version);
        formData.append('targetScope', d.targetScope);
        formData.append('status', d.status);
        if (file) formData.append('file', file);

        const created = await apiRequest<DocumentItem>('/documents', {
          method: 'POST',
          token: tokenRef.current,
          formData,
          onUnauthorized: handleUnauthorized,
        });
        setData((prev) => ({ ...prev, documents: [created, ...prev.documents] }));
        return created;
      }

      const id = makeId('doc');
      let stored = false;
      if (file) {
        await saveStoredFile(id, file);
        stored = true;
      }
      const nextDoc: DocumentItem = {
        ...d,
        id,
        filename: file?.name || d.filename,
        sizeLabel: file ? formatFileSize(file.size) : d.sizeLabel,
        mimeType: file?.type || d.mimeType,
        hasUploadedFile: stored,
        updatedAt: getTodayIso(),
      };
      setData((prev) => ({
        ...prev,
        documents: [nextDoc, ...prev.documents],
      }));
      return nextDoc;
    },
    [handleUnauthorized]
  );

  const updateDocument = useCallback(
    async (id: string, patch: Partial<DocumentItem>, file?: File | null): Promise<void> => {
      if (IS_API_MODE && tokenRef.current) {
        if (file) {
          const formData = new FormData();
          formData.append('file', file);
          const updated = await apiRequest<DocumentItem>(`/documents/${id}/file`, {
            method: 'PUT',
            token: tokenRef.current,
            formData,
            onUnauthorized: handleUnauthorized,
          });
          setData((prev) => ({
            ...prev,
            documents: prev.documents.map((d) => (d.id === id ? updated : d)),
          }));
        }
        if (Object.keys(patch).length > 0) {
          const updated = await apiRequest<DocumentItem>(`/documents/${id}`, {
            method: 'PATCH',
            token: tokenRef.current,
            body: patch,
            onUnauthorized: handleUnauthorized,
          });
          setData((prev) => ({
            ...prev,
            documents: prev.documents.map((d) => (d.id === id ? updated : d)),
          }));
        }
        return;
      }

      let storedPatch: Partial<DocumentItem> = {};
      if (file) {
        await saveStoredFile(id, file);
        storedPatch = {
          filename: file.name,
          sizeLabel: formatFileSize(file.size),
          mimeType: file.type || 'application/octet-stream',
          hasUploadedFile: true,
        };
      }
      setData((prev) => ({
        ...prev,
        documents: prev.documents.map((d) =>
          d.id === id ? { ...d, ...patch, ...storedPatch, updatedAt: getTodayIso() } : d
        ),
      }));
    },
    [handleUnauthorized]
  );

  const updateDocumentStatus = useCallback(
    (id: string, status: DocumentStatus) => {
      setData((prev) => ({
        ...prev,
        documents: prev.documents.map((d) =>
          d.id === id ? { ...d, status, updatedAt: getTodayIso() } : d
        ),
      }));
      if (IS_API_MODE && tokenRef.current) {
        void apiRequest<DocumentItem>(`/documents/${id}`, {
          method: 'PATCH',
          token: tokenRef.current,
          body: { status },
          onUnauthorized: handleUnauthorized,
        });
      }
    },
    [handleUnauthorized]
  );

  const downloadDocumentFile = useCallback(
    async (doc: DocumentItem): Promise<'uploaded' | 'template'> => {
      if (IS_API_MODE && tokenRef.current && doc.hasUploadedFile) {
        const blob = await apiDownloadBlob(
          `/documents/${doc.id}/download`,
          tokenRef.current,
          handleUnauthorized
        );
        triggerBlobDownload(blob, doc.filename);
        return 'uploaded';
      }
      if (!IS_API_MODE && doc.hasUploadedFile) {
        const blob = await getStoredFile(doc.id);
        if (blob) {
          triggerBlobDownload(blob, doc.filename);
          return 'uploaded';
        }
      }
      const { blob, filename } = buildSampleTemplateBlob(doc);
      triggerBlobDownload(blob, filename);
      return 'template';
    },
    [handleUnauthorized]
  );

  const deleteDocument = useCallback(
    async (id: string): Promise<void> => {
      setData((prev) => ({
        ...prev,
        documents: prev.documents.filter((d) => d.id !== id),
      }));
      if (IS_API_MODE && tokenRef.current) {
        await apiRequest<void>(`/documents/${id}`, {
          method: 'DELETE',
          token: tokenRef.current,
          onUnauthorized: handleUnauthorized,
        });
        return;
      }
      try {
        await deleteStoredFile(id);
      } catch {
        // Ignore IndexedDB cleanup errors
      }
    },
    [handleUnauthorized]
  );

  // ---- Recommenders ----
  const adjustRecommenderCount = useCallback(
    (id: string, delta: number) => {
      setData((prev) => ({
        ...prev,
        recommenders: prev.recommenders.map((r) => {
          if (r.id !== id) return r;
          const nextCount = Math.max(0, Math.min(r.totalCount, r.sentCount + delta));
          return { ...r, sentCount: nextCount };
        }),
      }));
      if (IS_API_MODE && tokenRef.current) {
        void apiRequest<RecommenderItem>(`/recommenders/${id}/count`, {
          method: 'PATCH',
          token: tokenRef.current,
          body: { delta },
          onUnauthorized: handleUnauthorized,
        });
      }
    },
    [handleUnauthorized]
  );

  const addRecommender = useCallback(
    (r: Omit<RecommenderItem, 'id'>) => {
      if (IS_API_MODE && tokenRef.current) {
        void apiRequest<RecommenderItem>('/recommenders', {
          method: 'POST',
          token: tokenRef.current,
          body: r,
          onUnauthorized: handleUnauthorized,
        }).then((created) => {
          setData((prev) => ({ ...prev, recommenders: [...prev.recommenders, created] }));
        });
        return;
      }
      setData((prev) => ({
        ...prev,
        recommenders: [...prev.recommenders, { ...r, id: makeId('rec') }],
      }));
    },
    [handleUnauthorized]
  );

  // ---- Deadlines ----
  const addCustomDeadline = useCallback(
    (d: Omit<CustomDeadline, 'id' | 'completed'>) => {
      if (IS_API_MODE && tokenRef.current) {
        void apiRequest<CustomDeadline>('/deadlines', {
          method: 'POST',
          token: tokenRef.current,
          body: d,
          onUnauthorized: handleUnauthorized,
        }).then((created) => {
          setData((prev) => ({ ...prev, customDeadlines: [...prev.customDeadlines, created] }));
        });
        return;
      }
      setData((prev) => ({
        ...prev,
        customDeadlines: [...prev.customDeadlines, { ...d, id: makeId('dl'), completed: false }],
      }));
    },
    [handleUnauthorized]
  );

  const toggleCustomDeadline = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        customDeadlines: prev.customDeadlines.map((d) =>
          d.id === id ? { ...d, completed: !d.completed } : d
        ),
      }));
      if (IS_API_MODE && tokenRef.current) {
        void apiRequest<CustomDeadline>(`/deadlines/${id}/toggle`, {
          method: 'PATCH',
          token: tokenRef.current,
          onUnauthorized: handleUnauthorized,
        });
      }
    },
    [handleUnauthorized]
  );

  const deleteCustomDeadline = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        customDeadlines: prev.customDeadlines.filter((d) => d.id !== id),
      }));
      if (IS_API_MODE && tokenRef.current) {
        void apiRequest<void>(`/deadlines/${id}`, {
          method: 'DELETE',
          token: tokenRef.current,
          onUnauthorized: handleUnauthorized,
        });
      }
    },
    [handleUnauthorized]
  );

  // ---- Mail ----
  const saveDraft = useCallback(
    (draft: MailDraft) => {
      setData((prev) => ({
        ...prev,
        drafts: {
          ...prev.drafts,
          [draft.professorId]: draft,
        },
      }));
      if (IS_API_MODE && tokenRef.current) {
        void apiRequest<MailDraft>(`/mail/drafts/${draft.professorId}`, {
          method: 'PUT',
          token: tokenRef.current,
          body: {
            template: draft.template,
            subject: draft.subject,
            body: draft.body,
            attachments: draft.attachments,
            setReminder: draft.setReminder,
          },
          onUnauthorized: handleUnauthorized,
        });
      }
    },
    [handleUnauthorized]
  );

  const sendMail = useCallback(
    (payload: SendMailPayload) => {
      if (IS_API_MODE && tokenRef.current) {
        void apiRequest<Professor>('/mail/send', {
          method: 'POST',
          token: tokenRef.current,
          body: payload,
          onUnauthorized: handleUnauthorized,
        }).then(() => {
          if (!tokenRef.current) return;
          void apiRequest<WorkspacePayload>('/workspace', {
            token: tokenRef.current,
            onUnauthorized: handleUnauthorized,
          }).then((ws) => setData(mapWorkspaceToState(ws)));
        });
        return;
      }

      const today = getTodayIso();
      setData((prev) => {
        const targetProf = prev.professors.find((p) => p.id === payload.professorId);
        const nextDrafts = { ...prev.drafts };
        delete nextDrafts[payload.professorId];

        const nextDeadlines =
          payload.setReminder && targetProf
            ? [
                {
                  id: makeId('dl'),
                  title: `Follow up · ${targetProf.name}`,
                  subtitle: `${targetProf.university} · ${payload.subject}`,
                  date: addDaysIso(today, 7),
                  completed: false,
                  category: 'Follow-up' as const,
                },
                ...prev.customDeadlines,
              ]
            : prev.customDeadlines;

        return {
          ...prev,
          drafts: nextDrafts,
          customDeadlines: nextDeadlines,
          professors: prev.professors.map((p) => {
            if (p.id !== payload.professorId) return p;
            return {
              ...p,
              status: p.status === 'Positive Reply' ? p.status : 'Sent · Awaiting',
              attachedFile: payload.attachments[0] ?? p.attachedFile,
              sentSummary: payload.subject,
              feedback: `Mail sent on ${today}. Follow up if no reply within 7 days.`,
              lastUpdated: today,
              outreachHistory: [
                {
                  id: makeId('log'),
                  date: today,
                  subject: payload.subject,
                  body: payload.body,
                  attachments: payload.attachments,
                  kind: 'sent',
                },
                ...p.outreachHistory,
              ],
            };
          }),
        };
      });
    },
    [handleUnauthorized]
  );

  const resetDemoData = useCallback(() => {
    if (IS_API_MODE && tokenRef.current) {
      void apiRequest<void>('/workspace/reset', {
        method: 'DELETE',
        token: tokenRef.current,
        onUnauthorized: handleUnauthorized,
      }).then(() => {
        setData((prev) => ({
          ...EMPTY_API_STATE,
          profileName: prev.profileName,
          profileInitials: prev.profileInitials,
          profileEmail: prev.profileEmail,
          cycleLabel: prev.cycleLabel,
        }));
      });
      return;
    }

    setData(SEED_DATA);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(PREV_STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    void clearAllStoredFiles().catch(() => {
      // Ignore IndexedDB cleanup errors
    });
  }, [handleUnauthorized]);

  // Show Sign-In screen when unauthenticated in API mode, or after signing out in local preview mode
  if ((IS_API_MODE && !accessToken) || (!IS_API_MODE && localSignedOut)) {
    return (
      <GoogleSignInScreen
        isApiMode={IS_API_MODE}
        justSignedOut={justSignedOut}
        onCredential={handleGoogleCredential}
        onContinuePreview={IS_API_MODE ? undefined : continuePreview}
        error={authError}
        loading={authLoading}
      />
    );
  }

  return (
    <ScholarContext.Provider
      value={{
        data,
        hydrated,
        isApiMode: IS_API_MODE,
        isAuthenticated: IS_API_MODE ? Boolean(accessToken) : !localSignedOut,
        theme,
        toggleTheme,
        signOut,
        addUniversity,
        updateUniversity,
        deleteUniversity,
        addProfessor,
        updateProfessor,
        deleteProfessor,
        updateProfessorFeedback,
        addApplication,
        updateApplicationStage,
        updateApplication,
        deleteApplication,
        addDocument,
        updateDocument,
        updateDocumentStatus,
        downloadDocumentFile,
        deleteDocument,
        adjustRecommenderCount,
        addRecommender,
        addCustomDeadline,
        toggleCustomDeadline,
        deleteCustomDeadline,
        saveDraft,
        sendMail,
        resetDemoData,
      }}
    >
      {children}
    </ScholarContext.Provider>
  );
}

export function useScholar(): ScholarContextValue {
  const ctx = useContext(ScholarContext);
  if (!ctx) throw new Error('useScholar must be used inside ScholarProvider');
  return ctx;
}
