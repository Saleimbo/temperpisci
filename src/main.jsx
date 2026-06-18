import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthInit } from './hooks/useAuth'
import App from './App'
import './index.css'

// eslint-disable-next-line react-refresh/only-export-components
function Root() {
  useAuthInit()
  return (
    <>
      <App />
      <Toaster position="top-center" toastOptions={{
        style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' },
        success: { iconTheme: { primary: '#22c55e', secondary: '#0f172a' } },
        error: { iconTheme: { primary: '#ef4444', secondary: '#0f172a' } },
      }} />
    </>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode><BrowserRouter><Root /></BrowserRouter></StrictMode>
)
