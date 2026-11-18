import { Reveal } from '@/shared/components/Reveal'
import { NewsletterSection } from '@/shared/domain/newsletter/NewsletterSection'

import { CollectorRow } from './CollectorRow'
import { GenreTiles } from './GenreTiles'
import { HeroSection } from './HeroSection'
import { NewReleasesRow } from './NewReleasesRow'
import { PromoPair } from './PromoPair'
import { TopTenRow } from './TopTenRow'
import { TypeTiles } from './TypeTiles'
import { UpcomingSection } from './UpcomingSection'

/**
 * T1 · `/`, in the order of the prototype. Every section asks for its own data and hides itself if
 * that fails or comes back empty, so one broken query never takes the rest of the page down.
 */
export function HomePage() {
  return (
    <>
      <h1 className="sr-only">Mangateca: manga, cómics y libros en español</h1>
      <HeroSection />
      <Reveal>
        <TypeTiles />
      </Reveal>
      <Reveal>
        <NewReleasesRow />
      </Reveal>
      <Reveal>
        <TopTenRow />
      </Reveal>
      <Reveal>
        <PromoPair />
      </Reveal>
      <Reveal>
        <GenreTiles />
      </Reveal>
      <Reveal>
        <CollectorRow />
      </Reveal>
      <Reveal>
        <UpcomingSection />
      </Reveal>
      <Reveal>
        <NewsletterSection />
      </Reveal>
    </>
  )
}
