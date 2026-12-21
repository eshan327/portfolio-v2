'use client'

import { useEffect, useId, useRef, useState } from 'react'

import { attachKnot } from './interaction'
import styles from './Knot.module.css'
import { knotNames } from './renderer'

export default function Knot() {
  const button = useRef<HTMLButtonElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const helpId = useId()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (button.current && canvas.current) {
      return attachKnot(button.current, canvas.current, setIndex)
    }
  }, [])

  return (
    <div className={styles.frame}>
      <button
        ref={button}
        hidden
        type="button"
        className={styles.knot}
        aria-label="Change knot"
        aria-describedby={helpId}
      >
        <canvas ref={canvas} aria-hidden="true" width="560" height="500" />
        <span id={helpId} className={styles.caption}>
          {knotNames[index]}
          <span className={styles.hint}>
            <span className={styles.mouse}>Drag to rotate or click to change</span>
            <span className={styles.touch}>Drag to rotate or tap to change</span>
            <span className={styles.keyboard}>Press Enter to change</span>
          </span>
        </span>
      </button>
    </div>
  )
}
