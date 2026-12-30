"use client"

import { motion, useReducedMotion } from "framer-motion"

// Shared easing for every entrance: fast start, long soft landing.
export const EASE_OUT = [0.22, 1, 0.36, 1]

// "some" (any pixel visible) instead of a ratio: sections that are taller than
// the viewport on mobile would otherwise never reach the threshold.
const VIEWPORT = { once: true, amount: "some", margin: "0px 0px -12% 0px" }

function getVariants(reduced, y) {
  return {
    hidden: reduced ? { opacity: 0 } : { opacity: 0, y, filter: "blur(4px)" },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: { duration: reduced ? 0.2 : 0.7, ease: EASE_OUT },
    },
  }
}

/**
 * Fades and lifts a single block into view the first time it is scrolled to.
 */
export function Reveal({ as = "div", children, delay = 0, y = 18, className, ...rest }) {
  const reduced = useReducedMotion()
  const Component = motion[as]
  const variants = getVariants(reduced, y)
  return (
    <Component
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
      variants={{ ...variants, visible: { ...variants.visible, transition: { ...variants.visible.transition, delay } } }}
      {...rest}
    >
      {children}
    </Component>
  )
}

/**
 * Container that reveals its <RevealItem> children one after another.
 */
export function RevealGroup({ as = "div", children, stagger = 0.08, delay = 0, className, ...rest }) {
  const reduced = useReducedMotion()
  const Component = motion[as]
  return (
    <Component
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: reduced ? 0 : stagger, delayChildren: delay } },
      }}
      {...rest}
    >
      {children}
    </Component>
  )
}

export function RevealItem({ as = "div", children, y = 16, className, ...rest }) {
  const reduced = useReducedMotion()
  const Component = motion[as]
  return (
    <Component className={className} variants={getVariants(reduced, y)} {...rest}>
      {children}
    </Component>
  )
}
