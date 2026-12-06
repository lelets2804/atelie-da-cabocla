import Hero from '../components/Hero'
import Faixa from '../components/Faixa'
import Destaques from '../components/Destaques'
import Sobre from '../components/Sobre'

export default function Home({ onAdicionar }) {
  return (
    <>
      <Hero />
      <Faixa />
      <Destaques onAdicionar={onAdicionar} />
      <Sobre />
    </>
  )
}