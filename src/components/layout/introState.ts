import { createContext, useContext } from 'react'

// False while the loading intro still covers the page. The page is already
// mounted underneath it; entrance animations wait for this to turn true.
export const IntroDoneContext = createContext(true)

export function useIntroDone() {
  return useContext(IntroDoneContext)
}
