import type { Artisan } from '../../data/products'
import { Tone } from '../ui/Tone'

// "Senin–Sabtu 09.00–17.00, Minggu tutup." → one row per stretch of days.
// A comma only ends a row once that row has its hours ("Senin, Rabu–Minggu
// 11.00–18.00" stays together).
function hourRows(text: string) {
  const rows: { days: string; hours: string }[] = []
  let pending = ''
  for (const part of text.replace(/\.$/, '').split(/,\s*/)) {
    pending = pending ? `${pending}, ${part}` : part
    if (!/\d|tutup/i.test(part)) continue
    const match = pending.match(/^(.*?)\s+(\d{2}\.\d{2}–\d{2}\.\d{2}|tutup)$/i)
    rows.push(
      match
        ? { days: match[1], hours: match[2] }
        : { days: pending, hours: '' },
    )
    pending = ''
  }
  if (pending) rows.push({ days: pending, hours: '' })
  return rows
}

type StoreVisitCardProps = {
  artisan: Artisan
  eyebrow: string
  headingId: string
  mapsUrl?: string
  embedUrl?: string
}

// The store's address, opening hours and map: the same card on the maker's
// page and on each of their product pages
export function StoreVisitCard({
  artisan,
  eyebrow,
  headingId,
  mapsUrl,
  embedUrl,
}: StoreVisitCardProps) {
  return (
    <section className="artisan-visit" aria-labelledby={headingId}>
      <div className="artisan-visit__details">
        <p className="section-heading__eyebrow">{eyebrow}</p>
        <h2 id={headingId}>
          Mampir ke <Tone>{artisan.name}</Tone>
        </h2>
        <div className="artisan-visit__row">
          <span className="artisan-visit__icon" aria-hidden="true">
            📍
          </span>
          <div>
            <h3>Alamat</h3>
            <address>{artisan.address}</address>
          </div>
        </div>
        <div className="artisan-visit__row">
          <span className="artisan-visit__icon" aria-hidden="true">
            🕘
          </span>
          <div>
            <h3>Jam operasional</h3>
            <dl className="artisan-visit__hours">
              {hourRows(artisan.operatingHours).map((row) => (
                <div key={row.days}>
                  <dt>{row.days}</dt>
                  <dd data-closed={/tutup/i.test(row.hours) || undefined}>
                    {/tutup/i.test(row.hours) ? 'Tutup' : row.hours}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        {mapsUrl && (
          <a
            className="button button--primary button--md artisan-visit__maps"
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Buka di Google Maps <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
      {embedUrl && (
        <iframe
          className="artisan-visit__map"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          src={embedUrl}
          title={`Peta lokasi ${artisan.name}`}
        />
      )}
    </section>
  )
}
