"use client";

export function RipplePulseLoader({ className = "" }: { className?: string }) {
  return (
    <div className={`romingooo-ripple-loader ${className}`} aria-hidden="true">
      <div className="box">
        <div className="logo">
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-7 w-7"
          >
            <path d="M2 20 9.5 7l3.6 6.2L15.5 9 22 20H2Z" />
          </svg>
        </div>
      </div>
      <div className="box" />
      <div className="box" />
      <div className="box" />
      <div className="box" />
    </div>
  );
}
