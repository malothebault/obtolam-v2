import { themeAtom } from '@/store/theme'
import { useAtom } from 'jotai'

export function ThemeSwitch() {
  const [theme, setTheme] = useAtom(themeAtom)

  const left = { light: 4, system: 36, dark: 68 }[theme]

  return (
    <div className="relative inline-block">
      <div
        className="absolute -z-1 top-1 size-[32px] rounded-full bg-primary transition-transform shadow-sm"
        style={{
          transform: `translateX(${left}px)`,
        }}
      ></div>
      <div className="p-[3px] flex rounded-full border border-primary" role="radiogroup">
        <button
          className="size-[32px] flex items-center justify-center"
          type="button"
          aria-label="Passer au thème clair"
          onClick={() => setTheme('light')}
        >
          <i className="iconfont icon-sun"></i>
        </button>
        <button
          className="size-[32px] flex items-center justify-center"
          type="button"
          aria-label="Suivre le thème du système"
          onClick={() => setTheme('system')}
        >
          <i className="iconfont icon-computer"></i>
        </button>
        <button
          className="size-[32px] flex items-center justify-center"
          type="button"
          aria-label="Passer au thème sombre"
          onClick={() => setTheme('dark')}
        >
          <i className="iconfont icon-moon"></i>
        </button>
      </div>
    </div>
  )
}
