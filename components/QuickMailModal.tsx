'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Paperclip, X, ArrowUpRight, Send } from 'lucide-react';
import { Modal } from './Modal';
import { useScholar } from './ScholarProvider';

interface QuickMailModalProps {
  open: boolean;
  onClose: () => void;
  recipientEmail: string;
  recipientName: string;
  professorId?: string;
  onSent?: (message: string) => void;
}

function QuickMailForm({
  onClose,
  recipientEmail,
  recipientName,
  professorId,
  onSent,
}: Omit<QuickMailModalProps, 'open'>) {
  const { data, sendMail } = useScholar();
  const [subject, setSubject] = useState(
    () => `Prospective Graduate Applicant (Fall 2027) — ${recipientName}`
  );
  const [body, setBody] = useState(
    () =>
      `Dear ${recipientName},\n\nI am writing to express my interest in graduate research opportunities in your group for Fall 2027. I have attached my Academic CV for your review.\n\nBest regards,\n${data.profileName}`
  );
  const [attachedName, setAttachedName] = useState<string>('CV_AbdurRahman_2027_v4.1.pdf');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedProf =
      (professorId && data.professors.find((p) => p.id === professorId)) ||
      data.professors.find((p) => p.email.toLowerCase() === recipientEmail.toLowerCase());

    if (matchedProf) {
      sendMail({
        professorId: matchedProf.id,
        subject: subject.trim(),
        body: body.trim(),
        attachments: attachedName ? [attachedName] : [],
        setReminder: true,
      });
    }
    onSent?.(`Mail sent to ${recipientName} and logged to outreach history.`);
    onClose();
  };

  const fullComposerHref = professorId
    ? `/send-mail?prof=${encodeURIComponent(professorId)}`
    : `/send-mail`;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
      <div className="flex flex-col gap-1">
        <label className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
          To
        </label>
        <input
          type="email"
          value={recipientEmail}
          readOnly
          className="w-full rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2 font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Subject
        </label>
        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject"
          className="w-full rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Message
        </label>
        <textarea
          rows={5}
          required
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write your outreach message..."
          className="w-full rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] leading-relaxed text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2 flex-wrap">
          {attachedName && (
            <span className="inline-flex items-center gap-1.5 text-[12px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <Paperclip className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate max-w-[180px]">{attachedName}</span>
              <button
                type="button"
                onClick={() => setAttachedName('')}
                aria-label="Remove attachment"
                className="hover:text-light-error dark:hover:text-dark-error"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary cursor-pointer whitespace-nowrap transition-colors">
            <Paperclip className="w-3.5 h-3.5" />
            <span>Attach File</span>
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setAttachedName(file.name);
                e.target.value = '';
              }}
            />
          </label>
        </div>
        <Link
          href={fullComposerHref}
          onClick={onClose}
          className="inline-flex items-center gap-1 text-[12px] font-medium text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
        >
          <span>Full composer</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <footer className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container whitespace-nowrap transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 whitespace-nowrap transition-opacity"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Send &amp; Log Mail</span>
        </button>
      </footer>
    </form>
  );
}

export function QuickMailModal({
  open,
  onClose,
  recipientEmail,
  recipientName,
  professorId,
  onSent,
}: QuickMailModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Send Outreach Mail"
      description="Log correspondence and attach documents directly to your tracker."
      maxWidth="lg"
    >
      <QuickMailForm
        key={`${recipientEmail}-${open}`}
        onClose={onClose}
        recipientEmail={recipientEmail}
        recipientName={recipientName}
        professorId={professorId}
        onSent={onSent}
      />
    </Modal>
  );
}
