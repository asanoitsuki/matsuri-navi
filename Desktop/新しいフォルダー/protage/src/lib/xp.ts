// XP constants
export const XP_LESSON_AFTER = 500
export const XP_SELF_STUDY = 200
export const XP_SCHOOL_NOTE = 200

// Level calculation: exponential growth
// Level n requires: 100 * (1.5^(n-1)) XP cumulative thresholds
export function calculateLevel(totalXp: number): { level: number; currentXp: number; nextLevelXp: number } {
  let level = 1
  let cumulative = 0
  const base = 100
  const growth = 1.5

  while (true) {
    const required = Math.floor(base * Math.pow(growth, level - 1))
    if (cumulative + required > totalXp) {
      return {
        level,
        currentXp: totalXp - cumulative,
        nextLevelXp: required,
      }
    }
    cumulative += required
    level++
  }
}
