/** One SVG that moves between the three states of a system. The drawings are data, in `content/systems.ts`. */
import { motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion'
import { useId } from 'react'

import type { Box, System, SystemEdge, SystemNode } from '../../content/systems'
import { clamp, smooth } from '../../lib/hero/math'

/** Splits a position from 0 to 2 into the state being left and how far along the change is. */
function between(t: number): [number, number] {
  const from = Math.min(1, Math.max(0, Math.floor(t)))
  return [from, clamp(t - from)]
}

/** A hidden node waits where it will next appear, or where it last was. */
function restingBox(node: SystemNode, step: number): Box {
  for (let i = step; i < 3; i++) if (node.at[i]) return node.at[i]!
  for (let i = step; i >= 0; i--) if (node.at[i]) return node.at[i]!
  return [0, 0, 0, 0]
}

function edgePath(a: Box, b: Box, over?: boolean): { d: string; mid: [number, number]; upright?: boolean } {
  const [ax, ay, aw, ah] = a
  const [bx, by, bw, bh] = b
  if (over) {
    const x1 = ax + aw / 2
    const x2 = bx + bw / 2
    const top = Math.min(ay, by) - 62
    return {
      d: `M${x1} ${ay} V${top + 16} Q${x1} ${top} ${x1 - 16} ${top} H${x2 + 16} Q${x2} ${top} ${x2} ${top + 16} V${by - 4}`,
      mid: [(x1 + x2) / 2, top],
    }
  }
  const right = bx >= ax + aw
  const left = bx + bw <= ax
  if (right || left) {
    const x1 = right ? ax + aw : ax
    const x2 = right ? bx - 4 : bx + bw + 4
    const y1 = ay + ah / 2
    const y2 = by + bh / 2
    const m = (x1 + x2) / 2
    return { d: `M${x1} ${y1} C${m} ${y1} ${m} ${y2} ${x2} ${y2}`, mid: [m, (y1 + y2) / 2] }
  }
  const down = by >= ay + ah
  const y1 = down ? ay + ah : ay
  const y2 = down ? by - 4 : by + bh + 4
  // Leave from the shared span when there is one, so stacked boxes get a straight line.
  const lo = Math.max(ax, bx)
  const hi = Math.min(ax + aw, bx + bw)
  const x = (lo + hi) / 2
  return { d: `M${x} ${y1} V${y2}`, mid: [x, (y1 + y2) / 2], upright: true }
}

function Edge({ edge, a, b, id, t, moving }: { edge: SystemEdge; a: Box; b: Box; id: string; t: MotionValue<number>; moving: boolean }) {
  // Lines go before the boxes move and come back once they have landed.
  const opacity = useTransform(t, (v) => clamp((0.3 - Math.abs(v - edge.step)) / 0.18))
  const { d, mid, upright = false } = edgePath(a, b, edge.over)
  return (
    <motion.g style={{ opacity }}>
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeDasharray={edge.dashed ? '2 7' : undefined}
        strokeLinecap="round"
        markerEnd={`url(#${id}-head)`}
        markerStart={edge.both ? `url(#${id}-head)` : undefined}
      />
      {moving && (
        <circle r={4.5} className="fill-brand">
          <animateMotion dur="2.6s" repeatCount="indefinite" path={d} />
        </circle>
      )}
      {edge.label && (
        <text
          x={mid[0] + (upright ? 12 : 0)}
          y={mid[1] + (upright ? 4 : -9)}
          textAnchor={upright ? 'start' : 'middle'}
          className="fill-current font-mono text-[14px] font-medium"
        >
          {edge.label}
        </text>
      )}
    </motion.g>
  )
}

/** Fixed-size kinds draw from their corner. Everything else is centred on 0, 0. */
const CORNERED = ['query', 'ranks', 'report']

function NodeBody({ node, box }: { node: SystemNode; box: Box }) {
  const w = box[2]
  const sub = node.sub ?? []
  if (node.kind === 'wall' || node.kind === 'group') return null
  if (node.kind === 'query')
    return (
      <>
        <text x={20} y={30} className="fill-current font-mono text-[13px]" opacity={0.7}>
          {node.title}
        </text>
        {sub.map((line, i) => (
          <text key={line} x={20} y={62 + i * 26} className="fill-current text-[19px]">
            {line}
          </text>
        ))}
      </>
    )
  if (node.kind === 'ranks')
    return (
      <>
        <text x={18} y={30} className="fill-current font-display text-[20px] font-bold">
          {node.title}
        </text>
        {[1, 0.82, 0.66, 0.5].map((s, i) => (
          <g key={s} transform={`translate(18 ${50 + i * 31})`}>
            <text y={13} className="fill-current font-mono text-[13px]" opacity={0.7}>
              {i + 1}
            </text>
            <rect
              x={20}
              y={2}
              width={(w - 58) * s}
              height={13}
              rx={3}
              className={i === 0 ? 'fill-brand' : 'fill-current'}
              opacity={i === 0 ? 1 : 0.25}
            />
          </g>
        ))}
      </>
    )
  if (node.kind === 'report')
    return (
      <>
        <text x={26} y={42} className="fill-current font-display text-[22px] font-bold">
          {node.title}
        </text>
        {[
          ['Confirmed', 1],
          ['Buzz', 0],
          ['Confirmed', 1],
        ].map(([tag, sure], i) => (
          <g key={i} transform={`translate(26 ${68 + i * 50})`}>
            <rect width={112} height={30} rx={15} className={sure ? 'fill-brand' : 'fill-none stroke-current'} strokeOpacity={0.5} />
            <text x={56} y={20} textAnchor="middle" className={`font-mono text-[13px] ${sure ? 'fill-white' : 'fill-current'}`}>
              {tag}
            </text>
            <rect x={128} y={5} width={160} height={6} rx={3} className="fill-current" opacity={0.3} />
            <rect x={128} y={19} width={110 - i * 14} height={6} rx={3} className="fill-current" opacity={0.18} />
          </g>
        ))}
      </>
    )
  const lineHeight = 20
  const block = 20 + sub.length * lineHeight
  const top = -block / 2 + 17
  return (
    <>
      <text x={0} y={top} textAnchor="middle" className="fill-current font-display text-[19.5px] font-bold">
        {node.title}
      </text>
      {sub.map((line, i) => (
        <text
          key={line}
          x={0}
          y={top + 22 + i * lineHeight}
          textAnchor="middle"
          className="fill-current font-mono text-[13.5px]"
          opacity={0.75}
        >
          {line}
        </text>
      ))}
    </>
  )
}

function Node({ node, t }: { node: SystemNode; t: MotionValue<number> }) {
  const part = (i: 0 | 1 | 2 | 3) => (v: number) => {
    const [from, f] = between(v)
    const a = restingBox(node, from)[i]
    // Across first, then down, so boxes changing from a column to a row never pile up.
    const lead = i % 2 === 0 ? f / 0.6 : (f - 0.4) / 0.6
    return a + (restingBox(node, from + 1)[i] - a) * smooth(clamp(lead))
  }
  const x = useTransform(t, part(0))
  const y = useTransform(t, part(1))
  const width = useTransform(t, part(2))
  const height = useTransform(t, part(3))
  const cx = useTransform(() => x.get() + width.get() / 2)
  const cy = useTransform(() => y.get() + height.get() / 2)
  const cornered = CORNERED.includes(node.kind ?? '')
  const accent = node.kind === 'accent'
  const ghost = node.kind === 'ghost'
  const frame = node.kind === 'frame'
  /** Drawn as a plate, hard shadow and all. */
  const solid = !ghost && node.kind !== 'group' && node.kind !== 'wall'
  const shadowY = useTransform(y, (v) => v + 4)
  // Old labels finish leaving as new ones start: overlapping fades print one on top of the other.
  const opacity = useTransform(t, (v) => {
    const [from, f] = between(v)
    const a = node.at[from] !== null
    const b = node.at[from + 1] !== null
    return (a && b ? 1 : a ? clamp((0.5 - f) / 0.35) : b ? clamp((f - 0.5) / 0.35) : 0)
  })
  const open = useTransform(width, [400, 480], [0, 1])
  const closed = useTransform(width, [300, 400], [1, 0])
  return (
    <motion.g style={{ opacity }}>
      {solid && (
        <motion.rect x={x} y={shadowY} width={width} height={height} rx={16} className="fill-ink" />
      )}
      <motion.rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={node.kind === 'wall' ? 1 : 16}
        strokeWidth={2}
        strokeDasharray={ghost || node.kind === 'group' ? '5 6' : undefined}
        className={
          node.kind === 'wall'
            ? 'fill-ink'
            : node.kind === 'group'
              ? 'fill-none stroke-quiet'
              : ghost
                ? 'fill-mist stroke-quiet'
                : accent
                  ? 'fill-brand stroke-ink'
                  : 'fill-paper stroke-ink'
        }
      />
      {frame && (
        <motion.text style={{ x, y, opacity: open }} dx={18} dy={30} className="fill-current font-mono text-[13.5px]">
          {node.title}
        </motion.text>
      )}
      <motion.g className={accent ? 'text-white' : ghost ? 'text-muted' : undefined} style={cornered ? { x, y } : { x: cx, y: cy, opacity: frame ? closed : 1 }}>
        <NodeBody node={node} box={restingBox(node, 0)} />
      </motion.g>
    </motion.g>
  )
}

/** `t` runs from 0 to 2. Whole numbers are the three states, anything else is on the way. */
function Board({ system, step, t, still, className }: { system: System; step: number; t: MotionValue<number>; still: boolean; className?: string }) {
  const id = useId().replace(/:/g, '')
  const current = system.steps[step]
  const byId = Object.fromEntries(system.nodes.map((n) => [n.id, n]))
  const isFrame = (n: SystemNode) => n.kind === 'frame'
  return (
    <svg
      viewBox="-6 -6 1212 446"
      role="img"
      aria-label={`${system.name}, ${current.name}. ${current.lead} ${current.text}`}
      className={`text-ink ${className ?? ''}`}
    >
      <defs>
        <marker id={`${id}-head`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M1 1 L9 5 L1 9" fill="none" stroke="currentColor" strokeWidth="1.8" />
        </marker>
      </defs>
      {system.nodes.filter(isFrame).map((n) => (
        <Node key={n.id} node={n} t={t} />
      ))}
      {system.edges
        .filter((e) => !still || e.step === step)
        .map((e) => (
          <Edge
            key={`${e.step}-${e.from}-${e.to}`}
            edge={e}
            a={byId[e.from].at[e.step]!}
            b={byId[e.to].at[e.step]!}
            id={id}
            t={t}
            moving={!still && e.step === step}
          />
        ))}
      {system.nodes
        .filter((n) => !isFrame(n) && (!still || n.at[step]))
        .map((n) => (
          <Node key={n.id} node={n} t={t} />
        ))}
    </svg>
  )
}

export function SystemDiagram(props: { system: System; step: number; t: MotionValue<number>; className?: string }) {
  return <Board {...props} still={false} />
}

export function StillDiagram(props: { system: System; step: number; className?: string }) {
  const t = useMotionValue(props.step)
  return <Board {...props} t={t} still />
}

/** The same state as a column of boxes, for screens too narrow to read the board. */
export function SystemFlow({ system, step }: { system: System; step: number }) {
  const byId = Object.fromEntries(system.nodes.map((n) => [n.id, n]))
  return (
    <ol className="flex flex-col">
      {system.steps[step].flow.map((cells, i) => {
        const note = cells[0].startsWith('-') ? cells[0].slice(1) : null
        const row = note === null ? cells : cells.slice(1)
        return (
        <li key={cells.join()} className="flex flex-col">
          {i > 0 && note === null && <span aria-hidden className="mx-auto h-5 w-0.5 bg-ink" />}
          {note !== null && <p className={`font-mono text-[12.5px] text-muted ${note ? 'pb-2 pt-5' : 'pt-2'}`}>{note}</p>}
          <div className="flex flex-wrap gap-2">
            {row.map((id) => {
              const n = byId[id]
              return (
                <div
                  key={id}
                  className={`min-w-[44%] flex-1 rounded-2xl px-3 py-3 text-center ${
                    n.kind === 'accent'
                      ? 'plate !bg-brand !text-white'
                      : n.kind === 'ghost'
                        ? 'border-2 border-dashed border-quiet text-muted'
                        : 'plate'
                  }`}
                >
                  <p className="font-display text-[17px] font-bold leading-tight">{n.title}</p>
                  {n.sub && <p className="mt-1 font-mono text-[12px] leading-snug opacity-75">{n.sub.join(' ')}</p>}
                </div>
              )
            })}
          </div>
        </li>
        )
      })}
    </ol>
  )
}
