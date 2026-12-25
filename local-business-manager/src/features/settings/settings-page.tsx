import { Settings } from 'lucide-react'
import { ModulePlaceholder } from '@/components/layout/module-placeholder'

export function SettingsPage() {
  return (
    <ModulePlaceholder
      icon={Settings}
      eyebrow="Back office"
      phase="Phases 2–3"
      title="Settings"
      description="Business details, currency, tax configuration, local backup and restore, storage status and audit log."
      emptyTitle="Settings coming soon"
      emptyMessage="App installation, storage status and validated backup controls will be added in Phases 2 and 3."
      capabilities={[
        'Business profile, currency and tax settings',
        'Validated backup export and confirmed restore',
        'Persistent storage request and storage warnings',
        'Audit log of key changes',
      ]}
      note="All data lives in this browser profile. Clearing site data or changing browsers removes it unless restored from a validated backup."
    />
  )
}
