import { useEffect } from 'react'
import { Landing } from './scenes.jsx'
import { attachDemos, startAnimations } from './lib/scroll-interactions.js'
import PlanFinder from './components/plan-finder.jsx'

export default function App() {
  useEffect(() => {
    const detachDemos = attachDemos()
    startAnimations().catch((error) => console.error('스크롤 애니메이션 스크립트를 불러오지 못했습니다.', error))
    return detachDemos
  }, [])

  return (
    <>
      <Landing />
      <PlanFinder />
    </>
  )
}
