import { useRef, useState, type FormEvent } from 'react'
import { craftCategories, type CraftCategory } from '../../data/products'
import { saveApplication, submitApplication } from '../../demo/store'
import {
  SHOP_NOTE_FIELDS,
  type HoursGroup,
  type SampleProduct,
  type Shop,
  type ShopNoteField,
} from '../../demo/types'
import {
  isMapsLink,
  isValidPhone,
  MAPS_HINT,
  PHONE_HINT,
  priceFrom,
  surabayaNeighborhoods,
  text,
} from '../../demo/validation'
import {
  OperatingHoursPicker,
  PriceInput,
  StoryField,
} from '../registration/RegistrationFields'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { PhotoPicker } from './PhotoPicker'

const STEPS = ['Profil usaha', 'Lokasi & kontak', 'Bukti & contoh produk']

const NOTE_STEP: Record<ShopNoteField, number> = {
  name: 1,
  logo: 1,
  story: 1,
  address: 2,
  mapsUrl: 2,
  whatsapp: 2,
  proofPhotos: 3,
  samples: 3,
}

type SampleDraft = SampleProduct & { key: number }

// Fields whose rule is not a plain HTML attribute: checked again on every
// step change, so a value typed earlier is held to the same rule
function checkCustomRules(form: HTMLFormElement) {
  const phone = form.elements.namedItem('whatsapp')
  if (phone instanceof HTMLInputElement) {
    phone.setCustomValidity(isValidPhone(phone.value) ? '' : PHONE_HINT)
  }
  const maps = form.elements.namedItem('mapsUrl')
  if (maps instanceof HTMLInputElement) {
    maps.setCustomValidity(isMapsLink(maps.value) ? '' : MAPS_HINT)
  }
}

function FieldNote({ shop, field }: { shop?: Shop; field: ShopNoteField }) {
  const note = shop?.status === 'needs_fix' ? shop.fieldNotes?.[field] : undefined
  if (!note) return null
  return (
    <p className="field-note" role="note">
      <strong>Catatan admin:</strong> {note}
    </p>
  )
}

export function ApplicationWizard({ shop }: { shop?: Shop }) {
  const [step, setStep] = useState(() => {
    const correctionStep = (
      Object.keys(shop?.fieldNotes ?? {}) as ShopNoteField[]
    )
      .map((field) => NOTE_STEP[field])
      .find((target) => target !== undefined)
    return Math.min(Math.max(correctionStep ?? shop?.step ?? 1, 1), 3)
  })
  const [logo, setLogo] = useState(shop?.logo ? [shop.logo] : [])
  const [proofPhotos, setProofPhotos] = useState(shop?.proofPhotos ?? [])
  const nextKey = useRef(shop?.samples.length ?? 1)
  const [samples, setSamples] = useState<SampleDraft[]>(() =>
    shop?.samples.length
      ? shop.samples.map((sample, key) => ({ ...sample, key }))
      : [{ key: 0, name: '', price: 0, materials: '', photo: '' }],
  )
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const notes = shop?.status === 'needs_fix' ? shop.fieldNotes ?? {} : {}
  const noteEntries = Object.entries(notes) as [ShopNoteField, string][]

  // What this step's form holds, in the shape of a shop
  function collect(form: HTMLFormElement): Partial<Shop> {
    const data = new FormData(form)
    if (step === 1) {
      return {
        ownerName: text(data, 'ownerName'),
        name: text(data, 'businessName'),
        category: text(data, 'category') as CraftCategory | '',
        story: text(data, 'story'),
        logo: logo[0] ?? '',
      }
    }
    if (step === 2) {
      let hours: HoursGroup[] | undefined
      try {
        hours = JSON.parse(text(data, 'hoursJson')) as HoursGroup[]
      } catch {
        hours = undefined
      }
      return {
        neighborhood: text(data, 'neighborhood'),
        address: text(data, 'address'),
        mapsUrl: text(data, 'mapsUrl'),
        ...(hours ? { hours } : {}),
        hoursText: text(data, 'operatingHours'),
        whatsapp: text(data, 'whatsapp'),
        email: text(data, 'email'),
        social: text(data, 'social'),
      }
    }
    const names = data.getAll('sampleName')
    const prices = data.getAll('samplePrice')
    const materials = data.getAll('sampleMaterials')
    return {
      proofPhotos,
      samples: samples.map((sample, index) => ({
        name: String(names[index] ?? '').trim(),
        price: priceFrom(prices[index]),
        materials: String(materials[index] ?? '').trim(),
        photo: sample.photo,
      })),
      nib: text(data, 'nib'),
    }
  }

  function save(fields: Partial<Shop>) {
    try {
      saveApplication(fields)
      setError('')
      return true
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Gagal menyimpan.')
      return false
    }
  }

  function goTo(target: number, validate: boolean) {
    const form = formRef.current
    if (!form) return
    if (validate) {
      checkCustomRules(form)
      if (!form.reportValidity()) return
    }
    setSaved(false)
    const fields = collect(form)
    if (!save({ ...fields, step: Math.max(target, shop?.step ?? 1) })) return
    setStep(target)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (step < 3) {
      goTo(step + 1, true)
      return
    }
    checkCustomRules(form)
    if (!form.reportValidity()) return
    if (!save(collect(form))) return
    submitApplication()
  }

  return (
    <div className="wizard">
      <ol className="wizard__steps" aria-label="Langkah pengajuan">
        {STEPS.map((label, index) => (
          <li
            aria-current={step === index + 1 ? 'step' : undefined}
            data-done={step > index + 1 || undefined}
            key={label}
          >
            <span>{index + 1}</span>
            {label}
          </li>
        ))}
      </ol>

      {noteEntries.length > 0 && (
        <div className="dash-callout dash-callout--warn" role="status">
          <strong>Admin meminta perbaikan sebelum tokomu bisa tayang.</strong>
          {shop?.adminNote && <p>{shop.adminNote}</p>}
          <ul>
            {noteEntries.map(([field, note]) => (
              <li key={field}>
                <button
                  className="link-button"
                  onClick={() => goTo(NOTE_STEP[field], false)}
                  type="button"
                >
                  {SHOP_NOTE_FIELDS[field]} (langkah {NOTE_STEP[field]})
                </button>
                : {note}
              </li>
            ))}
          </ul>
        </div>
      )}

      <form
        className="registration-form"
        key={step}
        onSubmit={handleSubmit}
        ref={formRef}
      >
        {step === 1 && (
          <>
            <div className="registration-form__grid">
              <Input
                autoComplete="name"
                defaultValue={shop?.ownerName}
                id="owner-name"
                label="Nama pemilik usaha *"
                name="ownerName"
                required
              />
              <div className="field">
                <Input
                  autoComplete="organization"
                  defaultValue={shop?.name}
                  id="business-name"
                  label="Nama UMKM *"
                  name="businessName"
                  required
                />
                <FieldNote field="name" shop={shop} />
              </div>
              <div className="field">
                <label className="field__label" htmlFor="business-category">
                  Kategori kerajinan *
                </label>
                <select
                  className="field__input"
                  defaultValue={shop?.category ?? ''}
                  id="business-category"
                  name="category"
                  required
                >
                  <option disabled value="">
                    Pilih kategori
                  </option>
                  {craftCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <PhotoPicker
              hint="Logo atau foto papan nama usaha."
              id="shop-logo"
              label="Logo toko *"
              onChange={setLogo}
              required
              round
              value={logo}
            />
            <FieldNote field="logo" shop={shop} />
            <StoryField defaultValue={shop?.story} />
            <FieldNote field="story" shop={shop} />
          </>
        )}

        {step === 2 && (
          <>
            <section className="registration-form__location">
              <h3 className="field__label">Lokasi usaha *</h3>
              <div className="registration-form__grid">
                <div className="field">
                  <label className="field__label" htmlFor="business-neighborhood">
                    Kecamatan di Surabaya *
                  </label>
                  <select
                    className="field__input"
                    defaultValue={shop?.neighborhood ?? ''}
                    id="business-neighborhood"
                    name="neighborhood"
                    required
                  >
                    <option disabled value="">
                      Pilih kecamatan
                    </option>
                    {surabayaNeighborhoods.map((neighborhood) => (
                      <option key={neighborhood} value={neighborhood}>
                        {neighborhood}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <Input
                    autoComplete="street-address"
                    defaultValue={shop?.address}
                    id="business-address"
                    label="Alamat lengkap *"
                    minLength={10}
                    name="address"
                    placeholder="Nama jalan, nomor, kelurahan"
                    required
                  />
                  <FieldNote field="address" shop={shop} />
                </div>
                <div className="field">
                  <Input
                    defaultValue={shop?.mapsUrl}
                    id="business-maps"
                    inputMode="url"
                    label="Tautan Google Maps *"
                    name="mapsUrl"
                    onChange={(event) =>
                      event.currentTarget.setCustomValidity(
                        isMapsLink(event.currentTarget.value) ? '' : MAPS_HINT,
                      )
                    }
                    placeholder="https://maps.app.goo.gl/..."
                    required
                    type="url"
                  />
                  <FieldNote field="mapsUrl" shop={shop} />
                </div>
              </div>
              <span className="registration-form__hint">
                Buka lokasi usahamu di Google Maps, tekan Bagikan, lalu salin
                tautannya ke sini. Admin memakai alamat dan tautan ini untuk
                memastikan tempat usahamu nyata.
              </span>
            </section>

            <OperatingHoursPicker initialGroups={shop?.hours} />

            <div className="registration-form__grid">
              <div className="field">
                <Input
                  autoComplete="tel"
                  defaultValue={shop?.whatsapp}
                  id="business-whatsapp"
                  inputMode="tel"
                  label="Nomor WhatsApp usaha *"
                  maxLength={24}
                  name="whatsapp"
                  onChange={(event) =>
                    event.currentTarget.setCustomValidity(
                      isValidPhone(event.currentTarget.value) ? '' : PHONE_HINT,
                    )
                  }
                  placeholder="0812 3456 7890"
                  required
                  type="tel"
                />
                <FieldNote field="whatsapp" shop={shop} />
              </div>
              <Input
                autoComplete="email"
                defaultValue={shop?.email}
                id="business-email"
                label="Email (opsional)"
                name="email"
                type="email"
              />
              <Input
                defaultValue={shop?.social}
                id="business-social"
                label="Instagram atau website (opsional)"
                name="social"
                placeholder="@namausaha atau tautan"
              />
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <PhotoPicker
              hint="Foto tempat produksi, etalase, atau papan nama: bukti usahamu nyata."
              id="shop-proof"
              label="Foto tempat usaha (1–3) *"
              max={3}
              onChange={setProofPhotos}
              required
              value={proofPhotos}
            />
            <FieldNote field="proofPhotos" shop={shop} />

            <fieldset className="registration-products">
              <legend>Contoh produk (1–3) *</legend>
              <FieldNote field="samples" shop={shop} />
              {samples.map((sample, index) => (
                <div className="registration-product" key={sample.key}>
                  <span className="registration-product__number">
                    Produk {index + 1}
                    {samples.length > 1 && (
                      <button
                        className="link-button"
                        onClick={() =>
                          setSamples((current) =>
                            current.filter((entry) => entry.key !== sample.key),
                          )
                        }
                        type="button"
                      >
                        Hapus
                      </button>
                    )}
                  </span>
                  <div className="registration-product__fields">
                    <Input
                      defaultValue={sample.name}
                      id={`sample-name-${sample.key}`}
                      label="Nama produk *"
                      name="sampleName"
                      required
                    />
                    <PriceInput
                      defaultValue={sample.price || undefined}
                      id={`sample-price-${sample.key}`}
                      name="samplePrice"
                    />
                    <Input
                      defaultValue={sample.materials}
                      id={`sample-materials-${sample.key}`}
                      label="Bahan *"
                      name="sampleMaterials"
                      required
                    />
                  </div>
                  <PhotoPicker
                    id={`sample-photo-${sample.key}`}
                    label="Foto produk *"
                    onChange={(photos) =>
                      setSamples((current) =>
                        current.map((entry) =>
                          entry.key === sample.key
                            ? { ...entry, photo: photos[0] ?? '' }
                            : entry,
                        ),
                      )
                    }
                    required
                    value={sample.photo ? [sample.photo] : []}
                  />
                </div>
              ))}
              {samples.length < 3 && (
                <Button
                  onClick={() =>
                    setSamples((current) => [
                      ...current,
                      { key: nextKey.current++, name: '', price: 0, materials: '', photo: '' },
                    ])
                  }
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  Tambah contoh produk
                </Button>
              )}
            </fieldset>

            <Input
              defaultValue={shop?.nib}
              id="business-nib"
              inputMode="numeric"
              label="NIB / izin usaha (opsional)"
              name="nib"
              pattern="[0-9]{13}"
              title="NIB terdiri dari 13 angka"
            />

            <label className="registration-form__consent">
              <input name="consent" required type="checkbox" />
              <span>
                Data ini benar, dan saya setuju profil, kontak, lokasi, serta
                produk ditampilkan di katalog SuroCraft setelah disetujui
                admin. *
              </span>
            </label>
          </>
        )}

        {error && (
          <p className="field__error" role="alert">
            {error}
          </p>
        )}
        {saved && !error && (
          <p className="wizard__saved" role="status">
            Draf tersimpan. Kamu bisa melanjutkannya nanti.
          </p>
        )}

        <div className="wizard__nav">
          {step > 1 && (
            <Button onClick={() => goTo(step - 1, false)} variant="ghost">
              Kembali
            </Button>
          )}
          <Button
            onClick={() => {
              const form = formRef.current
              if (form && save(collect(form))) setSaved(true)
            }}
            variant="outline"
          >
            Simpan draf
          </Button>
          <Button size="lg" type="submit">
            {step < 3 ? 'Lanjut' : 'Kirim pengajuan'}
          </Button>
        </div>
      </form>
    </div>
  )
}
