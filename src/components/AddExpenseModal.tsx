import { useState } from 'react'
import { useStore } from '../store/useStore'
import { Group } from '../types'
import { X } from 'lucide-react'

interface AddExpenseModalProps {
  group: Group
  onClose: () => void
}

type SplitType = 'equal' | 'custom' | 'percentage'

export function AddExpenseModal({ group, onClose }: AddExpenseModalProps) {
  const { addExpense } = useStore()
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [paidBy, setPaidBy] = useState(group.members[0].id)
  const [splitType, setSplitType] = useState<SplitType>('equal')
  const [customSplits, setCustomSplits] = useState<Record<string, string>>(
    Object.fromEntries(group.members.map(m => [m.id, '']))
  )
  const [percentageSplits, setPercentageSplits] = useState<Record<string, string>>(
    Object.fromEntries(group.members.map(m => [m.id, (100 / group.members.length).toFixed(0)]))
  )

  const totalAmount = parseFloat(amount) || 0

  const getSplits = (): Record<string, number> => {
    if (splitType === 'equal') {
      const n = group.members.length
      const share = Math.round((totalAmount / n) * 100) / 100
      const remainder = Math.round((totalAmount - share * n) * 100) / 100
      return Object.fromEntries(
        group.members.map((m, i) => [m.id, i === n - 1 ? Math.round((share + remainder) * 100) / 100 : share])
      )
    }
    if (splitType === 'custom') {
      return Object.fromEntries(
        group.members.map(m => [m.id, Math.round((parseFloat(customSplits[m.id]) || 0) * 100) / 100])
      )
    }
    return Object.fromEntries(
      group.members.map(m => {
        const pct = parseFloat(percentageSplits[m.id]) || 0
        return [m.id, Math.round((totalAmount * pct / 100) * 100) / 100]
      })
    )
  }

  const customTotal = Object.values(customSplits).reduce((s, v) => s + (parseFloat(v) || 0), 0)
  const pctTotal = Object.values(percentageSplits).reduce((s, v) => s + (parseFloat(v) || 0), 0)

  const isValid = () => {
    if (!description.trim() || totalAmount <= 0) return false
    if (splitType === 'custom') return Math.abs(customTotal - totalAmount) < 0.02
    if (splitType === 'percentage') return Math.abs(pctTotal - 100) < 1
    return true
  }

  const handleSubmit = () => {
    if (!isValid()) return
    addExpense({
      id: crypto.randomUUID(),
      groupId: group.id,
      description: description.trim(),
      amount: totalAmount,
      paidBy,
      splitType,
      splits: getSplits(),
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    })
    onClose()
  }

  const inputClass = 'w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-shadow'
  const smallInputClass = 'w-24 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm'

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-bold text-lg">Nuevo gasto</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-4 space-y-5">
          <input
            type="text"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="¿En qué se gastó? (Cena, Gasolina…)"
            className={inputClass}
            autoFocus
          />

          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">€</span>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="0.00"
              min="0"
              step="0.01"
              className={inputClass + ' pl-8 text-xl font-bold'}
            />
          </div>

          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">¿Quién pagó?</p>
            <div className="flex flex-wrap gap-2">
              {group.members.map(member => (
                <button
                  key={member.id}
                  onClick={() => setPaidBy(member.id)}
                  className={[
                    'px-3 py-2 rounded-xl text-sm font-medium transition-all',
                    paidBy === member.id
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  ].join(' ')}
                >
                  {member.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">¿Cómo se divide?</p>
            <div className="flex gap-1 bg-gray-100 dark:bg-gray-700 rounded-xl p-1 mb-3">
              {(['equal', 'custom', 'percentage'] as SplitType[]).map(type => (
                <button
                  key={type}
                  onClick={() => setSplitType(type)}
                  className={[
                    'flex-1 py-2 text-xs font-medium rounded-lg transition-all',
                    splitType === type
                      ? 'bg-white dark:bg-gray-600 shadow-sm text-emerald-600 dark:text-emerald-400'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                  ].join(' ')}
                >
                  {type === 'equal' ? '⚖️ Igual' : type === 'custom' ? '✏️ Manual' : '% Porcentaje'}
                </button>
              ))}
            </div>

            {splitType === 'equal' && totalAmount > 0 && (
              <div className="space-y-1 bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                {group.members.map(member => (
                  <div key={member.id} className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-300">{member.name}</span>
                    <span className="font-medium">{(totalAmount / group.members.length).toFixed(2)}€</span>
                  </div>
                ))}
              </div>
            )}

            {splitType === 'custom' && (
              <div className="space-y-2">
                {group.members.map(member => (
                  <div key={member.id} className="flex items-center gap-3">
                    <span className="text-sm flex-1 text-gray-700 dark:text-gray-300">{member.name}</span>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">€</span>
                      <input
                        type="number"
                        value={customSplits[member.id]}
                        onChange={e => setCustomSplits(prev => ({ ...prev, [member.id]: e.target.value }))}
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                        className={smallInputClass + ' pl-7 pr-3'}
                      />
                    </div>
                  </div>
                ))}
                <div className={[
                  'flex justify-between text-sm font-semibold pt-1 border-t border-gray-200 dark:border-gray-600',
                  Math.abs(customTotal - totalAmount) < 0.02 ? 'text-emerald-500' : 'text-red-400'
                ].join(' ')}>
                  <span>Suma</span>
                  <span>{customTotal.toFixed(2)}€ / {totalAmount.toFixed(2)}€</span>
                </div>
              </div>
            )}

            {splitType === 'percentage' && (
              <div className="space-y-2">
                {group.members.map(member => (
                  <div key={member.id} className="flex items-center gap-3">
                    <span className="text-sm flex-1 text-gray-700 dark:text-gray-300">{member.name}</span>
                    <div className="relative">
                      <input
                        type="number"
                        value={percentageSplits[member.id]}
                        onChange={e => setPercentageSplits(prev => ({ ...prev, [member.id]: e.target.value }))}
                        placeholder="0"
                        min="0"
                        max="100"
                        className={smallInputClass + ' pl-3 pr-7'}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">%</span>
                    </div>
                    {totalAmount > 0 && (
                      <span className="text-xs text-gray-400 w-14 text-right">
                        {(totalAmount * (parseFloat(percentageSplits[member.id]) || 0) / 100).toFixed(2)}€
                      </span>
                    )}
                  </div>
                ))}
                <div className={[
                  'flex justify-between text-sm font-semibold pt-1 border-t border-gray-200 dark:border-gray-600',
                  Math.abs(pctTotal - 100) < 1 ? 'text-emerald-500' : 'text-red-400'
                ].join(' ')}>
                  <span>Total</span>
                  <span>{pctTotal.toFixed(0)}%</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-gray-100 dark:border-gray-700">
          <button
            onClick={handleSubmit}
            disabled={!isValid()}
            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed text-white py-3 rounded-xl font-semibold transition-colors"
          >
            Añadir gasto
          </button>
        </div>
      </div>
    </div>
  )
}
