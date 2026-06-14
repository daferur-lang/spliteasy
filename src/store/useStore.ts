import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Group, Expense, Toast } from '../types'

interface StoreState {
  groups: Group[]
  expenses: Expense[]
  darkMode: boolean
  isOnline: boolean
  toasts: Toast[]
  addGroup: (group: Group) => void
  deleteGroup: (groupId: string) => void
  addExpense: (expense: Expense) => void
  deleteExpense: (expenseId: string) => void
  toggleDarkMode: () => void
  setOnline: (online: boolean) => void
  addToast: (message: string, type?: Toast['type']) => void
  removeToast: (id: string) => void
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      groups: [],
      expenses: [],
      darkMode: true,
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      toasts: [],

      addGroup: (group) => set(state => ({ groups: [...state.groups, group] })),

      deleteGroup: (groupId) =>
        set(state => ({
          groups: state.groups.filter(g => g.id !== groupId),
          expenses: state.expenses.filter(e => e.groupId !== groupId)
        })),

      addExpense: (expense) => {
        set(state => ({ expenses: [...state.expenses, expense] }))
        get().addToast(`"${expense.description}" añadido`, 'success')
      },

      deleteExpense: (expenseId) =>
        set(state => ({ expenses: state.expenses.filter(e => e.id !== expenseId) })),

      toggleDarkMode: () => set(state => ({ darkMode: !state.darkMode })),

      setOnline: (online) => {
        const wasOffline = !get().isOnline
        set({ isOnline: online })
        if (online && wasOffline) {
          get().addToast('Conexión restaurada — datos sincronizados', 'success')
        } else if (!online) {
          get().addToast('Sin conexión — modo offline activo', 'info')
        }
      },

      addToast: (message, type = 'info') => {
        const id = crypto.randomUUID()
        set(state => ({ toasts: [...state.toasts, { id, message, type }] }))
        setTimeout(() => get().removeToast(id), 3500)
      },

      removeToast: (id) =>
        set(state => ({ toasts: state.toasts.filter(t => t.id !== id) }))
    }),
    {
      name: 'spliteasy-storage',
      partialize: (state) => ({
        groups: state.groups,
        expenses: state.expenses,
        darkMode: state.darkMode
      })
    }
  )
)
