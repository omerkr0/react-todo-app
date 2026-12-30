import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { translator } from './messages'

export const LANGUAGE_KEY = 'taskflow.locale.v1'
const locales = { en: 'en-US', tr: 'tr-TR' }
const LanguageContext = createContext()

function readLanguage() {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_KEY)
    return saved === 'tr' ? 'tr' : 'en'
  } catch {
    return 'en'
  }
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(readLanguage)
  const locale = locales[language]
  const t = useMemo(() => translator(language), [language])
  useEffect(() => {
    try { window.localStorage.setItem(LANGUAGE_KEY, language) } catch { /* session-only language is safe */ }
    document.documentElement.lang = language
    document.title = t('pageTitle')
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('pageDescription'))
  }, [language, t])
  const number = value => new Intl.NumberFormat(locale).format(value)
  const percent = value => new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }).format(value / 100)
  return <LanguageContext.Provider value={{ language, locale, setLanguage, t, number, percent }}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('useLanguage must be called inside LanguageProvider')
  return context
}

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage()
  return <div className="language-switcher" role="group" aria-label={t('language')}>
    <button type="button" lang="en" aria-pressed={language === 'en'} aria-label="English" onClick={() => setLanguage('en')}>EN</button>
    <button type="button" lang="tr" aria-pressed={language === 'tr'} aria-label="Türkçe" onClick={() => setLanguage('tr')}>TR</button>
  </div>
}
