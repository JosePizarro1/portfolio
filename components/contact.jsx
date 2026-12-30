"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowUpRight, Check, Copy, Github, Linkedin, Loader2, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"
import { Reveal, RevealGroup, RevealItem } from "@/components/reveal"

const EMAIL = "josepizarroarca@gmail.com"
const PHONE_DISPLAY = "+51 945 770 325"
const PHONE_E164 = "51945770325"

function LocalTime({ label }) {
  const [time, setTime] = useState("")
  useEffect(() => {
    const format = () => new Intl.DateTimeFormat("es-PE", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "America/Lima" }).format(new Date())
    setTime(format())
    const id = setInterval(() => setTime(format()), 30_000)
    return () => clearInterval(id)
  }, [])
  if (!time) return null
  return <span className="ed-contact-time">{time} · {label}</span>
}

function Field({ id, label, as = "input", ...props }) {
  const Control = as
  return (
    <div className="ed-field">
      <Control id={id} name={id} placeholder=" " required {...props} />
      <label htmlFor={id}>{label}</label>
    </div>
  )
}

export default function Contact() {
  const [isSending, setIsSending] = useState(false)
  const [status, setStatus] = useState(null)
  const [copied, setCopied] = useState(false)
  const { t } = useLanguage()

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${EMAIL}`
    }
  }

  const handleSubmit = async e => {
    e.preventDefault()
    const form = e.currentTarget
    if (!form.checkValidity()) {
      setStatus({ ok: false, message: t("contact.invalid") })
      form.querySelector(":invalid")?.focus()
      return
    }
    setIsSending(true)
    setStatus(null)
    const data = new FormData(form)
    try {
      // Loaded on submit so the SDK stays out of the initial bundle.
      const { default: emailjs } = await import("@emailjs/browser")
      await emailjs.send(
        "service_e2o17jm",
        "template_fkbeswe",
        {
          from_name: data.get("name"),
          from_email: data.get("email"),
          subject: data.get("subject"),
          message: data.get("message"),
          to_email: EMAIL,
        },
        "hHHqAdrQm6-99WDyd"
      )
      setStatus({ ok: true, message: t("contact.success") })
      form.reset()
    } catch {
      setStatus({ ok: false, message: t("contact.error") })
    } finally {
      setIsSending(false)
    }
  }

  return (
    <section id="contact" className="ed-section" aria-labelledby="contact-title">
      <div className="container">
        <Reveal as="header" className="ed-intro ed-intro--split">
          <div>
            <span className="ed-contact-status"><i aria-hidden="true" />{t("contact.available")}</span>
            <h2 id="contact-title" className="ed-heading">{t("contact.title")} {t("contact.highlight")}</h2>
          </div>
          <p>{t("contact.description")}</p>
        </Reveal>

        <RevealGroup stagger={0.1} className="ed-contact-grid">
          <div className="ed-contact-cards">
            <RevealItem className="ed-contact-card ed-contact-card--email">
              <span className="ed-contact-icon"><Mail size={18} aria-hidden="true" /></span>
              <div className="ed-contact-body">
                <p className="ed-contact-label">{t("contact.email")}</p>
                <a className="ed-contact-value" href={`mailto:${EMAIL}`}>{EMAIL}</a>
                <p className="ed-contact-hint">{t("contact.responseTime")}</p>
              </div>
              <div className="ed-contact-actions">
                <button type="button" className="ed-chip-button" onClick={copyEmail} aria-live="polite">
                  {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  {copied ? t("contact.copied") : t("contact.copy")}
                </button>
                <a className="ed-chip-button" href={`mailto:${EMAIL}`}>{t("contact.write")}<ArrowUpRight size={14} aria-hidden="true" /></a>
              </div>
            </RevealItem>

            <RevealItem className="ed-contact-card">
              <span className="ed-contact-icon"><Phone size={18} aria-hidden="true" /></span>
              <div className="ed-contact-body">
                <p className="ed-contact-label">{t("contact.phone")}</p>
                <a className="ed-contact-value" href={`tel:+${PHONE_E164}`}>{PHONE_DISPLAY}</a>
              </div>
              <div className="ed-contact-actions">
                <a className="ed-chip-button ed-chip-button--wa" href={`https://wa.me/${PHONE_E164}`} target="_blank" rel="noopener noreferrer">
                  <MessageCircle size={14} aria-hidden="true" />{t("contact.whatsapp")}
                </a>
              </div>
            </RevealItem>

            <RevealItem className="ed-contact-card">
              <span className="ed-contact-icon"><MapPin size={18} aria-hidden="true" /></span>
              <div className="ed-contact-body">
                <p className="ed-contact-label">{t("contact.locationLabel")}</p>
                <p className="ed-contact-value">{t("contact.locationValue")}</p>
                <LocalTime label={t("contact.localTime")} />
              </div>
            </RevealItem>

            <RevealItem className="ed-contact-social">
              <a href="https://github.com/JosePizarro1/" target="_blank" rel="noopener noreferrer"><Github size={16} aria-hidden="true" />GitHub<ArrowUpRight size={14} aria-hidden="true" /></a>
              <a href="https://www.linkedin.com/in/jose-alfredo-pizarro-rabanal-56aaaa189/" target="_blank" rel="noopener noreferrer"><Linkedin size={16} aria-hidden="true" />LinkedIn<ArrowUpRight size={14} aria-hidden="true" /></a>
            </RevealItem>
          </div>

          <RevealItem className="ed-contact-form-card">
            <h3>{t("contact.formTitle")}</h3>
            <form onSubmit={handleSubmit} noValidate>
              <div className="ed-field-row">
                <Field id="name" label={t("contact.formName")} type="text" autoComplete="name" maxLength={80} />
                <Field id="email" label={t("contact.formEmail")} type="email" autoComplete="email" maxLength={120} />
              </div>
              <Field id="subject" label={t("contact.formSubject")} type="text" maxLength={120} />
              <Field id="message" label={t("contact.formMessage")} as="textarea" rows={5} maxLength={2000} />
              <button type="submit" className="editorial-button ed-contact-submit" disabled={isSending}>
                {isSending ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}
                {isSending ? t("contact.sending") : t("contact.send")}
              </button>
              <AnimatePresence>
                {status && (
                  <motion.p
                    key={status.message}
                    role="status"
                    className={`ed-contact-feedback ${status.ok ? "is-ok" : "is-error"}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    {status.ok && <Check size={15} aria-hidden="true" />}
                    {status.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </form>
          </RevealItem>
        </RevealGroup>
      </div>
    </section>
  )
}
