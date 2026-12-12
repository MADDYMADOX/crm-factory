import { FileUp } from 'lucide-react'
import { useEffect, useRef, useState, type DragEvent } from 'react'
import { useActions } from '../../hooks/useActions'
import { cn } from '../../lib/cn'
import { downloadTemplate, previewImport, type ImportPreview } from '../../lib/contactCsv'
import { plural } from '../../lib/format'
import { useCurrentUser } from '../../store/selectors'
import { useCrm } from '../../store/useCrm'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Overlay'
import { muted } from '../ui/styles'

const MAX_BYTES = 5 * 1024 * 1024

export function ImportDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const currentUser = useCurrentUser()
  const { importContacts } = useActions()
  const input = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<(ImportPreview & { fileName: string }) | null>(null)
  const [over, setOver] = useState(false)

  useEffect(() => {
    if (open) setPreview(null)
  }, [open])

  const read = async (file: File | undefined) => {
    if (!file) return
    const failed = (error: string) =>
      setPreview({ fileName: file.name, rows: [], skipped: [], mapped: [], ignored: [], error })
    if (file.size > MAX_BYTES) return failed('This file is larger than 5 MB. Split it and import the parts.')
    try {
      const { contacts, users } = useCrm.getState()
      setPreview({ fileName: file.name, ...previewImport(await file.text(), { existing: contacts, users, currentUser }) })
    } catch {
      failed('This file could not be read. Save it as CSV and try again.')
    }
  }
  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setOver(false)
    void read(event.dataTransfer.files[0])
  }

  const ready = preview !== null && !preview.error && preview.rows.length > 0

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="md"
      title="Import contacts"
      description="Choose a CSV file with a header row. Columns are matched by name."
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            disabled={!ready}
            onClick={() => {
              if (preview) importContacts(preview.rows)
              onClose()
            }}
          >
            {ready ? `Import ${plural(preview.rows.length, 'contact')}` : 'Import'}
          </Button>
        </>
      }
    >
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cn(
          'flex flex-col items-center rounded-xl border border-dashed px-4 py-8 text-center transition-colors duration-150',
          over ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-400/10' : 'border-zinc-300 dark:border-zinc-700',
        )}
      >
        <FileUp className="size-6 text-zinc-400" aria-hidden />
        <p className="mt-2 font-medium break-all">{preview?.fileName ?? 'Drop a CSV file here'}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Button size="sm" data-autofocus onClick={() => input.current?.click()}>
            {preview ? 'Choose another file' : 'Choose file'}
          </Button>
          <Button size="sm" variant="ghost" onClick={downloadTemplate}>
            Download template
          </Button>
        </div>
        <input
          ref={input}
          type="file"
          accept=".csv,text/csv"
          aria-label="CSV file"
          tabIndex={-1}
          className="hidden"
          onChange={(e) => {
            void read(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </div>

      {preview && (
        <div className="mt-4 space-y-2 text-sm" role="status">
          {preview.error ? (
            <p className="text-rose-600 dark:text-rose-400">{preview.error}</p>
          ) : (
            <>
              <p>
                <span className="font-medium">{plural(preview.rows.length, 'contact')} ready to import.</span>{' '}
                {preview.skipped.length > 0 && `${plural(preview.skipped.length, 'row')} will be skipped.`}
              </p>
              <p className={cn('text-xs', muted)}>
                Matched columns: {preview.mapped.join(', ')}.
                {preview.ignored.length > 0 && ` Not used: ${preview.ignored.join(', ')}.`} Companies that do not exist yet
                will be created.
              </p>
              {preview.skipped.length > 0 && (
                <ul className={cn('max-h-28 list-inside list-disc overflow-y-auto text-xs', muted)}>
                  {preview.skipped.slice(0, 50).map(({ line, reason }) => (
                    <li key={line}>
                      Row {line}: {reason}
                    </li>
                  ))}
                  {preview.skipped.length > 50 && <li>and {preview.skipped.length - 50} more</li>}
                </ul>
              )}
            </>
          )}
        </div>
      )}
    </Dialog>
  )
}
