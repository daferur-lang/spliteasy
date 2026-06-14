import { useState } from 'react'
import { useStore } from '../store/useStore'
import { X, Plus, Trash2 } from 'lucide-react'

const EMOJIS = ['🏠', '✈️', '🍕', '🎉', '🎮', '🏖️', '🎵', '🏋️', '🛒', '💼', '🚗', '🎓']

interface AddGroupModalProps {
  onClose: () => void
}

export function AddGroupModal({ onClose }: AddGroupModalProps) {
  const { addGroup } = useStore()
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('🏠')
  const [members, setMembers] = useState(['', ''])

  const addMember = () => setMembers(prev => [...prev, ''])

  const removeMember = (index: number) => {
    if (members.length > 2) setMembers(prev => prev.filter((_, i) => i !== index))
  }

  const updateMember = (index: number, value: string) => {
    setMembers(prev => {
      const next = [...prev]
      next[index] = value
      return next
    })
  }

  const handleSubmit = () => {
    const validMembers = members.map(m => m.trim()).filter(Boolean)
    if (!name.trim() || validMembers.length < 2) return

    addGroup({
      id: crypto.randomUUID(),
      name: name.trim(),
      emoji,
      members: validMembers.map(m => ({ id: crypto.randomUUID(), name: m })),
      createdAt: new Date().toISOString()
    })
    onClose()
  }

  const isValid = name.trim() && members.filter(m => m.trim()).length >= 2

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-bold text-lg">Nuevo grupo</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-4 space-y-5">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Icono</p>
            <div className="flex flex-wrap gap-2">
              {EMOJIS.map(e => (
                <button
                  key={e}
                  onClick={() => setEmoji(e)}
                  className={[
                    'text-2xl p-2 rounded-xl transition-all',
                    emoji === e
                      ? 'bg-emerald-100 dark:bg-emerald-900/50 ring-2 ring-emerald-500 scale-110'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                  ].join(' ')}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Nombre del grupo</p>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Piso de Madrid, Viaje a Lisboa…"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-shadow"
              autoFocus
            />
          </div>

          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Miembros</p>
            <div className="space-y-2">
              {members.map((member, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text"
                    value={member}
                    onChange={e => updateMember(i, e.target.value)}
                    placeholder={`Persona ${i + 1}`}
                    onKeyDown={e => e.key === 'Enter' && addMember()}
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  {members.length > 2 && (
                    <button
                      onClick={() => removeMember(i)}
                      className="p-3 text-gray-400 hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              onClick={addMember}
              className="mt-2 flex items-center gap-1.5 text-sm text-emerald-500 hover:text-emerald-600 font-medium"
            >
              <Plus size={15} />
              Añadir miembro
            </button>
          </div>
        </div>

        <div className="p-4 border-t border-gray-100 dark:border-gray-700">
          <button
            onClick={handleSubmit}
            disabled={!isValid}
            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed text-white py-3 rounded-xl font-semibold transition-colors"
          >
            Crear grupo
          </button>
        </div>
      </div>
    </div>
  )
}
