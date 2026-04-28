import { useState } from 'react'
import Onboarding from './components/Onboarding.jsx'
import ChatLayout from './components/ChatLayout.jsx'

export default function App() {
  const [profile, setProfile] = useState(null)

  if (!profile) {
    return <Onboarding onComplete={setProfile} />
  }

  return <ChatLayout profile={profile} />
}
