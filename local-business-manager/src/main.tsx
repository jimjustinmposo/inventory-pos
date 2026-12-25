import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import { initDB } from '@/lib/database'

// Initialize the IndexedDB database on app start.
// Never deletes or resets existing data.
initDB().catch((error) => {
  console.error('[db] Failed to initialize database:', error)
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
