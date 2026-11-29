import { useEffect, useState } from 'react'

/** Muestra diminuta: basta para promediar el fondo y no cuesta nada al navegador. */
const LADO = 32
/** Columnas del borde izquierdo que se promedian (por donde la foto se funde con el carrusel). */
const COLUMNAS = 3

/**
 * Color promedio del borde izquierdo de una imagen (`rgb(r g b)`), o `null` mientras carga o si no se puede
 * leer (imagen sin CORS). El carrusel lo usa para que su fondo termine en el mismo tono que la foto y el
 * fundido no deje un salto de color. Cloudinary sirve las fotos con `Access-Control-Allow-Origin: *`.
 */
export function useImageEdgeColor(url: string): string | null {
  const [muestra, setMuestra] = useState<{ url: string; color: string } | null>(null)

  useEffect(() => {
    if (!url) return
    let vigente = true
    const imagen = new Image()
    imagen.crossOrigin = 'anonymous'
    imagen.onload = () => {
      try {
        const lienzo = document.createElement('canvas')
        lienzo.width = LADO
        lienzo.height = LADO
        const ctx = lienzo.getContext('2d', { willReadFrequently: true })
        if (!ctx) return
        ctx.drawImage(imagen, 0, 0, LADO, LADO)
        const { data } = ctx.getImageData(0, 0, COLUMNAS, LADO)
        let r = 0
        let g = 0
        let b = 0
        let n = 0
        for (let i = 0; i < data.length; i += 4) {
          if ((data[i + 3] ?? 0) < 128) continue // píxeles transparentes (PNG/WebP recortados)
          r += data[i] ?? 0
          g += data[i + 1] ?? 0
          b += data[i + 2] ?? 0
          n++
        }
        if (vigente && n > 0) setMuestra({ url, color: `rgb(${Math.round(r / n)} ${Math.round(g / n)} ${Math.round(b / n)})` })
      } catch {
        // Lienzo «contaminado» (sin CORS): sin tono, el carrusel queda con su degradado.
      }
    }
    imagen.src = url
    return () => {
      vigente = false
    }
  }, [url])

  return muestra?.url === url ? muestra.color : null
}
