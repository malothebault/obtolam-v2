import { useEffect, useState } from 'react'
import Svg from '@/assets/signature.svg?raw'
import clsx from 'clsx'

export function AnimatedSignature() {
  // Le tracé démarre à l'hydratation, donc quand la signature arrive à l'écran
  const [isDrawing, setIsDrawing] = useState(false)

  useEffect(() => {
    setIsDrawing(true)
  }, [])

  return (
    <div
      className={clsx('animated-signature', { 'is-drawing': isDrawing })}
      dangerouslySetInnerHTML={{
        __html: Svg,
      }}
    ></div>
  )
}
