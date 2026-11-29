import { ambianceAt, type Ambiance } from '~/entities/ambiance/ambiance'

export function followAmbiance(): () => Ambiance {
  let ambiance = ambianceAt(location.search, new Date())
  document.addEventListener('ambiance', (event) => {
    ambiance = (event as CustomEvent<Ambiance>).detail
  })
  return () => ambiance
}
