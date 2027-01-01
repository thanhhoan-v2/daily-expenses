export function PenRing() {
  return (
    <span aria-hidden className="pointer-events-none absolute -inset-x-1.5 -inset-y-[5px] z-10">
      <svg viewBox="0 0 60 54" preserveAspectRatio="none" className="size-full overflow-visible fill-none">
        <path
          pathLength={1}
          d="M41 5C24 0 5 8 4 26c-1 17 16 25 31 23 15-2 23-12 21-25C54 11 40 3 22 7"
          strokeDasharray={1}
          strokeLinecap="round"
          className="animate-draw stroke-pen stroke-2"
        />
      </svg>
    </span>
  );
}
