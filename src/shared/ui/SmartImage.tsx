import { useState } from 'react'
import './SmartImage.scss'

interface SmartImageProps {
  src: string | null
  alt: string
  /** Емодзі-заглушка, якщо фото немає або воно не завантажилось. */
  fallback?: string
  className?: string
  eager?: boolean
}

/** Зображення з lazy loading, плавною появою та заглушкою при помилці. */
function SmartImage({ src, alt, fallback = '🐾', className = '', eager = false }: SmartImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const failed = !src || failedSrc === src

  return (
    <div className={`smart-image ${className}`}>
      {failed ? (
        <span className="smart-image__fallback" role="img" aria-label={alt}>
          {fallback}
        </span>
      ) : (
        <img
          className={`smart-image__img${loadedSrc === src ? ' smart-image__img--loaded' : ''}`}
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
        />
      )}
    </div>
  )
}

export default SmartImage
