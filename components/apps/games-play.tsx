"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Flag, RotateCcw } from "lucide-react"

const readNumber = (key: string) => {
  try {
    const n = Number(localStorage.getItem(key))
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0
  } catch {
    return 0
  }
}

const ring = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a64d8]"

/* ---------------------------------- Serpent --------------------------------- */

const GRID = 20
const CELL = 20
const BEST_KEY = "os:games:serpent:best"
type Pt = { x: number; y: number }
type Dir = Pt

const DIRS: Record<string, Dir> = {
  ArrowUp: { x: 0, y: -1 }, w: { x: 0, y: -1 }, W: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 }, s: { x: 0, y: 1 }, S: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 }, a: { x: -1, y: 0 }, A: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }, d: { x: 1, y: 0 }, D: { x: 1, y: 0 },
}

function placeFood(snake: Pt[]): Pt {
  const free: Pt[] = []
  for (let y = 0; y < GRID; y++)
    for (let x = 0; x < GRID; x++) if (!snake.some((p) => p.x === x && p.y === y)) free.push({ x, y })
  return free[Math.floor(Math.random() * free.length)] ?? { x: 0, y: 0 }
}

function freshState() {
  const snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }]
  return { snake, dir: { x: 1, y: 0 } as Dir, queue: [] as Dir[], food: placeFood(snake), score: 0 }
}

type Phase = "ready" | "running" | "paused" | "over"

export function SerpentGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const state = useRef(freshState())
  const phaseRef = useRef<Phase>("ready")
  const [phase, setPhaseState] = useState<Phase>("ready")
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)

  const setPhase = useCallback((p: Phase) => {
    phaseRef.current = p
    setPhaseState(p)
  }, [])

  useEffect(() => setBest(readNumber(BEST_KEY)), [])

  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext("2d")
    if (!ctx) return
    const { snake, food } = state.current
    ctx.fillStyle = "#14171c"
    ctx.fillRect(0, 0, GRID * CELL, GRID * CELL)
    ctx.fillStyle = "#1a1e25"
    for (let y = 0; y < GRID; y++)
      for (let x = 0; x < GRID; x++) if ((x + y) % 2 === 0) ctx.fillRect(x * CELL, y * CELL, CELL, CELL)
    ctx.fillStyle = "#ff6a3d"
    ctx.beginPath()
    ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL / 2 - 3, 0, Math.PI * 2)
    ctx.fill()
    snake.forEach((p, i) => {
      ctx.fillStyle = i === 0 ? "#7be495" : `hsl(${150 - Math.min(i, 40) * 1.5} 55% ${46 - Math.min(i, 30) * 0.4}%)`
      ctx.beginPath()
      ctx.roundRect(p.x * CELL + 1, p.y * CELL + 1, CELL - 2, CELL - 2, i === 0 ? 7 : 5)
      ctx.fill()
    })
  }, [])

  const step = useCallback(() => {
    const s = state.current
    const next = s.queue.shift()
    if (next) s.dir = next
    const head = { x: s.snake[0].x + s.dir.x, y: s.snake[0].y + s.dir.y }
    const ate = head.x === s.food.x && head.y === s.food.y
    const body = ate ? s.snake : s.snake.slice(0, -1)
    const hit = head.x < 0 || head.y < 0 || head.x >= GRID || head.y >= GRID || body.some((p) => p.x === head.x && p.y === head.y)
    if (hit) {
      setPhase("over")
      setBest((b) => {
        if (s.score <= b) return b
        try { localStorage.setItem(BEST_KEY, String(s.score)) } catch {}
        return s.score
      })
      return
    }
    s.snake.unshift(head)
    if (ate) {
      s.score += 1
      s.food = placeFood(s.snake)
      setScore(s.score)
    } else s.snake.pop()
  }, [setPhase])

  useEffect(() => {
    draw()
    if (phase !== "running") return
    // Speed ramps: 140ms down to a 65ms floor as the score grows.
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      step()
      draw()
      if (phaseRef.current === "running") timer = setTimeout(tick, Math.max(65, 140 - state.current.score * 4))
    }
    timer = setTimeout(tick, 140)
    return () => clearTimeout(timer)
  }, [phase, step, draw])

  const restart = useCallback(() => {
    state.current = freshState()
    setScore(0)
    setPhase("running")
    wrapRef.current?.focus()
  }, [setPhase])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === " ") {
      e.preventDefault()
      if (phase === "running") setPhase("paused")
      else if (phase === "paused" || phase === "ready") setPhase("running")
      else restart()
      return
    }
    const d = DIRS[e.key]
    if (!d) return
    e.preventDefault()
    const s = state.current
    const last = s.queue[s.queue.length - 1] ?? s.dir
    if (d.x === -last.x && d.y === -last.y) return
    if (d.x === last.x && d.y === last.y) return
    if (s.queue.length < 3) s.queue.push(d)
    if (phase === "ready") setPhase("running")
  }

  const overlay =
    phase === "ready" ? "Press an arrow key or WASD to start"
    : phase === "paused" ? "Paused. Space to resume"
    : phase === "over" ? `Game over. Score ${score}`
    : ""

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 overflow-auto p-4">
      <div className="flex w-[400px] max-w-full items-center justify-between text-[13px] text-white/80">
        <span>Score <b className="tabular-nums text-white">{score}</b></span>
        <span>Best <b className="tabular-nums text-white">{best}</b></span>
        <button onClick={restart} aria-label="Restart game" className={`flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 hover:bg-white/15 ${ring}`}>
          <RotateCcw size={13} aria-hidden /> Restart
        </button>
      </div>
      <div
        ref={wrapRef}
        tabIndex={0}
        role="application"
        aria-label="Serpent game. Arrow keys or WASD to steer, Space to pause."
        onKeyDown={onKeyDown}
        onBlur={() => phaseRef.current === "running" && setPhase("paused")}
        className={`relative max-w-full overflow-hidden rounded-lg border border-white/10 ${ring}`}
      >
        <canvas ref={canvasRef} width={GRID * CELL} height={GRID * CELL} className="block max-w-full" />
        {overlay && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/55 px-6 text-center text-[14px] font-medium text-white">{overlay}</div>
        )}
      </div>
      <p className="text-[12px] text-white/45">Walls end the run. Arrow keys or WASD to steer, Space to pause.</p>
    </div>
  )
}

/* ----------------------------------- Mines ---------------------------------- */

const N = 9
const MINES = 10
type Cell = { mine: boolean; open: boolean; flag: boolean; near: number }
type Status = "idle" | "playing" | "won" | "lost"

const emptyBoard = (): Cell[] => Array.from({ length: N * N }, () => ({ mine: false, open: false, flag: false, near: 0 }))
const neighbors = (i: number) => {
  const x = i % N, y = Math.floor(i / N), out: number[] = []
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy
      if ((dx || dy) && nx >= 0 && ny >= 0 && nx < N && ny < N) out.push(ny * N + nx)
    }
  return out
}

function seedMines(cells: Cell[], safe: number) {
  // Keep the first click and its neighbours mine-free so it always opens up.
  const banned = new Set([safe, ...neighbors(safe)])
  const pool = cells.map((_, i) => i).filter((i) => !banned.has(i))
  for (let m = 0; m < MINES; m++) cells[pool.splice(Math.floor(Math.random() * pool.length), 1)[0]].mine = true
  cells.forEach((c, i) => (c.near = neighbors(i).filter((n) => cells[n].mine).length))
}

const NUM_COLORS = ["", "#5aa9ff", "#5bd17a", "#ff6b6b", "#b48cff", "#ff9f43", "#3dd6d0", "#e5e5e5", "#9aa0a6"]

export function MinesGame() {
  const [cells, setCells] = useState<Cell[]>(emptyBoard)
  const [status, setStatus] = useState<Status>("idle")
  const [seconds, setSeconds] = useState(0)
  const [focus, setFocus] = useState(40)
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const press = useRef<{ timer?: ReturnType<typeof setTimeout>; fired: boolean }>({ fired: false })

  useEffect(() => {
    if (status !== "playing") return
    const id = setInterval(() => setSeconds((s) => Math.min(s + 1, 999)), 1000)
    return () => clearInterval(id)
  }, [status])

  const reset = () => {
    setCells(emptyBoard())
    setStatus("idle")
    setSeconds(0)
  }

  const reveal = (i: number) => {
    if (status === "won" || status === "lost") return
    const next = cells.map((c) => ({ ...c }))
    if (next[i].open || next[i].flag) return
    if (status === "idle") {
      seedMines(next, i)
      setStatus("playing")
    }
    if (next[i].mine) {
      next.forEach((c) => c.mine && !c.flag && (c.open = true))
      next[i].open = true
      setCells(next)
      setStatus("lost")
      return
    }
    const stack = [i]
    while (stack.length) {
      const c = stack.pop() as number
      if (next[c].open || next[c].flag) continue
      next[c].open = true
      if (next[c].near === 0) stack.push(...neighbors(c))
    }
    setCells(next)
    if (next.every((c) => c.mine || c.open)) {
      next.forEach((c) => c.mine && (c.flag = true))
      setStatus("won")
    }
  }

  const toggleFlag = (i: number) => {
    if (status === "won" || status === "lost" || status === "idle" || cells[i].open) return
    setCells(cells.map((c, k) => (k === i ? { ...c, flag: !c.flag } : c)))
  }

  const moveFocus = (i: number) => {
    setFocus(i)
    refs.current[i]?.focus()
  }

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const x = i % N, y = Math.floor(i / N)
    const target =
      e.key === "ArrowLeft" ? (x > 0 ? i - 1 : i)
      : e.key === "ArrowRight" ? (x < N - 1 ? i + 1 : i)
      : e.key === "ArrowUp" ? (y > 0 ? i - N : i)
      : e.key === "ArrowDown" ? (y < N - 1 ? i + N : i)
      : -1
    if (target >= 0) {
      e.preventDefault()
      moveFocus(target)
    } else if (e.key === "f" || e.key === "F") {
      e.preventDefault()
      toggleFlag(i)
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      reveal(i)
    }
  }

  const flags = cells.filter((c) => c.flag).length
  const face = status === "won" ? "Cleared" : status === "lost" ? "Boom" : "Mines"

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 overflow-auto p-4">
      <div className="flex w-[324px] items-center justify-between text-[13px] text-white/80">
        <span className="flex items-center gap-1.5"><Flag size={13} aria-hidden /> <b className="tabular-nums text-white" aria-label="Mines left">{MINES - flags}</b></span>
        <span className="font-medium text-white" role="status">{face}</span>
        <span>Time <b className="tabular-nums text-white">{seconds}</b></span>
      </div>
      <div role="grid" aria-label="Mines board" className="grid grid-cols-9 gap-[2px] rounded-lg border border-white/10 bg-[#14171c] p-1.5">
        {cells.map((c, i) => {
          const shown = c.open || (status === "lost" && c.mine)
          return (
            <button
              key={i}
              ref={(el) => { refs.current[i] = el }}
              role="gridcell"
              tabIndex={i === focus ? 0 : -1}
              aria-label={`Row ${Math.floor(i / N) + 1} column ${(i % N) + 1}, ${c.flag ? "flagged" : shown ? (c.mine ? "mine" : `${c.near} nearby`) : "hidden"}`}
              onFocus={() => setFocus(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
              onContextMenu={(e) => { e.preventDefault(); toggleFlag(i) }}
              onPointerDown={(e) => {
                if (e.pointerType === "mouse") return
                press.current.fired = false
                press.current.timer = setTimeout(() => { press.current.fired = true; toggleFlag(i) }, 450)
              }}
              onPointerUp={() => clearTimeout(press.current.timer)}
              onPointerLeave={() => clearTimeout(press.current.timer)}
              onClick={() => (press.current.fired ? (press.current.fired = false) : reveal(i))}
              className={`flex h-9 w-9 items-center justify-center rounded-[5px] text-[15px] font-semibold ${ring} ${
                shown ? (c.mine ? "bg-[#7a2630]" : "bg-[#1f242c]") : "bg-[#3a4150] hover:bg-[#465062]"
              }`}
              style={shown && !c.mine && c.near ? { color: NUM_COLORS[c.near] } : undefined}
            >
              {c.flag ? <Flag size={15} className="text-[#ff9f43]" aria-hidden /> : shown ? (c.mine ? <span className="h-3 w-3 rounded-full bg-white" /> : c.near || "") : ""}
            </button>
          )
        })}
      </div>
      <div className="flex items-center gap-3">
        <button onClick={reset} className={`flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-[13px] text-white/90 hover:bg-white/15 ${ring}`}>
          <RotateCcw size={13} aria-hidden /> New game
        </button>
      </div>
      <p className="text-[12px] text-white/45">Click or Enter to reveal. Right click, long press or F to flag.</p>
    </div>
  )
}
