"use client"

import Image from "next/image"
import { Clock3, ExternalLink } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { Reveal, RevealGroup, RevealItem } from "@/components/reveal"

export default function Certifications() {
  const { t } = useLanguage()
  const list = t("certifications.list")
  const certifications = Array.isArray(list) ? list : []

  return (
    <section id="certifications" className="credentials-section" aria-labelledby="credentials-title">
      <div className="credentials-container">
        <Reveal as="header" className="credentials-header">
          <h2 id="credentials-title">{t("certifications.title")} {t("certifications.highlight")}</h2>
        </Reveal>
        <RevealGroup as="ul" className="credentials-grid">
          {certifications.map(item => {
            const badge = (
              <Image
                src={item.badge}
                alt={item.title}
                width={144}
                height={144}
                unoptimized={item.badge.endsWith(".svg")}
                className="credential-badge"
              />
            )
            return (
              <RevealItem as="li" key={item.id} className="credential-tile">
                {item.url ? (
                  <a href={item.url} target="_blank" rel="noopener noreferrer" className="credential-link" title={item.title}>
                    {badge}
                    <span className="credential-verify">
                      {item.verifyLabel}
                      <ExternalLink size={12} aria-hidden="true" />
                    </span>
                  </a>
                ) : badge}
                {item.status === "in-progress" && (
                  <span className="credential-progress"><Clock3 size={13} aria-hidden="true" />{item.statusLabel}</span>
                )}
              </RevealItem>
            )
          })}
        </RevealGroup>
      </div>
    </section>
  )
}
