import { useState } from 'react'
import { useStore } from '../store/useStore'
import { Group } from '../types'
import { ArrowLeft, Plus, Receipt, ArrowRight, CheckCircle } from 'lucide-react'
import { AddExpenseModal } from './AddExpenseModal'
import { calculateBalances, calculateSettlements } from '../utils/settlement'

interface GroupPageProps {
  group: Group
  onBack: () => void
}

type Tab = 'gastos' | 'balances' | 'liquidacion'

export function GroupPage({ group, onBack }: GroupPageProps) {
  const { expenses, deleteExpense } = useStore()
  const [tab, setTab] = useState<Tab>('gastos')
  const [showAddExpense, setShowAddExpense] = useState(false)

  const groupExpenses = expenses
    .filter(e => e.groupId === group.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const balances = calculateBalances(group.members, groupExpenses)
  const settlements = calculateSettlements(group.members, groupExpenses)
  const totalSpent = groupExpenses.reduce((s, e) => s + e.amount, 0)

  const getMember = (id: string) => group.members.find(m => m.id === id)

  const tabs: { id: Tab; label: string }[] = [
    { id: 'gastos', label: 'Gastos' },
    { id: 'balances', label: 'Balances' },
    { id: 'liquidacion', label: 'Liquidación' }
  ]

  return (
    <div>
      <div className="flex items-center gap-3 mb-5">
        <button
          onClick={onBack}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-2xl">{group.emoji}</span>
          <div className="min-w-0">
            <h1 className="font-bold text-lg leading-tight truncate">{group.name}</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {group.members.map(m => m.name).join(' · ')}
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowAddExpense(true)}
          className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-2 rounded-xl font-medium text-sm transition-all shadow-sm active:scale-95 shrink-0"
        >
          <Plus size={15} />
          Gasto
        </button>
      </div>

      {/* Summary banner */}
      <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-5 mb-4 text-white shadow-lg">
        <p className="text-emerald-100 text-sm font-medium">Total del grupo</p>
        <p className="text-4xl font-bold mt-1">{totalSpent.toFixed(2)}€</p>
        <div className="flex gap-4 mt-3 text-sm text-emerald-100">
          <span>{groupExpenses.length} gasto{groupExpenses.length !== 1 ? 's' : ''}</span>
          <span>·</span>
          <span>{settlements.length === 0 ? '¡Saldado! ✓' : `${settlements.length} pago${settlements.length !== 1 ? 's' : ''} pendiente${settlements.length !== 1 ? 's' : ''}`}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 mb-4">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={[
              'flex-1 py-2 text-sm font-medium rounded-lg transition-all',
              tab === t.id
                ? 'bg-white dark:bg-gray-700 shadow-sm text-emerald-600 dark:text-emerald-400'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            ].join(' ')}
          >
            {t.label}
            {t.id === 'liquidacion' && settlements.length > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center w-4 h-4 text-xs bg-red-400 text-white rounded-full">
                {settlements.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Gastos tab */}
      {tab === 'gastos' && (
        <div className="space-y-3">
          {groupExpenses.length === 0 ? (
            <div className="text-center py-16">
              <Receipt size={48} className="mx-auto text-gray-200 dark:text-gray-700 mb-3" />
              <p className="text-gray-500 dark:text-gray-400 font-medium">Sin gastos todavía</p>
              <button
                onClick={() => setShowAddExpense(true)}
                className="mt-3 text-emerald-500 hover:text-emerald-600 font-semibold text-sm"
              >
                Añadir primer gasto
              </button>
            </div>
          ) : (
            groupExpenses.map(expense => {
              const paidBy = getMember(expense.paidBy)
              const dateStr = new Date(expense.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
              return (
                <div
                  key={expense.id}
                  className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate">{expense.description}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                        Pagó <span className="font-medium text-emerald-600 dark:text-emerald-400">{paidBy?.name}</span> · {dateStr}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {Object.entries(expense.splits).map(([memberId, amt]) => {
                          const member = getMember(memberId)
                          return member ? (
                            <span
                              key={memberId}
                              className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full"
                            >
                              {member.name} {amt.toFixed(2)}€
                            </span>
                          ) : null
                        })}
                      </div>
                    </div>
                    <div className="flex items-start gap-2 shrink-0">
                      <p className="font-bold text-lg text-emerald-500">{expense.amount.toFixed(2)}€</p>
                      <button
                        onClick={() => {
                          if (confirm(`¿Eliminar "${expense.description}"?`)) deleteExpense(expense.id)
                        }}
                        className="text-gray-300 dark:text-gray-600 hover:text-red-400 text-xl leading-none mt-0.5 transition-colors"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}

      {/* Balances tab */}
      {tab === 'balances' && (
        <div className="space-y-3">
          {group.members.map(member => {
            const balance = balances[member.id] ?? 0
            const isPositive = balance > 0.01
            const isNegative = balance < -0.01
            return (
              <div
                key={member.id}
                className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700"
              >
                <div className="flex items-center gap-3">
                  <div className={[
                    'w-11 h-11 rounded-full flex items-center justify-center font-bold text-lg shrink-0',
                    isPositive ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400' :
                    isNegative ? 'bg-red-100 dark:bg-red-900/30 text-red-500' :
                    'bg-gray-100 dark:bg-gray-700 text-gray-500'
                  ].join(' ')}>
                    {member.name[0].toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">{member.name}</p>
                    <p className="text-xs text-gray-400">
                      {isPositive ? 'le deben dinero' : isNegative ? 'debe dinero' : 'está al día'}
                    </p>
                  </div>
                  <p className={[
                    'font-bold text-xl',
                    isPositive ? 'text-emerald-500' : isNegative ? 'text-red-400' : 'text-gray-400'
                  ].join(' ')}>
                    {balance > 0 ? '+' : ''}{balance.toFixed(2)}€
                  </p>
                </div>
              </div>
            )
          })}
          {groupExpenses.length > 0 && (
            <p className="text-xs text-center text-gray-400 dark:text-gray-500 pt-2">
              Positivo = te deben · Negativo = debes
            </p>
          )}
        </div>
      )}

      {/* Liquidación tab */}
      {tab === 'liquidacion' && (
        <div>
          {settlements.length === 0 ? (
            <div className="text-center py-16">
              <CheckCircle size={52} className="mx-auto text-emerald-400 mb-3" />
              <p className="text-xl font-bold">¡Todo saldado!</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">No hay deudas pendientes entre el grupo</p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                {settlements.length} transferencia{settlements.length !== 1 ? 's' : ''} para cerrar todas las deudas
              </p>
              {settlements.map((settlement, i) => {
                const from = getMember(settlement.from)
                const to = getMember(settlement.to)
                return (
                  <div
                    key={i}
                    className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center font-bold text-red-500 shrink-0">
                        {from?.name[0].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold">{from?.name}</span>
                          <ArrowRight size={14} className="text-gray-400 shrink-0" />
                          <span className="font-semibold">{to?.name}</span>
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">Transferencia pendiente</p>
                      </div>
                      <p className="font-bold text-xl text-emerald-500 shrink-0">{settlement.amount.toFixed(2)}€</p>
                    </div>
                  </div>
                )
              })}
              <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-3 mt-2">
                <p className="text-xs text-emerald-700 dark:text-emerald-400 text-center">
                  💡 Algoritmo de liquidación mínima — el número óptimo de transferencias
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {showAddExpense && <AddExpenseModal group={group} onClose={() => setShowAddExpense(false)} />}
    </div>
  )
}
