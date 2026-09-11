import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { StoreProvider } from './data/StoreProvider'
import './styles.css'

const root = document.getElementById('root')
if (!root) throw new Error('Hittade inte #root i index.html.')

createRoot(root).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
)
