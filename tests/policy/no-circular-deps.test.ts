// TST-010 — no circular imports among src/ modules (enforces design § Dependency Graph).
// A cycle makes module init order fragile and is a structural smell the design
// forbids. Static scan — no runtime.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const SRC = resolve(process.cwd(), 'src')

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = resolve(dir, entry)
    if (statSync(full).isDirectory()) return sourceFiles(full)
    return /\.tsx?$/.test(entry) ? [full] : []
  })
}

// Resolve a relative import specifier to a file path (adding .ts/.tsx or /index).
function resolveImport(fromFile: string, specifier: string): string | null {
  if (!specifier.startsWith('.')) return null
  const base = resolve(dirname(fromFile), specifier)
  for (const candidate of [`${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`, base]) {
    try {
      if (statSync(candidate).isFile()) return candidate
    } catch {
      /* not a file — try the next candidate */
    }
  }
  return null
}

function graph(): Map<string, string[]> {
  const edges = new Map<string, string[]>()
  for (const file of sourceFiles(SRC)) {
    const source = readFileSync(file, 'utf8')
    const imports = [...source.matchAll(/from\s+['"]([^'"]+)['"]/g)]
      .map((m) => resolveImport(file, m[1]))
      .filter((target): target is string => target !== null)
    edges.set(file, imports)
  }
  return edges
}

function findCycle(edges: Map<string, string[]>): string[] | null {
  const visited = new Set<string>()
  const stack: string[] = []
  const onStack = new Set<string>()

  function visit(node: string): string[] | null {
    visited.add(node)
    stack.push(node)
    onStack.add(node)

    for (const next of edges.get(node) ?? []) {
      if (onStack.has(next)) return [...stack.slice(stack.indexOf(next)), next]
      if (!visited.has(next)) {
        const cycle = visit(next)
        if (cycle) return cycle
      }
    }

    stack.pop()
    onStack.delete(node)
    return null
  }

  for (const node of edges.keys()) {
    if (!visited.has(node)) {
      const cycle = visit(node)
      if (cycle) return cycle
    }
  }
  return null
}

describe('TST-010 no circular imports in src/', () => {
  it('the src/ import graph is acyclic', () => {
    const cycle = findCycle(graph())
    expect(cycle, cycle ? `circular import: ${cycle.join(' -> ')}` : '').toBeNull()
  })
})
