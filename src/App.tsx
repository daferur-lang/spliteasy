import { useState } from 'react'
import { Layout } from './components/Layout'
import { HomePage } from './components/HomePage'
import { GroupPage } from './components/GroupPage'
import { useStore } from './store/useStore'
import { Group } from './types'

export default function App() {
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null)
  const group = useStore(state => state.groups.find(g => g.id === selectedGroupId)) ?? null

  return (
    <Layout>
      {group ? (
        <GroupPage group={group} onBack={() => setSelectedGroupId(null)} />
      ) : (
        <HomePage onSelectGroup={(g: Group) => setSelectedGroupId(g.id)} />
      )}
    </Layout>
  )
}
