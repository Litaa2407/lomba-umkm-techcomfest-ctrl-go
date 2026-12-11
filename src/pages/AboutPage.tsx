import { Badge } from '../components/ui/Badge'
import { Container } from '../components/ui/Container'
import { Reveal } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'

export function AboutPage() {
  return (
    <div className="about-page">
      <Container>
        <section className="about-intro" aria-label="Tentang SuroCraft">
          <Badge variant="accent">SuroCraft Surabaya</Badge>
          <Reveal>
            <SectionHeading
              align="center"
              level={1}
              title="Temukan kerajinan lokal, lebih dekat."
              description="SuroCraft adalah etalase digital untuk karya handmade Surabaya. Jelajahi produk, kenali pengrajinnya, dan hubungi mereka langsung."
            />
          </Reveal>
        </section>
      </Container>
    </div>
  )
}
