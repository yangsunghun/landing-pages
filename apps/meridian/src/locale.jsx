import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { copy as en } from './copy'
import { ko } from './copy-ko'

const STORAGE_KEY = 'meridian-locale'

export function mergeCopy(base, overlay) {
  if (overlay == null) return base
  if (Array.isArray(base) && Array.isArray(overlay)) {
    return base.map((item, index) => mergeCopy(item, overlay[index]))
  }
  if (base && typeof base === 'object' && typeof overlay === 'object' && !Array.isArray(overlay)) {
    const next = { ...base }
    for (const key of Object.keys(overlay)) next[key] = mergeCopy(base[key], overlay[key])
    return next
  }
  return overlay
}

const dictionaries = { en, ko }

function readLocale() {
  if (typeof window === 'undefined') return 'en'
  const query = new URLSearchParams(window.location.search).get('lang')
  if (query === 'ko' || query === 'en') return query
  const stored = window.localStorage.getItem(STORAGE_KEY)
  if (stored === 'ko' || stored === 'en') return stored
  return window.navigator.language?.toLowerCase().startsWith('ko') ? 'ko' : 'en'
}

const LocaleContext = createContext({
  locale: 'en',
  setLocale: () => {},
  copy: en,
})

export function LocaleProvider({ children }) {
  const [locale, setLocaleState] = useState(readLocale)
  const copy = useMemo(() => (locale === 'ko' ? mergeCopy(en, ko) : en), [locale])

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = copy.title
    const description = document.querySelector('meta[name="description"]')
    if (description) description.setAttribute('content', copy.description)
  }, [locale, copy])

  const setLocale = (next) => {
    if (next !== 'ko' && next !== 'en') return
    setLocaleState(next)
    window.localStorage.setItem(STORAGE_KEY, next)
    const url = new URL(window.location.href)
    url.searchParams.set('lang', next)
    window.history.replaceState(null, '', url)
  }

  const value = useMemo(() => ({ locale, setLocale, copy }), [locale, copy])
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export function useLocale() {
  return useContext(LocaleContext)
}

export function useCopy() {
  return useContext(LocaleContext).copy
}

export function LangSwitch() {
  const { locale, setLocale } = useLocale()
  return (
    <div className="lang-switch" role="group" aria-label={locale === 'ko' ? '언어' : 'Language'}>
      {['ko', 'en'].map((id) => (
        <button
          key={id}
          type="button"
          className={locale === id ? 'is-on' : ''}
          aria-pressed={locale === id}
          onClick={() => setLocale(id)}
        >
          {id.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
