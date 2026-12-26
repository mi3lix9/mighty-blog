import { useEffect, useState } from 'react'

/** False on the server and until the browser proves it can draw in 3D. */
export function useWebGL() {
  const [able, setAble] = useState(false)
  useEffect(() => {
    setAble(document.createElement('canvas').getContext('webgl2') !== null)
  }, [])
  return able
}
