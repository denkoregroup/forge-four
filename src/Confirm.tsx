import { useEffect, useRef } from 'react'

interface Props {
  title: string
  yes: string
  onYes: () => void
  onNo: () => void
}

const btn = 'min-h-12 flex-1 rounded-xl border-2 px-3 font-semibold'

/** A yes-or-no question over the page. Escape and Cancel both mean no. */
export default function Confirm({ title, yes, onYes, onNo }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => ref.current?.showModal(), [])
  return (
    <dialog ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); onNo() }}
      className="m-auto w-[min(22rem,calc(100%-2rem))] rounded-2xl border border-line bg-card p-4 text-fg backdrop:bg-black/70">
      <p className="mb-4 text-lg font-bold">{title}</p>
      <div className="flex gap-2">
        <button className={`${btn} border-line`} onClick={onNo}>Cancel</button>
        <button className={`${btn} border-ember bg-ember text-bg`} onClick={onYes}>{yes}</button>
      </div>
    </dialog>
  )
}
