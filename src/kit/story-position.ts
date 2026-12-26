/** Share of the distance between two steps where nothing moves, so each step can be read. */
const REST = 0.24

const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value))

/**
 * Where the reading line is between the steps.
 * `raw` follows the scroll exactly. `eased` holds still near every step.
 */
export function storyPosition(centres: readonly number[], line: number) {
  let raw = 0
  for (let i = 0; i < centres.length - 1; i++) {
    const from = centres[i]!
    const to = centres[i + 1]!
    if (from <= line) raw = i + clamp((line - from) / (to - from))
  }
  const step = Math.floor(raw)
  return { raw, eased: step + clamp((raw - step - REST) / (1 - 2 * REST)) }
}
