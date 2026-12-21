'use client'

import { useState } from 'react'

import Arrow from '@/components/Arrow'
import { useHydrated } from '@/components/useHydrated'
import { PORTFOLIO_PROJECTS as projects } from '@/data/projects'

import styles from './ProjectExplorer.module.css'
import ProjectVisual from './ProjectVisual'

// Each inline drawing also supplies the paths for the large desktop preview.
const visuals = projects.map(({ visual }) => ({
  id: visual,
  thumbnail: <ProjectVisual type={visual} />,
  diagram: <ProjectVisual type={visual} preview />,
}))

type Project = (typeof projects)[number]

function ProjectRow({
  project,
  index,
  active,
  onSelect,
}: {
  project: Project
  index: number
  active: boolean
  onSelect: () => void
}) {
  const detailId = `detail-${project.visual}`
  const props = {
    className: styles.link,
    // Keyboard scrolling can move another row under a stationary pointer.
    onMouseMove: active ? undefined : onSelect,
    onFocus: onSelect,
    onClick: onSelect,
    'aria-describedby': detailId,
  }
  const title = (
    <>
      <span>
        <strong>{project.name}</strong>
        <small>{project.label}</small>
      </span>
      {project.href && <Arrow />}
    </>
  )

  return (
    <li data-active={active || undefined}>
      <div className={styles.thumbnail}>{visuals[index].thumbnail}</div>
      {project.href ? (
        <a {...props} href={project.href} target="_blank" rel="noreferrer">
          {title}
        </a>
      ) : (
        <>
          <button {...props} type="button" aria-label={`Preview ${project.name}`}>
            {title}
          </button>
          <div className={`${styles.link} ${styles.static}`}>{title}</div>
        </>
      )}
      <p className={styles.detail} id={detailId}>
        {project.detail} <span>{project.proof}</span>
      </p>
    </li>
  )
}

export default function ProjectExplorer() {
  const ready = useHydrated()
  const [active, setActive] = useState(0)
  const selected = projects[active]

  return (
    <div className={styles.layout} data-interactive={ready || undefined}>
      <ol className={styles.list}>
        {projects.map((project, index) => (
          <ProjectRow
            key={project.visual}
            project={project}
            index={index}
            active={active === index}
            onSelect={() => setActive(index)}
          />
        ))}
      </ol>

      <figure className={styles.preview} aria-hidden="true">
        <div className={styles.stage}>
          {visuals.map(({ id, diagram }, index) => (
            <div
              className={styles.visual}
              data-active={active === index || undefined}
              key={id}
              data-visual={id}
            >
              {diagram}
            </div>
          ))}
        </div>
        <figcaption>
          {selected.detail} <span>{selected.proof}</span>
        </figcaption>
      </figure>
    </div>
  )
}
