"use client"

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { profile } from "@/lib/portfolio"
import { COMMAND_NAMES, OPENABLE, REPO_NAMES, runCommand } from "@/components/terminal-commands"

interface Entry {
  id: number
  cmd?: string
  output: ReactNode
}

const PROMPT = `${profile.shortName.toLowerCase()}@Portfolio ~ %`

// 3-row figlet-style glyphs, hard-coded for the letters in the owner's first name.
const FONT: Record<string, string[]> = {
  a: ["    ", " /\\ ", "/--\\"],
  b: ["|   ", "|_  ", "|_) "],
  h: ["|   ", "|_  ", "| | "],
  i: ["o ", "| ", "| "],
  s: ["   ", "(_ ", "__)"],
  e: ["   ", "/- ", "\\_ "],
  k: ["|  ", "|/ ", "|\\ "],
}

function banner(text: string) {
  const glyphs = [...text.toLowerCase()].map((c) => FONT[c]).filter(Boolean)
  return [0, 1, 2].map((row) => glyphs.map((g) => g[row]).join(" ").trimEnd()).join("\n")
}

function commonPrefix(words: string[]) {
  return words.reduce((p, w) => {
    let i = 0
    while (i < p.length && i < w.length && p[i].toLowerCase() === w[i].toLowerCase()) i++
    return p.slice(0, i)
  })
}

function completionsFor(input: string): { base: string; options: string[] } {
  const parts = input.split(" ")
  const last = parts[parts.length - 1].toLowerCase()
  const pool = parts.length === 1 ? COMMAND_NAMES : parts[0] === "open" && parts.length === 2 ? OPENABLE : parts[0] === "repo" && parts.length === 2 ? REPO_NAMES : []
  return { base: parts.slice(0, -1).join(" ") + (parts.length > 1 ? " " : ""), options: pool.filter((o) => o.toLowerCase().startsWith(last)) }
}

export default function Terminal() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [input, setInput] = useState("")
  const [cursor, setCursor] = useState(0)
  const [focused, setFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const nextId = useRef(0)
  const past = useRef<string[]>([])
  const recall = useRef(-1)

  const push = (cmd: string | undefined, output: ReactNode) => setEntries((e) => [...e, { id: nextId.current++, cmd, output }])

  useEffect(() => {
    // Built after mount so the login time never mismatches server-rendered markup.
    setEntries([
      {
        id: nextId.current++,
        output: (
          <>
            <pre className="leading-[1.1] text-white">{banner(profile.shortName)}</pre>
            <p className="mt-3">last login: {new Date().toLocaleTimeString()}</p>
            <p>type 'help' to see available commands</p>
          </>
        ),
      },
    ])
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
  }, [entries, input])

  const setLine = (value: string) => {
    setInput(value)
    setCursor(value.length)
  }

  const submit = () => {
    const line = input.trim()
    setLine("")
    recall.current = -1
    if (!line) return push("", null)
    past.current.push(line)
    const [name, ...args] = line.split(/\s+/)
    const cmd = name.toLowerCase()
    if (cmd === "clear") return setEntries([])
    const output = runCommand(cmd, args, past.current)
    push(line, output ?? <p className="text-red-400">zsh: command not found: {name}</p>)
  }

  const complete = () => {
    const { base, options } = completionsFor(input)
    if (options.length === 0) return
    if (options.length === 1) return setLine(`${base}${options[0]}${base ? "" : " "}`)
    push(input, <p className="text-white/70">{options.join("   ")}</p>)
    setLine(base + commonPrefix(options))
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") return submit()
    if (e.key === "Tab") {
      e.preventDefault()
      return complete()
    }
    if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault()
      return setEntries([])
    }
    if (e.ctrlKey && e.key.toLowerCase() === "c") {
      if (inputRef.current && inputRef.current.selectionStart !== inputRef.current.selectionEnd) return
      e.preventDefault()
      push(`${input}^C`, null)
      return setLine("")
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault()
      const list = past.current
      const next = recall.current + (e.key === "ArrowUp" ? 1 : -1)
      if (next < -1 || next >= list.length) return
      recall.current = next
      setLine(next === -1 ? "" : list[list.length - 1 - next])
    }
  }

  return (
    <div
      ref={scrollRef}
      className="h-full overflow-y-auto bg-[#1e1e1e] p-2.5 font-[Menlo,Monaco,'SF_Mono',Consolas,monospace] text-[13px] leading-[1.4] text-white/90"
      onClick={() => {
        if (!window.getSelection()?.toString()) inputRef.current?.focus()
      }}
    >
      {entries.map((e) => (
        <div key={e.id} className="mb-1">
          {e.cmd !== undefined && <p className="whitespace-pre-wrap break-all">{PROMPT} {e.cmd}</p>}
          {e.output}
        </div>
      ))}
      <div className="relative whitespace-pre-wrap break-all">
        <span>{PROMPT} </span>
        <span>{input.slice(0, cursor)}</span>
        <span className={focused ? "bg-white text-[#1e1e1e]" : "outline outline-1 -outline-offset-1 outline-white/70"}>
          {input[cursor] ?? " "}
        </span>
        <span>{input.slice(cursor + 1)}</span>
        <input
          ref={inputRef}
          aria-label="Terminal input"
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            setCursor(e.target.selectionStart ?? e.target.value.length)
            recall.current = -1
          }}
          onSelect={(e) => setCursor(e.currentTarget.selectionStart ?? 0)}
          onKeyDown={onKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="absolute inset-0 h-full w-full cursor-text opacity-0"
        />
      </div>
    </div>
  )
}
