import { ambianceAt, type Ambiance } from '~/entities/ambiance/ambiance'
import { moment } from '~/entities/ambiance/moment'

export function followAmbiance(): () => Ambiance {
  let ambiance = ambianceAt(moment())
  document.addEventListener('ambiance', (event) => {
    ambiance = (event as CustomEvent<Ambiance>).detail
  })
  return () => ambiance
}
