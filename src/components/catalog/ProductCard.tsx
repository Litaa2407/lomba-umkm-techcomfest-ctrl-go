import {
  Link,
  useLocation,
  useViewTransitionState,
} from 'react-router-dom'
import { formatRupiah, type CraftProduct } from '../../data/products'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'
import { FavoriteButton } from './FavoriteButton'
import { useIdList, viewedProducts } from './savedProducts'
import {
  isClickedProduct,
  isLastViewedProduct,
  isMakerJump,
  productPhotoTransitionName,
  rememberClickedProduct,
  rememberMakerJump,
} from './productTransition'

type ProductCardProps = {
  product: CraftProduct
}

export function ProductCard({ product }: ProductCardProps) {
  const image = product.images[0]
  const categorySlug = product.category.toLocaleLowerCase('id-ID')
  const detailPath = `/kerajinan/${product.id}`
  const { pathname } = useLocation()
  const isOpening = useViewTransitionState(detailPath)
  const isArrivingHere = useViewTransitionState(pathname)
  // Opening: only the card that was clicked (Back to a product page also
  // "opens" it, and then no card should fly up from further down).
  // Arriving: the card of the product just viewed, except on the artisan's
  // page reached through the "Dibuat oleh" link, where the logo morphs.
  const cameThroughMaker =
    pathname.startsWith('/pengrajin/') && isMakerJump(product.artisan.id)
  const viewed = useIdList(viewedProducts)
  const wasViewed = viewed.includes(product.id)
  const takesPartInTransition =
    (isOpening && isClickedProduct(product.id)) ||
    (isArrivingHere && isLastViewedProduct(product.id) && !cameThroughMaker)

  return (
    <Card className={`product-card product-card--${categorySlug}`}>
      <Link viewTransition
        className="product-card__link"
        to={detailPath}
        onClick={() => {
          rememberClickedProduct(product.id)
          rememberMakerJump(null)
        }}
        aria-label={`Lihat ${product.name}, dibuat oleh ${product.artisan.name}`}
      >
        <div className="product-card__media">
          <img
            alt={image.alt}
            className="product-card__image"
            // The card a photo flies back to must be ready at the first paint
            decoding={takesPartInTransition ? 'sync' : 'async'}
            loading={takesPartInTransition ? 'eager' : 'lazy'}
            src={image.src}
            style={{
              viewTransitionName: takesPartInTransition
                ? productPhotoTransitionName(product.id)
                : undefined,
              viewTransitionClass: 'product-photo',
            }}
          />
          <Badge className="product-card__category" variant="neutral">
            {product.category}
          </Badge>
          {wasViewed && (
            <span className="product-card__viewed">
              <span aria-hidden="true">👁</span> Baru dilihat
            </span>
          )}
        </div>
        <div className="product-card__body">
          <div className="product-card__heading">
            <h2>{product.name}</h2>
            <span className="product-card__location">
              {product.artisan.neighborhood}
            </span>
          </div>
          <p className="product-card__artisan">
            <img
              alt=""
              className="product-card__maker"
              decoding="async"
              loading="lazy"
              src={product.artisan.logo}
            />
            <span>
              Dibuat oleh <strong>{product.artisan.name}</strong>
            </span>
          </p>
          <div className="product-card__footer">
            <span className="product-card__price">
              {formatRupiah(product.price)}
            </span>
            <span className="product-card__arrow" aria-hidden="true">
              ↗
            </span>
          </div>
        </div>
      </Link>
      <FavoriteButton
        className="product-card__favorite"
        productId={product.id}
        productName={product.name}
      />
    </Card>
  )
}
