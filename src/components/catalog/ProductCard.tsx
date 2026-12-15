import {
  Link,
  useLocation,
  useViewTransitionState,
} from 'react-router-dom'
import { formatRupiah, type CraftProduct } from '../../data/products'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'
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
            decoding="async"
            loading="lazy"
            src={image.src}
            style={{
              viewTransitionName: takesPartInTransition
                ? productPhotoTransitionName(product.id)
                : undefined,
            }}
          />
          <Badge className="product-card__category" variant="neutral">
            {product.category}
          </Badge>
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
    </Card>
  )
}
