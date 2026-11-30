import { readFile } from 'node:fs/promises'
const invalid = () =>
  new Error('Private CV content is invalid or no longer matches the public CV.')
export function applyPrivateContent(cv, content) {
  if (
    !content ||
    Object.keys(content).length !== 1 ||
    !Array.isArray(content.experienceBullets) ||
    !content.experienceBullets.length
  )
    throw invalid()
  const result = structuredClone(cv)
  for (const entry of content.experienceBullets) {
    if (
      !entry ||
      Object.keys(entry).length !== 3 ||
      !['company', 'match', 'replacement'].every(
        (key) =>
          typeof entry[key] === 'string' &&
          entry[key].trim().length > 0 &&
          entry[key].length <= 2000,
      )
    )
      throw invalid()
    const jobs = result.experience.filter(
      (job) => job.company === entry.company,
    )
    if (
      jobs.length !== 1 ||
      jobs[0].bullets.filter((bullet) => bullet === entry.match).length !== 1
    )
      throw invalid()
    const index = jobs[0].bullets.indexOf(entry.match)
    jobs[0].bullets[index] = entry.replacement
  }
  return result
}
export async function loadPrivateCv(cv) {
  let source = process.env.CV_PRIVATE_CONTENT
  if (source === undefined) {
    try {
      source = await readFile(
        new URL('../.private/cv-content.json', import.meta.url),
        'utf8',
      )
    } catch (error) {
      if (error.code === 'ENOENT') return cv
      throw invalid()
    }
  }
  // An explicitly configured but empty or invalid secret must never silently drop private content.
  let content
  try {
    content = JSON.parse(source)
  } catch {
    throw invalid()
  }
  return applyPrivateContent(cv, content)
}
