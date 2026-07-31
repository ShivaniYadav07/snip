const stroke = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round'
};

export function LinkIcon(props) {
  return (
    <svg {...stroke} {...props}>
      <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.8 1.8" />
      <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.8-1.8" />
    </svg>
  );
}

export function CheckIcon(props) {
  return (
    <svg {...stroke} strokeWidth="2.5" {...props}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function CopyIcon(props) {
  return (
    <svg {...stroke} {...props}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </svg>
  );
}

export function ArrowRightIcon(props) {
  return (
    <svg {...stroke} strokeWidth="2.5" {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function SpinnerIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z" />
    </svg>
  );
}

export function RefreshIcon(props) {
  return (
    <svg {...stroke} {...props}>
      <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  );
}

export function TrendIcon(props) {
  return (
    <svg {...stroke} {...props}>
      <path d="M3 17l6-6 4 4 7-7" />
      <path d="M21 8V4h-4" />
    </svg>
  );
}

export function ClickIcon(props) {
  return (
    <svg {...stroke} {...props}>
      <path d="M9 11.5V5a2 2 0 1 1 4 0v6m0-1.5a2 2 0 1 1 4 0V13m0-1.5a2 2 0 1 1 4 0V16a5 5 0 0 1-5 5h-2a6 6 0 0 1-6-6v-1l-2.2-3.4a2 2 0 0 1 3.3-2.2L9 12" />
    </svg>
  );
}

export function SearchIcon(props) {
  return (
    <svg {...stroke} {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function TrashIcon(props) {
  return (
    <svg {...stroke} {...props}>
      <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
    </svg>
  );
}

export function PencilIcon(props) {
  return (
    <svg {...stroke} {...props}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

export function ChevronLeftIcon(props) {
  return (
    <svg {...stroke} strokeWidth="2.5" {...props}>
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export function ChevronRightIcon(props) {
  return (
    <svg {...stroke} strokeWidth="2.5" {...props}>
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export function XIcon(props) {
  return (
    <svg {...stroke} {...props}>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export function AlertIcon(props) {
  return (
    <svg {...stroke} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4M12 16h.01" />
    </svg>
  );
}

export function ClockIcon(props) {
  return (
    <svg {...stroke} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}
