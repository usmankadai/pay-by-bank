// Finds the colours in a CSS value, such as "#1f2d50" and "#18233f" in a gradient.
// The built Storybook shortens "#ffffff" to "#fff", so both lengths count.
export function findHexColours(value: string): string[] {
  return value.match(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi) ?? [];
}
