const TRANSITION_PHRASES = [
  'also make sure',
  'one more thing',
  'additionally',
  'furthermore',
  'and then',
  'another thing',
  'make sure',
  "don't forget",
  'oh and',
  'remember to',
  'i need you to',
  'can you',
  'also',
  'plus',
  'next',
]

export function splitIntoTasks(transcript) {
  if (!transcript || !transcript.trim()) return []

  let text = transcript.trim()

  // Build regex for transition phrases — insert split marker before each
  const phrasePattern = TRANSITION_PHRASES.map((p) =>
    p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  ).join('|')

  // Replace transition phrases with a delimiter (keep the phrase as the start of next chunk)
  text = text.replace(
    new RegExp(`(?<=[.!?]\\s*|^|\\s)(${phrasePattern})(?=\\s)`, 'gi'),
    '|||$1'
  )

  // Also split on sentence-ending punctuation
  text = text.replace(/([.!?])\s+/g, '$1|||')

  const chunks = text
    .split('|||')
    .map((chunk) => chunk.trim())
    .filter((chunk) => {
      // Remove trailing punctuation for word-count check
      const clean = chunk.replace(/[.!?]+$/, '').trim()
      return clean.split(/\s+/).length >= 4
    })
    .map((chunk) => {
      // Capitalize first letter
      return chunk.charAt(0).toUpperCase() + chunk.slice(1)
    })

  return chunks
}
