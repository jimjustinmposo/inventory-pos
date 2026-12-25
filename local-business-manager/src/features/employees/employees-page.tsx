import { Users } from 'lucide-react'
import { ModulePlaceholder } from '@/components/layout/module-placeholder'

export function EmployeesPage() {
  return (
    <ModulePlaceholder
      icon={Users}
      eyebrow="Back office"
      phase="Phase 7"
      title="Employees & Salary"
      description="Employee profiles, pay periods, salary entries, advances, deductions and payments — with amounts owed kept separate from amounts paid."
      emptyTitle="No employees yet"
      emptyMessage="Salary tracking will be added in Phase 7, with advances, deductions and payments kept as separate records."
      capabilities={[
        'Employee profiles and pay periods',
        'Gross, deductions, advances and net pay',
        'Separate payments and outstanding balances',
        'Auditable salary posting history',
      ]}
      note="Salary tracking is a local record-keeping tool only. It does not provide statutory payroll, tax or social-insurance compliance."
    />
  )
}
