import { Member, Expense, Settlement } from '../types'

export function calculateBalances(members: Member[], expenses: Expense[]): Record<string, number> {
  const balances: Record<string, number> = {}
  members.forEach(m => { balances[m.id] = 0 })

  expenses.forEach(expense => {
    if (balances[expense.paidBy] !== undefined) {
      balances[expense.paidBy] += expense.amount
    }
    Object.entries(expense.splits).forEach(([memberId, share]) => {
      if (balances[memberId] !== undefined) {
        balances[memberId] -= share
      }
    })
  })

  Object.keys(balances).forEach(id => {
    balances[id] = Math.round(balances[id] * 100) / 100
  })

  return balances
}

// Greedy algorithm: minimizes number of transactions to settle all debts
export function calculateSettlements(members: Member[], expenses: Expense[]): Settlement[] {
  const balances = calculateBalances(members, expenses)

  const creditors: { id: string; amount: number }[] = []
  const debtors: { id: string; amount: number }[] = []

  Object.entries(balances).forEach(([id, balance]) => {
    if (balance > 0.01) creditors.push({ id, amount: balance })
    else if (balance < -0.01) debtors.push({ id, amount: -balance })
  })

  creditors.sort((a, b) => b.amount - a.amount)
  debtors.sort((a, b) => b.amount - a.amount)

  const settlements: Settlement[] = []
  let i = 0
  let j = 0

  while (i < creditors.length && j < debtors.length) {
    const credit = creditors[i]
    const debt = debtors[j]
    const amount = Math.min(credit.amount, debt.amount)

    settlements.push({ from: debt.id, to: credit.id, amount: Math.round(amount * 100) / 100 })

    credit.amount -= amount
    debt.amount -= amount

    if (credit.amount < 0.01) i++
    if (debt.amount < 0.01) j++
  }

  return settlements
}
