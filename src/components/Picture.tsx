interface PictureProps {
  src: string
  alt: string
  className?: string
  loading?: 'lazy' | 'eager'
}

export default function Picture({ src, alt, className = '', loading = 'lazy' }: PictureProps) {
  const webpSrc = src.replace(/\.jpe?g$/i, '.webp').replace(/\.png$/i, '.webp')

  return (
    <picture>
      <source srcSet={webpSrc} type="image/webp" />
      <img
        src={src}
        alt={alt}
        loading={loading}
        className={className}
      />
    </picture>
  )
}
