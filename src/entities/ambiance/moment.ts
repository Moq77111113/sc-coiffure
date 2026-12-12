import { forcedMoment } from './forced-moment'

export function moment(): Date {
  if (!import.meta.env.DEV) {
    return new Date()
  }
  return forcedMoment(location.search, new Date())
}
