import { Link } from 'react-router-dom'
import { formatRupiah, type CraftProduct } from '../../data/products'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'

type ProductCardProps = {
  product: CraftProduct
}

export function ProductCard({ product }: ProductCardProps) {
  const image = product.images[0]
  const categorySlug = product.category.toLocaleLowerCase('id-ID')

  return (
    <Card className={`product-card product-card--${categorySlug}`}>
      <Link
        className="product-card__link"
        to={`/kerajinan/${product.id}`}
        aria-label={`Lihat ${product.name}, dibuat oleh ${product.artisan.name}`}
      >
        <div className="product-card__media">
          <img
            alt={image.alt}
            className="product-card__image"
            decoding="async"
            loading="lazy"
            src={image.src}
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
            Dibuat oleh <strong>{product.artisan.name}</strong>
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
