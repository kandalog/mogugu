/** カードの右上に置く、白い丸の中の「＞」 */
export function ArrowBadge() {
  return (
    <span className="flex size-7 items-center justify-center rounded-full bg-white">
      <svg
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4.5 2.5l3.5 3.5-3.5 3.5" />
      </svg>
    </span>
  );
}
