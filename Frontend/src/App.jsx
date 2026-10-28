import { useState } from 'react'
import api from './api.js'
import Dashboard from './components/Dashboard.jsx'
import { About, AuthPage, Contact, Footer, Header, Home } from './components/PublicPages.jsx'
import './App.css'

function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('shareplate-user')) } catch { return null }
  })
  const [token, setToken] = useState(() => localStorage.getItem('shareplate-token') || '')
  const [page, setPage] = useState('Home')
  const [authMode, setAuthMode] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [authError, setAuthError] = useState('')

  function showAuth(mode) {
    setAuthError('')
    setAuthMode(mode)
  }

  async function handleAuth(values) {
    setAuthBusy(true)
    setAuthError('')
    try {
      const endpoint = authMode === 'register' ? '/register' : '/login'
      const { data } = await api.post(endpoint, values)
      const nextUser = data.user
      localStorage.setItem('shareplate-user', JSON.stringify(nextUser))
      localStorage.setItem('shareplate-token', data.token)
      setUser(nextUser)
      setToken(data.token)
      setAuthMode('')
      setPage('Dashboard')
    } catch (requestError) {
      setAuthError(requestError.response?.data?.message || 'We could not connect. Please try again in a moment.')
    } finally {
      setAuthBusy(false)
    }
  }

  function logout() {
    localStorage.removeItem('shareplate-user')
    localStorage.removeItem('shareplate-token')
    setUser(null)
    setToken('')
    setPage('Home')
  }

  let pageContent
  if (authMode) {
    pageContent = <AuthPage mode={authMode} onModeChange={showAuth} onSubmit={handleAuth} busy={authBusy} error={authError} />
  } else if (page === 'About') {
    pageContent = <About />
  } else if (page === 'Contact') {
    pageContent = <Contact />
  } else if (page === 'Dashboard' && user) {
    pageContent = <Dashboard user={user} token={token} />
  } else {
    pageContent = <Home onAuth={showAuth} setPage={setPage} />
  }

  return (
    <div className="app-shell">
      <Header user={user} page={page} setPage={setPage} onAuth={showAuth} onLogout={logout} />
      {pageContent}
      <Footer setPage={setPage} />
    </div>
  )
}

export default App
