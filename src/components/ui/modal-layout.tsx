import { cn } from '../../lib/utils'

export const modalOverlayClass =
  'dialog-overlay fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-[2px]'

export const modalSurfaceClass =
  'dialog-content pointer-events-auto relative w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-auto rounded-2xl border border-white/70 bg-white p-6 shadow-2xl outline-none'

export function ModalViewport({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        'pointer-events-none fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4 sm:p-6',
        className,
      )}
    >
      {children}
    </div>
  )
}
