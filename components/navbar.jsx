"use client"

import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import JPLogo from "@/components/jp-logo"

// Below 1100px section navigation lives in the floating dock, so the header
// only keeps the brand, the language switch and (on tablets) the contact CTA.
export default function Navbar() {
  const { language, setLanguage, t } = useLanguage()
  const links = [
    { key: "projects", href: "#projects" }, { key: "solutions", href: "#solutions" },
    { key: "about", href: "#about" }, { key: "skills", href: "#skills" },
    { key: "certifications", href: "#certifications" },
  ]
  return (
    <header className="editorial-nav">
      <div className="editorial-nav__inner">
        <Link href="#home" className="editorial-wordmark" aria-label={`Jose Pizarro — ${t("nav.home")}`}><span className="editorial-wordmark__monogram" aria-hidden="true"><JPLogo size={30} title="" /></span><span>Jose Pizarro<span className="editorial-wordmark__role">Software developer</span></span></Link>
        <nav className="editorial-nav__desktop" aria-label={t("nav.navigation")}>{links.map(link => <Link key={link.key} href={link.href}>{t(`nav.${link.key}`)}</Link>)}</nav>
        <div className="editorial-nav__actions">
          <div className="editorial-language" aria-label={t("nav.language")}>
            {["es", "en"].map(lang => <button type="button" key={lang} lang={lang} aria-label={lang === "es" ? "Español" : "English"} aria-pressed={language === lang} onClick={() => setLanguage(lang)}>{lang.toUpperCase()}</button>)}
          </div>
          <Link href="/cv" className="editorial-cv">{t("nav.cv")}</Link>
          <Link href="#contact" className="editorial-button editorial-nav__contact">{t("hero.contactMe")}<ArrowUpRight size={15} aria-hidden="true" /></Link>
        </div>
      </div>
    </header>
  )
}
