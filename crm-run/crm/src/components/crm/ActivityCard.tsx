import { CalendarDays, Mail, Phone, StickyNote } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useActions } from '../../hooks/useActions'
import type { Activity, LogType, RelatedType } from '../../types'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { Field, Textarea } from '../ui/Fields'
import { Tabs } from '../ui/Tabs'
import { Timeline } from './Timeline'

const TYPES = [
  { value: 'Call', label: 'Call', icon: Phone },
  { value: 'Email', label: 'Email', icon: Mail },
  { value: 'Meeting', label: 'Meeting', icon: CalendarDays },
  { value: 'Note', label: 'Note', icon: StickyNote },
] as const

const PROMPTS: Record<LogType, string> = {
  Call: 'What did you talk about?',
  Email: 'What was the email about?',
  Meeting: 'Who joined and what was decided?',
  Note: 'What should the team remember?',
}

interface ActivityCardProps {
  relatedType: RelatedType
  relatedId: string
  activities: Activity[]
}

/** "Log activity" form with the record's timeline below it. */
export function ActivityCard({ relatedType, relatedId, activities }: ActivityCardProps) {
  const { logActivity } = useActions()
  const [type, setType] = useState<LogType>('Call')
  const [body, setBody] = useState('')
  const [error, setError] = useState<string>()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!body.trim()) return setError('Write a short summary first')
    logActivity(type, body.trim(), relatedType, relatedId)
    setBody('')
    setError(undefined)
  }

  return (
    <Card title="Activity">
      <form onSubmit={submit} noValidate className="mb-6 space-y-3 border-b border-zinc-200 pb-5 dark:border-zinc-800">
        <Tabs variant="pill" label="Activity type" items={TYPES} value={type} onChange={setType} />
        <Field label="Summary" required error={error}>
          {(p) => (
            <Textarea
              {...p}
              value={body}
              placeholder={PROMPTS[type]}
              onChange={(e) => {
                setBody(e.target.value)
                setError(undefined)
              }}
            />
          )}
        </Field>
        <div className="flex justify-end">
          <Button type="submit" variant="primary">
            Log activity
          </Button>
        </div>
      </form>
      <Timeline activities={activities} subjectId={relatedId} emptyText="Log a call, email, meeting or note to start the timeline." />
    </Card>
  )
}
