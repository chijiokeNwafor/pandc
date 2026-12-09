'use client';

import { useState } from 'react';

export default function CopyAccount({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  const [message, setMessage] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setMessage('Copied');
    } catch {
      setMessage('Unable to copy. Please select the number instead.');
    }
  }

  return (
    <span className="account-copy-wrap">
      <button
        type="button"
        className="account-copy"
        onClick={() => void copy()}
        aria-label={`Copy ${label}`}
      >
        Copy
      </button>
      <output className="account-copy-status">
        {message}
      </output>
    </span>
  );
}
