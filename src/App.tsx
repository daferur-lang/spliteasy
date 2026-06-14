import { useState } from 'react'
import { Layout } from './components/Layout'
import { HomePage } from './components/HomePage'
import { GroupPage } from './components/GroupPage'
import { Group } from './types'

export default function App() {
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null)

  return (
    <Layout>
      {selectedGroup ? (
        <GroupPage group={selectedGroup} onBack={() => setSelectedGroup(null)} />
      ) : (
        <HomePage onSelectGroup={setSelectedGroup} />
      )}
    </Layout>
  )
}
