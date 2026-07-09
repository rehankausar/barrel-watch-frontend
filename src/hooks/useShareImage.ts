import { useCallback } from 'react'

interface ShareImageOptions {
  element: HTMLElement | null
  filename: string
  title?: string
  scale?: number
  backgroundColor?: string
}

type ShareResult = 'shared' | 'downloaded' | 'error'

const canvasToBlob = (canvas: HTMLCanvasElement): Promise<Blob | null> =>
  new Promise((resolve) => canvas.toBlob(resolve))

/**
 * Renders a DOM element to a PNG and shares it via the native share sheet,
 * falling back to a browser download when Web Share (with files) isn't supported.
 */
export const useShareImage = () => {
  const shareImage = useCallback(async ({
    element, filename, title, scale = 3, backgroundColor = '#ffffff',
  }: ShareImageOptions): Promise<ShareResult> => {
    if (!element) return 'error'

    try {
      const { default: html2canvas } = await import('html2canvas')
      const canvas = await html2canvas(element, { scale, backgroundColor, useCORS: true })
      const blob = await canvasToBlob(canvas)
      if (!blob) return 'error'

      const file = new File([blob], filename, { type: 'image/png' })

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ title, files: [file] })
        return 'shared'
      }

      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)
      return 'downloaded'
    } catch {
      return 'error'
    }
  }, [])

  return { shareImage }
}
