import React, { useRef, useEffect } from 'react'
import Sketch from 'react-p5'
import type p5Type from 'p5'

type Particle = { x: number; y: number; vx: number; vy: number }

type Props = {
  sentiment: number
  mood : string 
  keywords: string[]       
  hasAnalysis: boolean
}

const PARTICLE_COUNT = 1400

export default function AuraCanvas({ sentiment, keywords, hasAnalysis, mood }: Props) {
  
  // Store the latest sentiment (used inside p5 draw loop)
  const target = useRef({ s: sentiment })

  // Reference to p5 so we can call redraw()
  const p5Ref = useRef<p5Type | null>(null)

  // Particle array (created only once)
  const particlesRef = useRef<Particle[]>([])
  const particles = particlesRef.current

  /**
   * When sentiment/keywords/hasAnalysis/mood changes → ask p5 to draw one frame.
   */
  useEffect(() => {
    target.current.s = sentiment

    if (p5Ref.current) {
      p5Ref.current.redraw()
    }
  }, [sentiment, keywords, hasAnalysis, mood])

  /**
   * p5 setup: runs once when component mounts.
   * Creates canvas + seeds all particles.
   */
  const setup = (p: p5Type, canvasParentRef: Element) => {
    p5Ref.current = p

    p.createCanvas(p.windowWidth, p.windowHeight).parent(canvasParentRef)
    p.pixelDensity(1)
    p.colorMode(p.HSB, 360, 100, 100, 100)

    // Initialize the particle field
    particles.length = 0
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: p.random(p.width),
        y: p.random(p.height),
        vx: 0,
        vy: 0,
      })
    }

    // Disable animation loop — we manually trigger redraw()
    p.noLoop()
  }

  /**
   * p5 draw: called only when React triggers p5.redraw().
   */
  const draw = (p: p5Type) => {
    p.colorMode(p.HSB, 360, 100, 100, 100)

    // Before we get any sentiment → show neutral background
    if (!hasAnalysis) {
      p.noStroke()
      p.fill(220, 30, 15, 100)
      p.rect(0, 0, p.width, p.height)
      return
    }

    const s = target.current.s // sentiment

    /**
     * Map sentiment → color family
     */
    let hue
    if (s <= 0.33) hue = 0
    else if (s <= 0.66) hue = 190
    else hue = 120

    // Soft tinted background
    p.noStroke()
    p.fill(hue, 40, 10, 100)
    p.rect(0, 0, p.width, p.height)

    // Flow field settings: speed & turbulence
    const speed   = p.map(s, 0, 1, 0.3, 2.2)
    const zSpeed  = p.map(s, 0, 1, 0.002, 0.011)
    const step    = p.map(s, 0, 1, 0.002, 0.008)
    const t       = p.millis() * zSpeed

    const baseSat = p.map(s, 0, 1, 60, 95)
    const baseBri = p.map(s, 0, 1, 40, 85)

    p.strokeWeight(1.2)

    /**
     * Update & draw each particle.
     * Particles follow a Perlin noise flow field.
     */
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i]

      const n = p.noise(pt.x * step, pt.y * step, t)
      const angle = n * p.TWO_PI * 2

      pt.vx = Math.cos(angle)
      pt.vy = Math.sin(angle)

      pt.x += pt.vx * speed
      pt.y += pt.vy * speed

      // Wrap around screen edges
      if (pt.x < 0) pt.x += p.width
      else if (pt.x > p.width) pt.x -= p.width

      if (pt.y < 0) pt.y += p.height
      else if (pt.y > p.height) pt.y -= p.height

      // Draw particle
      p.stroke(hue, baseSat, baseBri, 50)
      p.point(pt.x, pt.y)
    }
  }

  /**
   * Resize canvas if window changes.
   */
  const windowResized = (p: p5Type) => {
    p.resizeCanvas(p.windowWidth, p.windowHeight)
    p.redraw()
  }

  return <Sketch setup={setup} draw={draw} windowResized={windowResized} />
}
