import { useEffect, useRef, useState } from 'react'
import { animate } from 'framer-motion'
import {
  getDayOfYear,
  getDaysInYear,
  getDiffInDays,
  getStartOfDay,
  getStartOfYear,
} from '@/utils/date'
import { formatDecimal } from '@/utils/text'

export function TimelineProgress() {
  const [currentYear, setCurrentYear] = useState(0)
  const [dayOfYear, setDayOfYear] = useState(0)
  const [percentOfYear, setPercentOfYear] = useState(0)
  const [percentOfToday, setPercentOfToday] = useState(0)

  const updateInfo = () => {
    const now = new Date()
    setCurrentYear(now.getFullYear())

    const pastDays = getDiffInDays(getStartOfYear(now), now)
    setDayOfYear(getDayOfYear(now))
    setPercentOfYear((pastDays / getDaysInYear(now)) * 100)

    const pastTime = now.getTime() - getStartOfDay(now).getTime()
    setPercentOfToday((pastTime / 86400 / 1000) * 100)
  }

  useEffect(() => {
    updateInfo()
    const interval = setInterval(updateInfo, 1000)
    return () => {
      clearInterval(interval)
    }
  }, [])

  return (
    <>
      <p className="mt-4">
        Aujourd'hui, c'est le <CountUp to={dayOfYear} decimals={0} />
        {dayOfYear === 1 ? 'er' : 'e'} jour de l'année {currentYear}
      </p>
      <p className="mt-4">
        Nous avons déjà passé <CountUp to={percentOfYear} decimals={5} />
        &nbsp;% de l'année
      </p>
      <p className="mt-4">
        <CountUp to={percentOfToday} decimals={5} />
        &nbsp;% de la journée s'est écoulée
      </p>
    </>
  )
}

function CountUp({
  to,
  decimals,
  duration = 1,
}: {
  to: number
  decimals: number
  duration?: number
}) {
  const node = useRef<HTMLSpanElement>(null)
  const prev = useRef(0)

  useEffect(() => {
    if (!node.current) return

    const control = animate(prev.current, to, {
      duration,
      onUpdate: (value) => {
        node.current!.textContent = formatDecimal(value, decimals)
      },
    })
    prev.current = to

    return () => {
      control.stop()
    }
  }, [to, decimals, duration])

  return <span ref={node}></span>
}
