import Nav from './components/Nav'
import WatchSequence from './components/WatchSequence'
import {
  StatsBand,
  Anatomy,
  Movement,
  Materials,
  Press,
  Collection,
  Footer,
} from './components/Sections'

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <WatchSequence />
        <StatsBand />
        <Anatomy />
        <Movement />
        <Materials />
        <Press />
        <Collection />
      </main>
      <Footer />
    </>
  )
}
