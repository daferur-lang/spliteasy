export interface Member {
  id: string
  name: string
}

export interface Expense {
  id: string
  groupId: string
  description: string
  amount: number
  paidBy: string
  splitType: 'equal' | 'custom' | 'percentage'
  splits: Record<string, number>
  date: string
  createdAt: string
}

export interface Group {
  id: string
  name: string
  emoji: string
  members: Member[]
  createdAt: string
}

export interface Settlement {
  from: string
  to: string
  amount: number
}

export interface Toast {
  id: string
  message: string
  type: 'success' | 'info' | 'error'
}
