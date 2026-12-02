import { categoryForObject, roomExtras, type RoomObjectId } from '../data/categories'

/** Which page each object in the room opens */
export function objectRoute(id: RoomObjectId) {
  const cat = categoryForObject(id)
  if (cat) return `/work/${cat.slug}`
  if (id === roomExtras.about.object) return '/about'
  return '/contact'
}

export function objectLabel(id: RoomObjectId) {
  const cat = categoryForObject(id)
  if (cat)
    return {
      num: cat.number,
      title: cat.title,
      action: id === 'cupboard' ? 'Open cupboard' : id.includes('drawer') ? 'Open drawer' : 'Take a look',
    }
  if (id === 'sketchbook') return { num: '—', title: 'About', action: 'Open sketchbook' }
  return { num: '—', title: 'Contact', action: 'Say hello' }
}
