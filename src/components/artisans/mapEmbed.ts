// The address of the embedded map on the shop and product pages.
//
// Sellers paste whatever link Google Maps gave them. Only some of those carry
// the place in the link itself:
//   google.com/maps/search/?api=1&query=…   (the built-in catalog)
//   google.com/maps?q=…
//   google.com/maps/place/Name/@-7.25,112.75,17z
// A share link (maps.app.goo.gl/…) is only a redirect, which the browser
// cannot follow for another site, so those maps are placed by the shop's
// address instead, the same way the admin review page does.
export function mapEmbedUrl(gmapsUrl: string | undefined, address: string) {
  const place = placeFromLink(gmapsUrl) ?? address.trim()
  return place
    ? `https://maps.google.com/maps?q=${encodeURIComponent(place)}&t=&z=16&ie=UTF8&iwloc=&output=embed&hl=id`
    : ''
}

function placeFromLink(link: string | undefined) {
  if (!link) return null
  let url: URL
  try {
    url = new URL(link)
  } catch {
    return null
  }

  const query = url.searchParams.get('query') ?? url.searchParams.get('q')
  if (query?.trim()) return query.trim()

  // exact coordinates: …/@-7.2575,112.7521,17z
  const coordinates = url.pathname.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/)
  if (coordinates) return `${coordinates[1]},${coordinates[2]}`

  // a named place: /maps/place/Rumah+Batik+Surabaya/…
  const name = url.pathname.match(/\/maps\/place\/([^/]+)/)?.[1]
  if (name) return decodeURIComponent(name.replace(/\+/g, ' '))

  return null
}
