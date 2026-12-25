import { Route, Routes } from 'react-router'
import { AppShell } from '@/components/layout/app-shell'
import { DashboardPage } from '@/features/dashboard/dashboard-page'
import { EmployeesPage } from '@/features/employees/employees-page'
import { ExpensesPage } from '@/features/expenses/expenses-page'
import { InventoryPage } from '@/features/inventory/inventory-page'
import { NotFoundPage } from '@/features/not-found/not-found-page'
import { PosPage } from '@/features/pos/pos-page'
import { ReportsPage } from '@/features/reports/reports-page'
import { SalesPage } from '@/features/sales/sales-page'
import { SettingsPage } from '@/features/settings/settings-page'
import { PwaProvider } from '@/pwa/pwa-provider'

function App() {
  return (
    <PwaProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="pos" element={<PosPage />} />
          <Route path="sales" element={<SalesPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="expenses" element={<ExpensesPage />} />
          <Route path="employees" element={<EmployeesPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </PwaProvider>
  )
}

export default App
