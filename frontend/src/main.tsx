import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { IngredientsProvider } from './context/IngredientsContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <IngredientsProvider>
        <App />
      </IngredientsProvider>
    </BrowserRouter>
  </StrictMode>,
)