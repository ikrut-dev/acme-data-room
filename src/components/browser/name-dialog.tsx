import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useId } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog'
import { Input } from '../ui/input'

const nameSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name.').max(100, 'Keep the name under 100 characters.'),
})

type FormValues = z.infer<typeof nameSchema>

type NameDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  label: string
  initialValue?: string
  submitLabel: string
  onSubmit: (name: string) => Promise<void>
}

export function NameDialog({
  open,
  onOpenChange,
  title,
  description,
  label,
  initialValue = '',
  submitLabel,
  onSubmit,
}: NameDialogProps) {
  const inputId = useId()

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(nameSchema),
    defaultValues: { name: initialValue },
  })

  useEffect(() => {
    if (open) reset({ name: initialValue })
  }, [initialValue, open, reset])

  const submit = handleSubmit(async ({ name }) => {
    try {
      await onSubmit(name)
      onOpenChange(false)
    } catch (error) {
      setError('name', {
        message: error instanceof Error ? error.message : 'Something went wrong. Please try again.',
      })
    }
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>

          <label className="block text-sm font-semibold text-slate-700" htmlFor={inputId}>
            {label}
          </label>
          <Input
            id={inputId}
            className="mt-2"
            aria-invalid={Boolean(errors.name)}
            autoComplete="off"
            {...register('name')}
          />
          {errors.name && <p className="mt-2 text-sm font-medium text-rose-600">{errors.name.message}</p>}

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
