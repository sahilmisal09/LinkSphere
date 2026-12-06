
import { useEffect, useState } from 'react'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

function getErrorMessage(data, fallback) {
  return (
    data?.message ||
    data?.error ||
    data?.detail ||
    fallback
  )
}

function normalizeLink(item) {
  const code =
    item.shortCode ||
    item.code ||
    item.shortCodeValue ||
    ''

  const original =
    item.originalUrl ||
    item.original ||
    item.longUrl ||
    ''

  return {
    id: item.id ?? code,
    code,
    original,
    shortUrl:
      item.shortUrl ||
      item.shortenedUrl ||
      `${API_BASE_URL}/${code}`,
    clicks: item.clicks ?? item.clickCount ?? null,
  }
}

function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem('linksphere_token') || ''
  )

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('linksphere_user') || 'null')
    } catch {
      return null
    }
  })

  const [authMode, setAuthMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [url, setUrl] = useState('')
  const [links, setLinks] = useState([])
  const [copied, setCopied] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [loadingLinks, setLoadingLinks] = useState(false)
  const [creating, setCreating] = useState(false)

  const apiRequest = async (path, options = {}) => {
    const headers = {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.token
        ? { Authorization: `Bearer ${options.token}` }
        : {}),
      ...options.headers,
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method || 'GET',
      headers,
      ...(options.body ? { body: JSON.stringify(options.body) } : {}),
    })

    const text = await response.text()
    let data = null

    try {
      data = text ? JSON.parse(text) : null
    } catch {
      data = text
    }

    if (!response.ok) {
      throw new Error(
        getErrorMessage(data, `Request failed (${response.status})`)
      )
    }

    return data
  }

  const saveSession = (authData) => {
    const receivedToken =
      authData?.token ||
      authData?.accessToken ||
      authData?.jwt

    if (!receivedToken) {
      throw new Error('Authentication succeeded but no JWT token was returned.')
    }

    const userData = {
      name: authData?.name || name || '',
      email: authData?.email || email,
      userId: authData?.userId || authData?.id || null,
    }

    localStorage.setItem('linksphere_token', receivedToken)
    localStorage.setItem('linksphere_user', JSON.stringify(userData))

    setToken(receivedToken)
    setUser(userData)
  }

  const handleAuth = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }

    if (authMode === 'register' && !name.trim()) {
      setError('Please enter your name.')
      return
    }

    setAuthLoading(true)

    try {
      const isRegister = authMode === 'register'

      const result = await apiRequest(
        isRegister ? '/api/auth/register' : '/api/auth/login',
        {
          method: 'POST',
          body: isRegister
            ? { name: name.trim(), email: email.trim(), password }
            : { email: email.trim(), password },
        }
      )

      saveSession(result)
      setPassword('')
      setMessage(isRegister ? 'Account created successfully!' : 'Welcome back!')
    } catch (err) {
      setError(err.message || 'Authentication failed.')
    } finally {
      setAuthLoading(false)
    }
  }

  const loadLinks = async (activeToken = token) => {
    if (!activeToken) return

    setLoadingLinks(true)
    setError('')

    try {
      const result = await apiRequest('/api/urls', {
        token: activeToken,
      })

      const records = Array.isArray(result)
        ? result
        : result?.content ||
          result?.data ||
          result?.urls ||
          result?.items ||
          []

      setLinks(records.map(normalizeLink))
    } catch (err) {
      if (
        err.message?.includes('401') ||
        err.message?.toLowerCase().includes('unauthorized')
      ) {
        logout()
      } else {
        setError(`Could not load your links: ${err.message}`)
      }
    } finally {
      setLoadingLinks(false)
    }
  }

  useEffect(() => {
    if (token) {
      loadLinks(token)
    }
  }, [token])

  const createLink = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!url.trim()) {
      setError('Please enter a URL.')
      return
    }

    try {
      const parsed = new URL(url.trim())

      if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new Error()
      }
    } catch {
      setError('Please enter a valid URL starting with https://')
      return
    }

    setCreating(true)

    try {
      await apiRequest('/api/urls', {
        method: 'POST',
        token,
        body: { originalUrl: url.trim() },
      })

      setUrl('')
      setMessage('Your short URL has been created!')
      await loadLinks(token)
    } catch (err) {
      setError(`Could not create URL: ${err.message}`)
    } finally {
      setCreating(false)
    }
  }

  const copyLink = async (link) => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(link)
      setTimeout(() => setCopied(''), 1800)
    } catch {
      setError('Could not copy. Please copy the link manually.')
    }
  }

  const deleteLink = async (code) => {
    if (!window.confirm('Are you sure you want to delete this link?')) {
      return
    }

    setError('')
    setMessage('')

    try {
      await apiRequest(`/api/urls/${encodeURIComponent(code)}`, {
        method: 'DELETE',
        token,
      })

      setLinks((current) => current.filter((item) => item.code !== code))
      setMessage('Link deleted successfully.')
    } catch (err) {
      setError(`Could not delete link: ${err.message}`)
    }
  }

  function logout() {
    localStorage.removeItem('linksphere_token')
    localStorage.removeItem('linksphere_user')
    setToken('')
    setUser(null)
    setLinks([])
    setPassword('')
    setMessage('')
    setError('')
  }

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080b14] px-5 py-10 text-white">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#101725] p-7 shadow-2xl sm:p-9">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400 text-xl font-black text-slate-950">
              L
            </div>
            <span className="text-2xl font-bold">
              Link<span className="text-cyan-400">Sphere</span>
            </span>
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Your link workspace
          </p>
          <h1 className="mt-3 text-3xl font-bold">
            {authMode === 'login' ? 'Welcome back.' : 'Create account.'}
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {authMode === 'login'
              ? 'Sign in to manage your shortened URLs.'
              : 'Register to start creating and managing short links.'}
          </p>

          <form onSubmit={handleAuth} className="mt-8 space-y-4">
            {authMode === 'register' && (
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                autoComplete="name"
                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-4 text-sm outline-none focus:border-cyan-400"
              />
            )}

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              autoComplete="email"
              className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-4 text-sm outline-none focus:border-cyan-400"
            />

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              autoComplete={
                authMode === 'login' ? 'current-password' : 'new-password'
              }
              className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-4 text-sm outline-none focus:border-cyan-400"
            />

            {error && (
              <p className="rounded-lg bg-red-400/10 p-3 text-sm text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-xl bg-cyan-400 px-5 py-4 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50"
            >
              {authLoading
                ? 'Please wait...'
                : authMode === 'login'
                  ? 'Sign in'
                  : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            {authMode === 'login'
              ? "Don't have an account?"
              : 'Already have an account?'}
            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'register' : 'login')
                setError('')
              }}
              className="ml-2 font-semibold text-cyan-300 hover:text-cyan-200"
            >
              {authMode === 'login' ? 'Register' : 'Sign in'}
            </button>
          </p>

          <p className="mt-8 text-center text-xs text-slate-600">
            © 2026 LinkSphere
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#080b14] text-white">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-white/10 bg-[#0c101c] p-6 lg:block">
        <div className="mb-12 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400 text-xl font-black text-slate-950">
            L
          </div>
          <span className="text-2xl font-bold tracking-tight">
            Link<span className="text-cyan-400">Sphere</span>
          </span>
        </div>

        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
          Workspace
        </p>
        <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-sm font-medium text-cyan-300">
          <span className="mr-3">▦</span> Dashboard
        </div>
        <div className="mt-3 rounded-xl px-4 py-3 text-sm text-slate-400">
          <span className="mr-3">↗</span> My Links
        </div>

        <div className="absolute bottom-7 left-6 right-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-sm font-semibold">LinkSphere</p>
          <p className="mt-1 text-xs text-slate-500">
            Smart links. Simple sharing.
          </p>
          <div className="mt-4 h-1 rounded-full bg-white/10">
            <div className="h-1 w-2/3 rounded-full bg-cyan-400" />
          </div>
          <p className="mt-2 text-xs text-slate-500">URL workspace</p>
        </div>
      </aside>

      <main className="mx-auto max-w-7xl px-5 py-7 sm:px-8 lg:ml-64 lg:px-10">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Workspace / Overview</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Dashboard<span className="text-cyan-400">.</span>
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Manage your shortened URLs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2">
              <span className="text-xs text-slate-300">
                {user?.name || user?.email || 'LinkSphere user'}
              </span>
            </div>
            <button
              onClick={logout}
              className="rounded-full border border-red-400/20 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-400/10"
            >
              Logout
            </button>
          </div>
        </header>

        {error && (
          <div className="mb-5 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-300">
            {message}
          </div>
        )}

        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-cyan-400/10 to-transparent p-6">
            <p className="text-sm text-slate-400">Total links</p>
            <p className="mt-3 text-4xl font-bold">
              {loadingLinks ? '...' : links.length}
            </p>
            <p className="mt-2 text-xs text-cyan-300">
              Your saved shortened URLs
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <p className="text-sm text-slate-400">Total clicks</p>
            <p className="mt-3 text-4xl font-bold">—</p>
            <p className="mt-2 text-xs text-slate-500">
              Click analytics not provided by current API
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:col-span-2 xl:col-span-1">
            <p className="text-sm text-slate-400">Platform status</p>
            <p className="mt-3 text-2xl font-bold text-emerald-400">
              Connected
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Spring Boot API · Connected
            </p>
          </div>
        </section>

        <section className="mb-8 rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-[#111c2b] to-[#0d1220] p-6 shadow-2xl shadow-cyan-950/10 sm:p-8">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
              Quick action
            </p>
            <h2 className="mt-2 text-2xl font-bold">
              Shorten a long URL
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Turn a long address into a compact, shareable link.
            </p>
          </div>

          <form onSubmit={createLink} className="flex flex-col gap-3 sm:flex-row">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/your-long-url"
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/30 px-5 py-4 text-sm outline-none transition placeholder:text-slate-600 focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={creating}
              className="rounded-xl bg-cyan-400 px-7 py-4 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50"
            >
              {creating ? 'Creating...' : '+ Shorten URL'}
            </button>
          </form>
        </section>

        <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.025]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-6">
            <div>
              <h2 className="text-xl font-bold">Your links</h2>
              <p className="mt-1 text-sm text-slate-500">
                URLs loaded from your account
              </p>
            </div>
            <button
              onClick={() => loadLinks()}
              disabled={loadingLinks}
              className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:border-cyan-400 hover:text-cyan-300 disabled:opacity-50"
            >
              {loadingLinks ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {loadingLinks ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Loading your links...
            </div>
          ) : links.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No links found. Create your first short URL above.
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {links.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <a
                      href={item.shortUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="break-all font-semibold text-cyan-300 hover:text-cyan-200"
                    >
                      {item.shortUrl}
                    </a>
                    <p className="mt-2 break-all text-sm text-slate-500">
                      {item.original}
                    </p>
                    <p className="mt-2 text-xs text-slate-600">
                      {item.clicks == null
                        ? 'Click data unavailable'
                        : `${item.clicks} clicks`}
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <button
                      onClick={() => copyLink(item.shortUrl)}
                      className="rounded-lg border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 hover:border-cyan-400 hover:text-cyan-300"
                    >
                      {copied === item.shortUrl ? 'Copied!' : 'Copy'}
                    </button>
                    <button
                      onClick={() => deleteLink(item.code)}
                      className="rounded-lg border border-red-400/20 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-400/10"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="py-8 text-center text-xs text-slate-600">
          © 2026 LinkSphere. Built with React & Spring Boot.
        </footer>
      </main>
    </div>
  )
}

export default App
