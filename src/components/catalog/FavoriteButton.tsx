import { motion, useReducedMotion } from 'motion/react'
import { favoriteProducts, useIdList } from './savedProducts'

type FavoriteButtonProps = {
  productId: string
  productName: string
  // 'icon' sits on a card photo; 'label' is the wider button with text
  variant?: 'icon' | 'label'
  className?: string
}

export function FavoriteButton({
  productId,
  productName,
  variant = 'icon',
  className = '',
}: FavoriteButtonProps) {
  const favorites = useIdList(favoriteProducts)
  const isSaved = favorites.includes(productId)
  const prefersReducedMotion = useReducedMotion() ?? false

  return (
    <button
      type="button"
      className={`favorite-button favorite-button--${variant} ${className}`.trim()}
      aria-pressed={isSaved}
      aria-label={
        isSaved
          ? `Hapus ${productName} dari favorit`
          : `Simpan ${productName} ke favorit`
      }
      onClick={(event) => {
        // Cards are links underneath: the heart must not open the product
        event.preventDefault()
        event.stopPropagation()
        favoriteProducts.toggle(productId)
      }}
    >
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        key={String(isSaved)}
        initial={prefersReducedMotion || !isSaved ? false : { scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 14 }}
      >
        <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.7 8 3.6 4.5 7.1 4.5c2 0 3.5 1.1 4.9 2.9 1.4-1.8 2.9-2.9 4.9-2.9 3.5 0 5.4 3.5 4.3 6.6-1.7 4.8-9.2 9.4-9.2 9.4Z" />
      </motion.svg>
      {variant === 'label' && (
        <span>{isSaved ? 'Tersimpan' : 'Simpan'}</span>
      )}
    </button>
  )
}
