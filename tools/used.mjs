// Which models the story needs.
import { SCENES, PEOPLE } from '../src/story.js'
export const models = () => [...new Set(['guard', 'props', 'city', ...SCENES.flatMap(s => s.who === 'princes' ? ['chagatai', 'ogedei'] : [s.who]).map(w => PEOPLE[w].model || w)])]
