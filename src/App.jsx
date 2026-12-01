import { useCallback, useEffect, useRef, useState } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Flavours from './components/Flavours'
import Label from './components/Label'
import Crate from './components/Crate'
import Faq from './components/Faq'
import Footer from './components/Footer'
import LiquidWipe from './components/LiquidWipe'
import { FLAVOUR_BY_ID } from './lib/content'
import { scene } from './lib/store'
import { initSmoothScroll } from './lib/smooth'

const readTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
const themeColour = (flavour, theme) => (theme === 'dark' ? FLAVOUR_BY_ID[flavour].deep : FLAVOUR_BY_ID[flavour].bg)

export default function App() {
  // Server render and first client render use 'light'; the real theme is read after mount
  // (the inline script in index.html has already painted the right colours via CSS).
  const [theme, setTheme] = useState('light')
  const [mounted, setMounted] = useState(false)
  const [flavour, setFlavour] = useState('mango') // the flavour the page is painted in
  const [pouring, setPouring] = useState('mango') // the flavour picked (leads the wipe)
  const wipe = useRef()

  useEffect(() => {
    setTheme(readTheme())
    setMounted(true)
    return initSmoothScroll()
  }, [])

  useEffect(() => {
    scene.theme = theme
  }, [theme])

  const filled = useCallback((id) => {
    document.documentElement.dataset.flavour = id
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColour(id, readTheme()))
    setFlavour(id)
  }, [])

  const pick = useCallback(
    (id) => {
      if (id === pouring) return
      setPouring(id) // cans of the new flavour start falling right away
      wipe.current?.pour(id, readTheme())
    },
    [pouring]
  )

  const toggleTheme = () => {
    const next = readTheme() === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('pataka-theme', next)
    } catch {
      /* private mode: theme just isn't remembered */
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColour(flavour, next))
    setTheme(next)
  }

  return (
    <>
      <LiquidWipe ref={wipe} onFilled={filled} />
      <Nav onToggleTheme={toggleTheme} theme={mounted ? theme : null} />
      <main id="main">
        <Hero theme={theme} mounted={mounted} flavour={pouring} onPick={pick} />
        <Flavours flavour={pouring} onPick={pick} />
        <Label flavour={flavour} />
        <Crate flavour={pouring} />
        <Faq />
      </main>
      <Footer />
    </>
  )
}
