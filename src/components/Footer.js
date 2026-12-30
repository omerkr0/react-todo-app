import React from 'react'
import { useLanguage } from '../i18n/LanguageContext'
function Footer() {
  const { t } = useLanguage()
  return <footer className="app-footer"><span>{t('appFooter')}</span><span>{t('builtBy')}</span></footer>
}
export default Footer
