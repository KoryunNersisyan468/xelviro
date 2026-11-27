'use client';

import React, { useState } from 'react';
import type { Dictionary } from '@/lib/i18n/types';

export function ContactFormClient({ dict }: { dict: Dictionary }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setErrorMsg('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setErrorMsg(data.error || dict.auth.errorValidation);
        return;
      }
      setStatus('success');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setStatus('error');
      setErrorMsg(dict.auth.errorValidation);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
      {status === 'success' ? (
        <div className="rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 text-sm text-emerald-800 dark:text-emerald-200">
          {dict.staticPages.contactSuccess}
        </div>
      ) : null}

      {status === 'error' ? (
        <div className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 p-4 text-sm text-rose-700 dark:text-rose-200">
          {errorMsg}
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium mb-1">{dict.staticPages.contactName}</label>
          <input
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">{dict.staticPages.contactEmail}</label>
          <input
            type="email"
            dir="ltr"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm ltr-isolate"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium mb-1">{dict.staticPages.contactSubject}</label>
        <input
          type="text"
          required
          minLength={2}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-medium mb-1">{dict.staticPages.contactMessage}</label>
        <textarea
          required
          minLength={10}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="inline-flex h-11 items-center rounded-lg bg-[var(--accent-primary)] px-6 text-sm font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
      >
        {dict.staticPages.contactSubmit}
      </button>
    </form>
  );
}
