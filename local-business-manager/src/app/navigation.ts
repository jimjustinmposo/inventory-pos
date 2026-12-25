import {
  BarChart3,
  LayoutDashboard,
  Package,
  ReceiptText,
  Settings,
  ShoppingCart,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  description: string
  icon: LucideIcon
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export const navGroups: NavGroup[] = [
  {
    label: 'Operations',
    items: [
      {
        to: '/',
        label: 'Dashboard',
        description: 'Daily overview of sales, expenses and stock alerts.',
        icon: LayoutDashboard,
      },
      {
        to: '/pos',
        label: 'Point of Sale',
        description: 'Keyboard-first checkout, cart, discounts and tax.',
        icon: ShoppingCart,
      },
      {
        to: '/sales',
        label: 'Sales & Refunds',
        description: 'Receipt history with linked refunds and voids.',
        icon: ReceiptText,
      },
      {
        to: '/inventory',
        label: 'Inventory',
        description: 'Products, stock receiving, adjustments and ledger.',
        icon: Package,
      },
    ],
  },
  {
    label: 'Back office',
    items: [
      {
        to: '/expenses',
        label: 'Expenses',
        description: 'Operating expenses, categories and summaries.',
        icon: Wallet,
      },
      {
        to: '/employees',
        label: 'Employees & Salary',
        description: 'Employees, pay periods, advances and payments.',
        icon: Users,
      },
      {
        to: '/reports',
        label: 'Reports',
        description: 'Revenue, COGS, profit, expenses and payroll.',
        icon: BarChart3,
      },
      {
        to: '/settings',
        label: 'Settings',
        description: 'Business profile, tax, backup and storage.',
        icon: Settings,
      },
    ],
  },
]

export const navItems: NavItem[] = navGroups.flatMap((group) => group.items)

export function findNavItem(pathname: string): NavItem | undefined {
  return navItems.find((item) =>
    item.to === '/' ? pathname === '/' : pathname === item.to || pathname.startsWith(`${item.to}/`),
  )
}
