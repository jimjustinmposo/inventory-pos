import { Link } from 'react-router'
import { ArrowLeft, SearchX } from 'lucide-react'
import { EmptyModuleCard, PageHeader } from '@/components/layout/module-placeholder'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace"
        phase="Not found"
        title="Page not found"
        description="The page you asked for does not exist in this workspace."
      />
      <EmptyModuleCard
        icon={SearchX}
        title="Nothing here"
        message="Check the address or use the navigation to return to an existing module."
      >
        <Button asChild variant="secondary">
          <Link to="/">
            <ArrowLeft aria-hidden="true" />
            Back to dashboard
          </Link>
        </Button>
      </EmptyModuleCard>
    </div>
  )
}
