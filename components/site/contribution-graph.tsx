import { profile } from "@/lib/portfolio"

interface Day { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }

const LEVELS = [
  "bg-neutral-200 dark:bg-neutral-800",
  "bg-neutral-300 dark:bg-neutral-600",
  "bg-neutral-400 dark:bg-neutral-500",
  "bg-neutral-600 dark:bg-neutral-400",
  "bg-neutral-800 dark:bg-neutral-200",
]

function parse(json: unknown): { total: number; days: Day[] } | null {
  const j = json as { total?: { lastYear?: unknown }; contributions?: unknown }
  if (typeof j?.total?.lastYear !== "number" || !Array.isArray(j.contributions)) return null
  const days = j.contributions.filter(
    (d): d is Day => typeof d?.date === "string" && typeof d?.count === "number" && [0, 1, 2, 3, 4].includes(d?.level),
  )
  return { total: j.total.lastYear, days }
}

async function loadContributions() {
  try {
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${profile.githubUser}?y=last`, {
      next: { revalidate: 60 * 60 * 24 },
    })
    return res.ok ? parse(await res.json()) : null
  } catch {
    return null
  }
}

/** Last year of public GitHub activity as a grayscale week-by-weekday grid. */
export default async function ContributionGraph() {
  const data = await loadContributions()
  if (!data || data.days.length === 0) return null

  // Pad the first week so each column runs Sunday to Saturday.
  const lead = new Date(`${data.days[0].date}T00:00:00Z`).getUTCDay()
  const cells: (Day | null)[] = [...Array<null>(lead).fill(null), ...data.days]
  const weeks: (Day | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))

  const monthLabels = weeks.map((week, i) => {
    const first = week.find((d) => d && d.date.endsWith("-01")) ?? (i === 0 ? week.find(Boolean) : null)
    return first ? new Date(`${first.date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }) : ""
  })

  return (
    <figure aria-label={`${data.total} GitHub contributions in the last year`}>
      <div className="overflow-x-auto pb-1">
        <div className="w-fit">
          <div className="mb-1 flex gap-[3px] text-[10px] text-neutral-500">
            {monthLabels.map((label, i) => (
              <span key={i} className="w-[9px] overflow-visible whitespace-nowrap">{label}</span>
            ))}
          </div>
          <div className="flex gap-[3px]">
            {weeks.map((week, i) => (
              <div key={i} className="flex flex-col gap-[3px]">
                {week.map((day, j) =>
                  day ? (
                    <span
                      key={day.date}
                      title={`${day.count} contribution${day.count === 1 ? "" : "s"} on ${day.date}`}
                      className={`h-[9px] w-[9px] rounded-[2px] ${LEVELS[day.level]}`}
                    />
                  ) : (
                    <span key={`pad-${j}`} className="h-[9px] w-[9px]" />
                  ),
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      <figcaption className="mt-3 flex items-center justify-between text-[12px] text-neutral-500">
        <span>
          <span className="font-medium text-neutral-900 dark:text-white">{data.total.toLocaleString("en-US")}</span> contributions in the last year
        </span>
        <span className="flex items-center gap-1">
          Less
          {LEVELS.map((c) => <span key={c} className={`h-[9px] w-[9px] rounded-[2px] ${c}`} />)}
          More
        </span>
      </figcaption>
    </figure>
  )
}
