import { useEffect, useState } from 'react'
import { useAtomValue } from 'jotai'
import { pageScrollLocationAtom } from '@/store/scrollInfo'
import { floor } from 'lodash-es'

export function ReadingProgress() {
  const [percent, setPercent] = useState<number | null>(0)
  const scrollY = useAtomValue(pageScrollLocationAtom)

  useEffect(() => {
    const $article = document.querySelector('#markdown-wrapper')
    if (!$article) return

    const { offsetHeight, offsetTop } = $article as HTMLElement
    const fullHeight = offsetHeight + offsetTop - window.innerHeight

    // Article entièrement visible : la progression n'a pas de sens
    if (fullHeight <= 0) {
      setPercent(null)
    } else if (scrollY > fullHeight) {
      setPercent(100)
    } else {
      setPercent(floor((scrollY / fullHeight) * 100))
    }
  }, [scrollY])

  if (percent === null) return null

  return (
    <div>
      <hr className="my-2 border-primary max-w-[100px]" />
      <span className="text-sm">Progression {percent}&nbsp;%</span>
    </div>
  )
}
