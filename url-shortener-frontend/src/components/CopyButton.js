'use client';
import { useEffect, useRef, useState } from 'react';
import { CheckIcon, CopyIcon } from '@/components/icons';

export default function CopyButton({ value, className = '', iconClassName = 'h-4 w-4' }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return; // clipboard blocked (non-https / denied permission)
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button type="button" onClick={handleCopy} className={className}>
      {copied ? <CheckIcon className={iconClassName} /> : <CopyIcon className={iconClassName} />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}
