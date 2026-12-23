// Which models the story needs.
import { SCENES, PEOPLE, GROUPS } from '../src/story.js'
export const models = () => [...new Set(['guard', 'props', 'city', 'more', ...SCENES.flatMap(s => GROUPS[s.who] || [s.who]).map(w => PEOPLE[w]?.model || w)])]
