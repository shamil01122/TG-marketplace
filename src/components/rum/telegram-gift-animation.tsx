'use client'

import { useEffect, useRef } from 'react'

type TelegramGiftAnimationProps = {
  fileId: string
  label: string
}

export default function TelegramGiftAnimation({
  fileId,
  label,
}: TelegramGiftAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!fileId || !containerRef.current) return

    const controller = new AbortController()
    let animation: { destroy: () => void } | null = null
    let cancelled = false

    async function loadAnimation() {
      try {
        const response = await fetch(
          `/api/rum/telegram-file?file_id=${encodeURIComponent(fileId)}`,
          {
            credentials: 'same-origin',
            signal: controller.signal,
            cache: 'force-cache',
          },
        )

        if (!response.ok) {
          throw new Error(`Не удалось загрузить стикер: ${response.status}`)
        }

        const animationData = await response.json()

        if (cancelled || !containerRef.current) return

        const lottie = await import('lottie-web')

        if (cancelled || !containerRef.current) return

        animation = lottie.default.loadAnimation({
          container: containerRef.current,
          renderer: 'svg',
          loop: true,
          autoplay: true,
          animationData,
        })
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error('RUM NFT animation error:', error)
        }
      }
    }

    void loadAnimation()

    return () => {
      cancelled = true
      controller.abort()
      animation?.destroy()
    }
  }, [fileId])

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={label}
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    />
  )
}
