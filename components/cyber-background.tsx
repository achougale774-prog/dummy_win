"use client"

import { useEffect, useRef } from "react"

export function CyberBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let animationFrameId: number
    const particles: Ember[] = []
    const mouse = { x: null as number | null, y: null as number | null, radius: 120 }

    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
    }

    const handleMouseLeave = () => {
      mouse.x = null
      mouse.y = null
    }

    window.addEventListener("resize", handleResize)
    window.addEventListener("mousemove", handleMouseMove)
    window.addEventListener("mouseleave", handleMouseLeave)
    handleResize()

    class Ember {
      x!: number
      y!: number
      vx!: number
      vy!: number
      radius!: number
      alpha!: number
      decay!: number
      hue!: number
      swaySpeed!: number
      swayOffset!: number

      constructor() {
        this.reset()
        this.y = Math.random() * canvas.height
      }

      reset() {
        this.x = Math.random() * canvas.width
        this.y = canvas.height + Math.random() * 20
        this.vx = (Math.random() - 0.5) * 0.4
        this.vy = -(Math.random() * 0.9 + 0.3) // Rise upwards
        this.radius = Math.random() * 2.5 + 0.6
        this.alpha = Math.random() * 0.5 + 0.5
        this.decay = Math.random() * 0.0025 + 0.0012
        this.hue = Math.random() * 32 + 8 // Warm reds, hot oranges, fire gold
        this.swaySpeed = Math.random() * 0.015 + 0.004
        this.swayOffset = Math.random() * Math.PI * 2
      }

      update() {
        this.y += this.vy
        this.swayOffset += this.swaySpeed
        this.x += this.vx + Math.sin(this.swayOffset) * 0.3
        this.alpha -= this.decay

        if (this.alpha <= 0 || this.y < -10 || this.x < -10 || this.x > canvas.width + 10) {
          this.reset()
        }

        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x
          const dy = mouse.y - this.y
          const dist = Math.hypot(dx, dy)
          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius
            this.x -= (dx / dist) * force * 0.8
            this.y -= (dy / dist) * force * 0.8
          }
        }
      }

      draw() {
        if (!ctx) return
        ctx.save()
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
        ctx.shadowBlur = this.radius * 3
        ctx.shadowColor = `hsla(${this.hue}, 95%, 45%, ${this.alpha})`
        ctx.fillStyle = `hsla(${this.hue}, 100%, 48%, ${this.alpha})`
        ctx.fill()
        ctx.restore()
      }
    }

    // Spawn particle density
    for (let i = 0; i < 70; i++) {
      particles.push(new Ember())
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const bgGrad = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height * 1.1,
        0,
        canvas.width / 2,
        canvas.height * 0.4,
        canvas.height * 1.1
      )
      bgGrad.addColorStop(0, "hsl(24, 55%, 90%)")
      bgGrad.addColorStop(0.4, "hsl(30, 40%, 94%)")
      bgGrad.addColorStop(1, "hsl(38, 20%, 98%)")
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      particles.forEach((p) => {
        p.update()
        p.draw()
      })

      animationFrameId = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener("resize", handleResize)
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("mouseleave", handleMouseLeave)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      id="cyber-canvas"
      className="fixed inset-0 w-full h-full pointer-events-auto -z-10 bg-transparent"
      style={{ background: "transparent" }}
    />
  )
}
