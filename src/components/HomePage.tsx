import { useState } from 'react'
import { useStore } from '../store/useStore'
import { Group } from '../types'
import { Plus, Users, Trash2, ChevronRight } from 'lucide-react'
import { AddGroupModal } from './AddGroupModal'

interface HomePageProps {
  onSelectGroup: (group: Group) => void
}

export function HomePage({ onSelectGroup }: HomePageProps) {
  const { groups, expenses, deleteGroup } = useStore()
  const [showAddGroup, setShowAddGroup] = useState(false)

  const getGroupTotal = (groupId: string) =>
    expenses.filter(e => e.groupId === groupId).reduce((sum, e) => sum + e.amount, 0)

  const getExpenseCount = (groupId: string) =>
    expenses.filter(e => e.groupId === groupId).length

  return (
    <div>
      <div className="flex items-end justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Mis grupos</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {groups.length === 0 ? 'Sin grupos todavía' : `${groups.length} grupo${groups.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button
          onClick={() => setShowAddGroup(true)}
          className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-all shadow-sm hover:shadow-md active:scale-95"
        >
          <Plus size={16} />
          Nuevo grupo
        </button>
      </div>

      {groups.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-7xl mb-4">💸</div>
          <p className="text-xl font-bold mb-1">Sin grupos todavía</p>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-8 max-w-xs mx-auto">
            Crea un grupo para empezar a repartir gastos entre amigos, compañeros de piso o en tus viajes
          </p>
          <button
            onClick={() => setShowAddGroup(true)}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-sm hover:shadow-md"
          >
            Crear primer grupo
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {groups.map(group => (
            <div
              key={group.id}
              onClick={() => onSelectGroup(group)}
              className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 cursor-pointer hover:shadow-md hover:border-emerald-200 dark:hover:border-emerald-800 transition-all active:scale-[0.99]"
            >
              <div className="flex items-center gap-3">
                <span className="text-3xl">{group.emoji}</span>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold truncate">{group.name}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-0.5">
                    <Users size={12} />
                    {group.members.map(m => m.name).join(', ')}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right">
                    <p className="text-emerald-500 font-bold">{getGroupTotal(group.id).toFixed(2)}€</p>
                    <p className="text-xs text-gray-400">{getExpenseCount(group.id)} gasto{getExpenseCount(group.id) !== 1 ? 's' : ''}</p>
                  </div>
                  <button
                    onClick={e => {
                      e.stopPropagation()
                      if (confirm(`¿Eliminar "${group.name}" y todos sus gastos?`)) {
                        deleteGroup(group.id)
                      }
                    }}
                    className="p-2 text-gray-300 dark:text-gray-600 hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                  <ChevronRight size={16} className="text-gray-300 dark:text-gray-600" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddGroup && <AddGroupModal onClose={() => setShowAddGroup(false)} />}
    </div>
  )
}
