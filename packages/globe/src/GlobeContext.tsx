import { createContext, useContext } from 'react'
import { latLngToVector3 } from './utils/coordinates'
import type { GlobeContextValue } from './types'

const GlobeContext = createContext<GlobeContextValue>({
  radius: 1,
  latLngToVector3: (lat, lng) => latLngToVector3(lat, lng, 1),
})

export function useGlobe(): GlobeContextValue {
  return useContext(GlobeContext)
}

export { GlobeContext }
