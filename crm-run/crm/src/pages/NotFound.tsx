import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/layout/PageHeader'
import { buttonClass } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'

interface NotFoundProps {
  title?: string
  description?: string
  back?: { to: string; label: string }
}

/** Unknown addresses, and detail pages whose record no longer exists. */
export default function NotFound({
  title = 'Page not found',
  description = 'Error 404. This address does not match any page in Pulse CRM.',
  back = { to: '/', label: 'Back to dashboard' },
}: NotFoundProps) {
  return (
    <>
      <PageHeader title={title} />
      <Card>
        <EmptyState
          icon={Compass}
          title={title}
          description={description}
          action={
            <Link to={back.to} className={buttonClass('primary')}>
              {back.label}
            </Link>
          }
        />
      </Card>
    </>
  )
}
