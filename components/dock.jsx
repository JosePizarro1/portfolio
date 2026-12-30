"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useReducedMotion } from "framer-motion"
import { Home, Briefcase, User, Code2, Award, Mail, FolderGit2, FileText, Github, Linkedin } from "lucide-react"
import { useLanguage } from "@/context/LanguageContext"

const BASE = 46
const MAGNIFIED = 68
const RANGE = 130

// Section order matches the page; `tone` is the tile gradient.
const ITEMS = [
  { key: "home", href: "#home", icon: Home, tone: "from-[#ff9a3d] to-[#f2541b]" },
  { key: "solutions", href: "#solutions", icon: Briefcase, tone: "from-[#5ea8ff] to-[#2563eb]" },
  { key: "about", href: "#about", icon: User, tone: "from-[#5be37d] to-[#1fa64a]" },
  { key: "skills", href: "#skills", icon: Code2, tone: "from-[#3fd7c5] to-[#0f9488]" },
  { key: "certifications", href: "#certifications", icon: Award, tone: "from-[#a28bff] to-[#5b47e0]" },
  { key: "contact", href: "#contact", icon: Mail, tone: "from-[#ff7eb6] to-[#d63384]" },
  { key: "projects", href: "#projects", icon: FolderGit2, tone: "from-[#3b3f4a] to-[#15171c]" },
]
const EXTERNAL = [
  { key: "cv", label: "CV", href: "/cv", icon: FileText, tone: "from-[#f5f1ea] to-[#cfc6b6]", dark: true },
  { key: "github", label: "GitHub", href: "https://github.com/JosePizarro1/", icon: Github, tone: "from-[#2b2b2b] to-[#0a0a0a]", external: true },
  { key: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/jose-alfredo-pizarro-rabanal-56aaaa189/", icon: Linkedin, tone: "from-[#2f8fe0] to-[#0a66c2]", external: true },
]

function DockIcon({ item, label, mouseX, active, magnify }) {
  const ref = useRef(null)
  const distance = useTransform(mouseX, x => {
    const rect = ref.current?.getBoundingClientRect()
    return rect ? x - (rect.left + rect.width / 2) : Infinity
  })
  const target = useTransform(distance, [-RANGE, 0, RANGE], [BASE, MAGNIFIED, BASE], { clamp: true })
  const size = useSpring(target, { mass: 0.12, stiffness: 180, damping: 13 })
  const [hovered, setHovered] = useState(false)
  const Icon = item.icon

  const linkProps = item.external ? { target: "_blank", rel: "noopener noreferrer" } : {}
  const Component = item.href.startsWith("#") ? "a" : Link

  return (
    <motion.li
      ref={ref}
      style={magnify ? { width: size, height: size } : undefined}
      className="dock-item"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <AnimatePresence>
        {hovered && (
          <motion.span
            className="dock-tooltip"
            initial={{ opacity: 0, y: 6, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 4, x: "-50%" }}
            transition={{ duration: 0.15 }}
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
      <Component
        href={item.href}
        aria-label={label}
        aria-current={active ? "location" : undefined}
        className={`dock-tile bg-gradient-to-b ${item.tone}`}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        {...linkProps}
      >
        <Icon className={item.dark ? "text-[#1a1814]" : "text-white"} strokeWidth={2} aria-hidden="true" />
      </Component>
      <span className={`dock-dot${active ? " is-active" : ""}`} aria-hidden="true" />
    </motion.li>
  )
}

/**
 * macOS-style floating dock with liquid-glass surface. Shows once the visitor
 * scrolls past the hero; icons magnify with a spring under the pointer and the
 * current section gets an indicator dot.
 */
export default function Dock() {
  const { t } = useLanguage()
  const reduced = useReducedMotion()
  const mouseX = useMotionValue(Infinity)
  const [visible, setVisible] = useState(false)
  const [active, setActive] = useState("home")
  const [magnify, setMagnify] = useState(false)

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)")
    const update = () => setMagnify(query.matches && !reduced)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [reduced])

  useEffect(() => {
    // On phones/tablets the dock is the main navigation, so it is always shown.
    const compact = window.matchMedia("(max-width: 1099px)")
    const onScroll = () => setVisible(compact.matches || window.scrollY > window.innerHeight * 0.55)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    compact.addEventListener("change", onScroll)

    const sections = ITEMS.map(item => document.querySelector(item.href)).filter(Boolean)
    const io = new IntersectionObserver(
      entries => entries.forEach(entry => { if (entry.isIntersecting) setActive(entry.target.id) }),
      { rootMargin: "-45% 0px -50% 0px" },
    )
    sections.forEach(section => io.observe(section))
    return () => { window.removeEventListener("scroll", onScroll); compact.removeEventListener("change", onScroll); io.disconnect() }
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          className="dock"
          aria-label={t("nav.navigation")}
          initial={{ opacity: 0, y: 40, x: "-50%", scale: 0.96 }}
          animate={{ opacity: 1, y: 0, x: "-50%", scale: 1 }}
          exit={{ opacity: 0, y: 40, x: "-50%", scale: 0.96 }}
          transition={reduced ? { duration: 0.15 } : { type: "spring", stiffness: 260, damping: 26 }}
        >
          <ul
            className="dock-surface"
            onMouseMove={event => mouseX.set(event.clientX)}
            onMouseLeave={() => mouseX.set(Infinity)}
          >
            {ITEMS.map(item => (
              <DockIcon key={item.key} item={item} label={t(`nav.${item.key}`)} mouseX={mouseX} active={active === item.key} magnify={magnify} />
            ))}
            <li className="dock-separator" aria-hidden="true" />
            {EXTERNAL.map(item => (
              <DockIcon key={item.key} item={item} label={item.label} mouseX={mouseX} active={false} magnify={magnify} />
            ))}
          </ul>
        </motion.nav>
      )}
    </AnimatePresence>
  )
}
