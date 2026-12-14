import { Character } from "@/components/Character";

const bar = "animate-skeleton rounded-full border-2 border-sand-line bg-sand";

/** 読み込み中：一覧の形をした仮の表示 */
export function StoreListSkeleton() {
  return (
    <>
      <div
        aria-hidden="true"
        className="flex flex-none flex-col gap-2.5 border-b-2 border-ink bg-white px-5 pt-3.5 pb-3"
      >
        <div className={`${bar} h-11`} />
        <div className="flex gap-2">
          {[72, 64, 52, 64].map((w, i) => (
            <div key={i} className={`${bar} h-11`} style={{ width: w }} />
          ))}
        </div>
      </div>
      <div
        aria-busy="true"
        className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-hidden px-5 pt-4 pb-5"
      >
        <p
          role="status"
          className="m-0 flex items-center gap-2.5 text-base leading-snug font-black"
        >
          <Character size={36} />
          もぐもぐ読み込み中…
        </p>
        <div aria-hidden="true" className="grid grid-cols-2 gap-3">
          <div className="animate-skeleton h-[84px] rounded-2xl border-2 border-sand-line bg-sand" />
          <div className="animate-skeleton h-[84px] rounded-2xl border-2 border-sand-line bg-sand" />
        </div>
        {[0, 1].map((i) => (
          <div
            key={i}
            aria-hidden="true"
            className="animate-skeleton flex flex-col gap-3 rounded-2xl border-2 border-sand-line bg-white p-3.5"
          >
            <div className="h-[132px] rounded-xl border-2 border-sand-line bg-sand" />
            <div className="h-[18px] w-[62%] rounded-full border-2 border-sand-line bg-sand" />
            <div className="h-3 w-[44%] rounded-full border-2 border-sand-line bg-sand" />
            <div className="h-3 w-[88%] rounded-full border-2 border-sand-line bg-sand" />
          </div>
        ))}
      </div>
    </>
  );
}
