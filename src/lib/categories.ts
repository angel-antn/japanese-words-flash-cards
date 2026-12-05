/** How many chip hues the theme defines (`.chip-0` … in src/index.css). */
const CHIP_HUES = 16

/**
 * Chip classes for a category. It gets the hue at its index (order of first
 * appearance in the word list), wrapping around. The colors themselves live
 * in the theme, in src/index.css.
 */
export function categoryColor(index: number) {
  return `chip chip-${index % CHIP_HUES}`
}
