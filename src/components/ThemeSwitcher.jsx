import { useEffect, useState } from 'react'

// 可选主题。swatch 是切换按钮上的小色块颜色
const THEMES = [
  { id: 'white', name: '简约白', swatch: '#f4f5f7' },
  { id: 'pixel', name: '千禧像素粉', swatch: '#ff2f92' },
]

export default function ThemeSwitcher() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'white')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])

  return (
    <div className="theme-switcher" role="group" aria-label="切换主题">
      {THEMES.map((t) => (
        <button
          key={t.id}
          type="button"
          title={t.name}
          aria-label={t.name}
          className={'theme-dot' + (theme === t.id ? ' active' : '')}
          style={{ '--swatch': t.swatch }}
          onClick={() => setTheme(t.id)}
        />
      ))}
    </div>
  )
}
