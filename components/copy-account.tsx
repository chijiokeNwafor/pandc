'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

export default function CopyAccount({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const reset = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(reset.current), []);

  async function copy() {
    window.clearTimeout(reset.current);
    try {
      await navigator.clipboard.writeText(value);
      setStatus('copied');
      reset.current = window.setTimeout(() => setStatus('idle'), 2000);
    } catch {
      setStatus('failed');
    }
  }

  const copied = status === 'copied';
  return (
    <span className="account-copy-wrap">
      <button
        type="button"
        className={`account-copy${copied ? ' is-copied' : ''}`}
        onClick={() => void copy()}
        aria-label={`Copy ${label}`}
      >
        {copied ? (
          <Check size={14} aria-hidden="true" />
        ) : (
          <Copy size={14} aria-hidden="true" />
        )}
        {copied ? 'Copied' : 'Copy'}
      </button>
      <output
        className={status === 'failed' ? 'account-copy-status' : 'sr-only'}
      >
        {copied
          ? `${label} copied`
          : status === 'failed'
            ? 'Unable to copy. Please select it instead.'
            : ''}
      </output>
    </span>
  );
}
