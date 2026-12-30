"use client"

import { useState, useRef } from "react"
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion"
import dynamic from "next/dynamic"
import { useLanguage } from "@/context/LanguageContext"
import { Reveal } from "@/components/reveal"
import { ChevronRight, Cpu } from "lucide-react"
import { SiSalesforce, SiSlack, SiMeta, SiLooker } from "react-icons/si"

// The case-study modal (Radix Dialog + terminal simulation) loads on first open.
const SolutionDialog = dynamic(() => import("@/components/solution-dialog"), { ssr: false })

const ICON_MAP = {
    "sf-shield": SiSalesforce,
    "webhook-leads": SiMeta,
    "slack-ticketing": SiSlack,
    "sf-looker": SiLooker,
}

// Splits "[TAG] message..." flow lines into pipeline nodes.
function toPipeline(flow = []) {
    return flow.map(line => {
        const match = line.match(/^\[([^\]]+)\]\s*(.*)$/)
        return match ? { tag: match[1], text: match[2].replace(/\.{3}$/, "") } : { tag: "", text: line }
    })
}

function PipelineGraph({ flow }) {
    const nodes = toPipeline(flow)
    return (
        <ol className="ed-pipeline" style={{ "--steps": nodes.length }} aria-hidden="true">
            <span className="ed-pipeline__rail"><span className="ed-pipeline__pulse" /></span>
            {nodes.map((node, i) => (
                <li key={node.tag + i} className="ed-pipeline__node" style={{ "--i": i }}>
                    <span className="ed-pipeline__dot" />
                    <span className="ed-pipeline__tag">{node.tag}</span>
                    <span className="ed-pipeline__text">{node.text}</span>
                </li>
            ))}
        </ol>
    )
}

function SolutionCard({ solution, index, total, progress, reduced, t, es, onOpen }) {
    const Icon = ICON_MAP[solution.id] || Cpu
    // Cards behind the current one shrink and dim slightly as the next slides over.
    const targetScale = 1 - (total - 1 - index) * 0.04
    const scale = useTransform(progress, [index / total, 1], [1, reduced ? 1 : targetScale])
    const dim = useTransform(progress, [index / total, 1], [1, reduced ? 1 : 1 - (total - 1 - index) * 0.12])
    const filter = useTransform(dim, value => `brightness(${value})`)

    return (
        <div className="ed-stack-slot" style={{ "--i": index }}>
            <motion.article className="ed-stack-card" style={{ scale, filter }}>
                <div className="ed-stack-card__copy">
                    <div className="ed-stack-card__head">
                        <span className="ed-stack-card__index">{String(index + 1).padStart(2, "0")}<span>/ {String(total).padStart(2, "0")}</span></span>
                        <span className="ed-solution-mark"><Icon size={22} aria-hidden="true" /></span>
                        <p className="ed-solution-category">{solution.subtitle}</p>
                    </div>
                    <h3>{solution.title}</h3>
                    <p className="ed-solution-description">{solution.description}</p>
                    <div className="ed-stack-card__compare">
                        <div>
                            <h4>{es ? "El reto" : "The challenge"}</h4>
                            <ul>{solution.challenge.map(item => <li key={item}>{item}</li>)}</ul>
                        </div>
                        <div>
                            <h4>{es ? "La solución" : "The solution"}</h4>
                            <ul>{solution.solution.map(item => <li key={item}>{item}</li>)}</ul>
                        </div>
                    </div>
                    <div className="ed-stack-card__foot">
                        <ul className="ed-tags">{solution.tech.slice(0, 4).map(tech => <li key={tech}>{tech}</li>)}</ul>
                        <button type="button" className="ed-case-button" onClick={event => onOpen(solution, event.currentTarget)}
                            aria-label={`${t("solutions.viewFlow")}: ${solution.title}`}>
                            {t("solutions.viewFlow")} <ChevronRight size={16} aria-hidden="true" />
                        </button>
                    </div>
                </div>
                <div className="ed-stack-card__visual">
                    <div className="ed-stack-card__window">
                        <span className="editorial-window-dots"><i /><i /><i /></span>
                        <span>pipeline://{solution.id}</span>
                        <span className="ed-stack-card__live"><i />live</span>
                    </div>
                    <PipelineGraph flow={solution.flow} />
                </div>
            </motion.article>
        </div>
    )
}

function SolutionStack({ solutions, t, es, onOpen }) {
    const ref = useRef(null)
    const reduced = useReducedMotion()
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })
    return (
        <div ref={ref} className="ed-stack">
            {solutions.map((solution, index) => (
                <SolutionCard
                    key={solution.id}
                    solution={solution}
                    index={index}
                    total={solutions.length}
                    progress={scrollYProgress}
                    reduced={reduced}
                    t={t}
                    es={es}
                    onOpen={onOpen}
                />
            ))}
        </div>
    )
}

export default function Solutions() {
    const { t, language } = useLanguage()
    const es = language === "es"
    const opener = useRef(null)
    const [selectedSolution, setSelectedSolution] = useState(null)
    const solutionsList = t("solutions.list") || []

    return (
        <section id="solutions" className="ed-section" aria-labelledby="solutions-title">
            <div className="container">
                <Reveal as="header" className="ed-intro ed-intro--split">
                    <h2 id="solutions-title" className="ed-heading">
                        {t("solutions.title")} {t("solutions.highlight")}
                    </h2>
                    <p>{t("solutions.description")}</p>
                </Reveal>
                <SolutionStack
                    solutions={solutionsList}
                    t={t}
                    es={es}
                    onOpen={(solution, button) => {
                        opener.current = button
                        setSelectedSolution(solution)
                    }}
                />
            </div>

            {selectedSolution && (
                <SolutionDialog
                    solution={selectedSolution}
                    es={es}
                    onClose={() => {
                        setSelectedSolution(null)
                        requestAnimationFrame(() => opener.current?.focus())
                    }}
                    returnFocusTo={opener}
                />
            )}
        </section>
    )
}
