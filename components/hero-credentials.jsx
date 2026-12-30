"use client"

import Image from "next/image"
import { useRef } from "react"
import { ArrowUpRight } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"

// Highest-weight credentials shown in the hero, in display order.
const FEATURED = [
  { id: "microsoft-fabric-data-engineer", label: "Fabric Data Engineer", issuer: "Microsoft" },
  { id: "aws-ai-practitioner", label: "AI Practitioner", issuer: "AWS" },
  { id: "aws-cloud-practitioner", label: "Cloud Practitioner", issuer: "AWS" },
]

function HoloChip({ cert, featured, index }) {
  const ref = useRef(null)

  // Pointer-driven 3D tilt + holographic sheen (inspired by "Holo Card").
  const handleMove = event => {
    const el = ref.current
    if (!el || event.pointerType === "touch") return
    const rect = el.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    el.style.setProperty("--mx", `${x * 100}%`)
    el.style.setProperty("--my", `${y * 100}%`)
    el.style.setProperty("--rx", `${(0.5 - y) * 14}deg`)
    el.style.setProperty("--ry", `${(x - 0.5) * 18}deg`)
  }
  const handleLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.setProperty("--rx", "0deg")
    el.style.setProperty("--ry", "0deg")
  }

  const Tag = cert.url ? "a" : "div"
  const linkProps = cert.url
    ? { href: cert.url, target: "_blank", rel: "noopener noreferrer", "aria-label": `${cert.title} — ${cert.verifyLabel}` }
    : { "aria-label": cert.title }

  return (
    <li className="holo-chip-wrap" style={{ "--d": `${760 + index * 90}ms` }}>
      <Tag ref={ref} className="holo-chip" onPointerMove={handleMove} onPointerLeave={handleLeave} {...linkProps}>
        <Image
          src={cert.badge}
          alt=""
          width={34}
          height={34}
          unoptimized={cert.badge.endsWith(".svg")}
          className="holo-chip__badge"
        />
        <span className="holo-chip__text">
          <span className="holo-chip__issuer">{featured.issuer}</span>
          <span className="holo-chip__label">{featured.label}</span>
        </span>
        {cert.url && <ArrowUpRight size={13} aria-hidden="true" className="holo-chip__arrow" />}
        <span className="holo-chip__foil" aria-hidden="true" />
      </Tag>
    </li>
  )
}

export default function HeroCredentials() {
  const { t } = useLanguage()
  const list = t("certifications.list")
  const byId = Object.fromEntries((Array.isArray(list) ? list : []).map(c => [c.id, c]))
  const items = FEATURED.filter(f => byId[f.id])

  if (!items.length) return null

  return (
    <ul className="hero-credentials" aria-label={t("certifications.title") + " " + t("certifications.highlight")}>
      {items.map((featured, index) => (
        <HoloChip key={featured.id} cert={byId[featured.id]} featured={featured} index={index} />
      ))}
    </ul>
  )
}
