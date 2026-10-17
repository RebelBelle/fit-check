import { useState } from 'react'
import { AppShell } from './layout/AppShell'
import { Container } from './layout/Container'
import type { ProductTheme } from './themes/types'
import './App.css'

type ExampleModule = {
  title: string
  description: string
  Example: (props: { theme: ProductTheme }) => React.JSX.Element
}

const exampleModules = import.meta.glob<ExampleModule>('./docs/*.examples.tsx', {
  eager: true,
  import: 'default',
})

const buttonExample = Object.values(exampleModules)[0]

function App() {
  const [theme, setTheme] = useState<ProductTheme>('theme-1')

  return (
    <AppShell id="top">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="Fit-Check home">
          <span className="wordmark-mark" aria-hidden="true">f</span>
          <span>Fit Check</span>
        </a>
        <div className="topbar-actions">
          <label className="theme-control">
            <span className="theme-control-label">Theme Picker</span>
            <select
              aria-label="Choose product theme"
              value={theme}
              onChange={(event) => setTheme(event.currentTarget.value as ProductTheme)}
            >
              <option value="theme-1">Theme 1</option>
              <option value="theme-2">Theme 2</option>
            </select>
          </label>
        </div>
      </header>

      <div className="workbench">
        <aside className="sidebar" aria-label="Documentation navigation">
          <div className="sidebar-theme-indicator" aria-live="polite">
            <span className="sidebar-eyebrow">Theme</span>
            <strong>{theme === 'theme-1' ? 'Theme 1' : 'Theme 2'}</strong>
          </div>
          <div className="sidebar-topline">
            <span className="sidebar-eyebrow">Components</span>
          </div>
          <nav className="side-nav">
            <a className="nav-link nav-link-active" href="#button" aria-current="page"><span className="nav-symbol nav-symbol-button" aria-hidden="true">●</span>Button<span className="nav-count">01</span></a>
          </nav>
        </aside>

        <main id="main-content" className="main-content" tabIndex={-1}>
          <Container size="wide" className="page-container">
            <div className="breadcrumbs">Components <span aria-hidden="true">/</span> Button</div>
            <section id="button" className="page-heading">
              <div>
                <h1>Button</h1>
                <p className="page-description">A clear invitation to take action. Explore its shape, states, and the small details that make it feel right.</p>
              </div>
            </section>

            {buttonExample ? <buttonExample.Example theme={theme} /> : <p className="missing-example">Add a `*.examples.tsx` file to register a live example.</p>}

            <section id="accessibility" className="accessibility-note" aria-labelledby="accessibility-heading">
              <div>
                <span className="section-kicker">ACCESSIBILITY</span>
                <h2 id="accessibility-heading">Built for the whole keyboard.</h2>
              </div>
              <p>Button uses native keyboard behavior, a visible focus ring, and the native disabled state. Its transitions stop when reduced motion is preferred.</p>
            </section>

          </Container>
        </main>
      </div>
    </AppShell>
  )
}

export default App
