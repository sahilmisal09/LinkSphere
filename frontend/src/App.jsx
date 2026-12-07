
import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Copy,
  ExternalLink,
  FolderKanban,
  Globe2,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
  X,
  Zap,
  Info,
  LockKeyhole,
  RefreshCw,
  Bot,
  MessageCircle,
  Send,
  Minimize2,
} from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import './App.css'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

const navigation = [
  {
    section: 'WORKSPACE',
    items: [
      { label: 'Overview', icon: LayoutDashboard },
      { label: 'My Links', icon: Link2 },
      { label: 'Projects', icon: FolderKanban },
      { label: 'Analytics', icon: BarChart3 },
    ],
  },
  {
    section: 'PREFERENCES',
    items: [
      { label: 'Notifications', icon: Bell },
      { label: 'Settings', icon: Settings },
      { label: 'Help & FAQ', icon: CircleHelp },
      { label: 'Profile', icon: UserRound },
    ],
  },
]

const pageDescriptions = {
  Overview: 'Your workspace at a glance.',
  'My Links': 'Manage, organize and share your shortened URLs.',
  Projects: 'Your project workspace.',
  Analytics: 'Understand how your links perform.',
  Notifications: 'Stay updated on your workspace.',
  Settings: 'Manage your application preferences.',
  'Help & FAQ': 'Find answers and learn how LinkSphere works.',
  Profile: 'Your account information.',
}

function normalizeLink(item) {
  const code =
    item.code ||
    item.shortCode ||
    item.shortUrlCode ||
    item.urlCode ||
    ''

  return {
    ...item,
    code,
    originalUrl:
      item.originalUrl || item.original || item.destinationUrl || '',
    shortUrl:
      item.shortUrl ||
      item.shortenedUrl ||
      (code ? `${window.location.origin}/${code}` : ''),
    createdAt: item.createdAt || item.createdOn || null,
  }
}

function Brand({ compact = false }) {
  return (
    <div className="brand">
      <div className="brand-mark">
        <Link2 size={21} />
      </div>
      {!compact && (
        <div className="brand-copy">
          <span className="brand-name">LinkSphere</span>
          <span className="brand-caption">LINK MANAGEMENT</span>
        </div>
      )}
    </div>
  )
}

function PageHeading({ title, description, children }) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">LINKSPHERE WORKSPACE</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children && <div className="page-heading-actions">{children}</div>}
    </div>
  )
}

function EmptyState({ icon: Icon = Info, title, description }) {
  return (
    <div className="page-empty">
      <div className="empty-icon">
        <Icon size={25} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}

function SidebarContent({
  activePage,
  onNavigate,
  user,
  onLogout,
}) {
  return (
    <>
      <div className="sidebar-brand">
        <Brand />
      </div>

      <div className="workspace-switcher">
        <div className="workspace-avatar">LS</div>
        <div className="workspace-info">
          <strong>My Workspace</strong>
          <span>Personal workspace</span>
        </div>
        <ChevronDown size={16} />
      </div>

      <nav className="sidebar-navigation">
        {navigation.map((group) => (
          <div className="nav-group" key={group.section}>
            <div className="nav-section-label">{group.section}</div>

            {group.items.map((item) => {
              const Icon = item.icon
              const active = activePage === item.label

              return (
                <button
                  type="button"
                  key={item.label}
                  className={`nav-item ${active ? 'active' : ''}`}
                  onClick={() => onNavigate(item.label)}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                  {active && <span className="nav-active-indicator" />}
                </button>
              )
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-plan-card">
          <div className="plan-icon">
            <Sparkles size={17} />
          </div>
          <strong>LinkSphere Free</strong>
          <p>Your personal link workspace.</p>
        </div>

        <button
          type="button"
          className="sidebar-user"
          onClick={() => onNavigate('Profile')}
        >
          <div className="user-avatar">
            {(user?.name || user?.email || 'U')
              .charAt(0)
              .toUpperCase()}
          </div>
          <div className="sidebar-user-info">
            <strong>{user?.name || 'User'}</strong>
            <span>{user?.email || 'Account'}</span>
          </div>
          <ChevronRight size={16} />
        </button>

        <button
          type="button"
          className="logout-button"
          onClick={onLogout}
        >
          <LogOut size={17} />
          <span>Sign out</span>
        </button>
      </div>
    </>
  )
}

function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (mode === 'register' && !name.trim()) {
      setError('Please enter your name.')
      return
    }

    setLoading(true)

    try {
      const endpoint =
        mode === 'login'
          ? '/api/auth/login'
          : '/api/auth/register'

      const payload =
        mode === 'login'
          ? { email: email.trim(), password }
          : { name: name.trim(), email: email.trim(), password }

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          data.message ||
          data.error ||
          'Authentication failed. Please check your details.'
        )
      }

      const token =
        data.token ||
        data.accessToken ||
        data.jwt ||
        data.access_token

      if (!token) {
        throw new Error(
          'Authentication succeeded, but the token was not found in the response.'
        )
      }

      const user =
        data.user ||
        data.userDetails ||
        {
          name: data.name || name || '',
          email: data.email || email,
        }

      onAuthenticated(token, user)
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-background-orb orb-one" />
      <div className="auth-background-orb orb-two" />

      <div className="auth-container">
        <div className="auth-brand">
          <Brand />
        </div>

        <motion.div
          className="auth-card glass-panel"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="auth-icon">
            <Link2 size={25} />
          </div>

          <div className="auth-heading">
            <span className="eyebrow">WELCOME TO LINKSPHERE</span>
            <h1>
              {mode === 'login'
                ? 'Welcome back'
                : 'Create your account'}
            </h1>
            <p>
              {mode === 'login'
                ? 'Sign in to continue to your workspace.'
                : 'Get started with your personal link workspace.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {mode === 'register' && (
              <label>
                Full name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  required
                />
              </label>
            )}

            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                minLength={8}
                required
              />
            </label>

            {error && (
              <div className="notice notice-error">
                <Info size={16} />
                {error}
              </div>
            )}

            <button
              type="submit"
              className="primary-button auth-submit"
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign in'
                  : 'Create account'}
              <ChevronRight size={17} />
            </button>
          </form>

          <div className="auth-switch">
            {mode === 'login'
              ? "Don't have an account?"
              : 'Already have an account?'}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login')
                setError('')
              }}
            >
              {mode === 'login' ? 'Create account' : 'Sign in'}
            </button>
          </div>
        </motion.div>

        <div className="auth-footer">
          <ShieldCheck size={15} />
          Secure account authentication
        </div>
      </div>
    </div>
  )
}

function OverviewPage({
  links,
  loading,
  onNavigate,
  onCreate,
  onCopy,
  message,
}) {
  const recentLinks = links.slice(0, 5)

  return (
    <>
      <PageHeading
        title="Overview"
        description="Welcome back. Here's what's happening in your workspace."
      >
        <button
          type="button"
          className="primary-button"
          onClick={onCreate}
        >
          <Plus size={17} />
          Create link
        </button>
      </PageHeading>

      {message && (
        <div className="notice notice-success">
          <Check size={16} />
          {message}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card glass-panel">
          <div className="stat-card-top">
            <span>Total links</span>
            <div className="stat-icon blue">
              <Link2 size={19} />
            </div>
          </div>
          <strong>{loading ? '...' : links.length}</strong>
          <span className="stat-caption">Links in your account</span>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-card-top">
            <span>Projects</span>
            <div className="stat-icon purple">
              <FolderKanban size={19} />
            </div>
          </div>
          <strong>â€”</strong>
          <span className="stat-caption">Project API not available</span>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-card-top">
            <span>Total clicks</span>
            <div className="stat-icon green">
              <Activity size={19} />
            </div>
          </div>
          <strong>â€”</strong>
          <span className="stat-caption">Click tracking not available</span>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-card-top">
            <span>Account</span>
            <div className="stat-icon orange">
              <ShieldCheck size={19} />
            </div>
          </div>
          <strong>Active</strong>
          <span className="stat-caption">Signed-in session</span>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="content-card glass-panel">
          <div className="section-heading">
            <div>
              <h2>Recent links</h2>
              <p>Your recently created shortened URLs.</p>
            </div>
            <button
              type="button"
              className="text-button"
              onClick={() => onNavigate('My Links')}
            >
              View all <ChevronRight size={15} />
            </button>
          </div>

          {recentLinks.length === 0 ? (
            <EmptyState
              icon={Link2}
              title="No links yet"
              description="Create your first shortened URL to see it here."
            />
          ) : (
            <div className="recent-link-list">
              {recentLinks.map((link) => (
                <div className="recent-link-row" key={link.code || link.originalUrl}>
                  <div className="recent-link-icon">
                    <Globe2 size={17} />
                  </div>
                  <div className="recent-link-details">
                    <strong>{link.code || 'Short link'}</strong>
                    <span>{link.originalUrl}</span>
                  </div>
                  <button
                    type="button"
                    className="icon-button"
                    title="Copy short link"
                    onClick={() => onCopy(link.shortUrl)}
                    disabled={!link.shortUrl}
                  >
                    <Copy size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="content-card glass-panel quick-actions-card">
          <div className="section-heading">
            <div>
              <h2>Quick actions</h2>
              <p>Get things done faster.</p>
            </div>
            <Zap size={19} />
          </div>

          <button
            type="button"
            className="quick-action"
            onClick={onCreate}
          >
            <div className="quick-action-icon blue">
              <Plus size={18} />
            </div>
            <div>
              <strong>Create a short link</strong>
              <span>Turn a long URL into a short one.</span>
            </div>
            <ChevronRight size={17} />
          </button>

          <button
            type="button"
            className="quick-action"
            onClick={() => onNavigate('My Links')}
          >
            <div className="quick-action-icon purple">
              <Link2 size={18} />
            </div>
            <div>
              <strong>Manage your links</strong>
              <span>Search, copy or delete links.</span>
            </div>
            <ChevronRight size={17} />
          </button>

          <button
            type="button"
            className="quick-action"
            onClick={() => onNavigate('Settings')}
          >
            <div className="quick-action-icon green">
              <Settings size={18} />
            </div>
            <div>
              <strong>Account settings</strong>
              <span>View your account preferences.</span>
            </div>
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </>
  )
}

function MyLinksPage({
  links,
  loading,
  search,
  setSearch,
  onCopy,
  onDelete,
  onRefresh,
  onCreate,
}) {
  const visibleLinks = links.filter((link) => {
    const query = search.toLowerCase()
    return (
      link.originalUrl.toLowerCase().includes(query) ||
      String(link.code).toLowerCase().includes(query)
    )
  })

  return (
    <>
      <PageHeading
        title="My Links"
        description="All your shortened URLs in one place."
      >
        <button
          type="button"
          className="primary-button"
          onClick={onCreate}
        >
          <Plus size={17} /> Create link
        </button>
      </PageHeading>

      <div className="content-card glass-panel">
        <div className="section-heading links-toolbar">
          <div>
            <h2>Your URLs</h2>
            <p>{links.length} links in your workspace</p>
          </div>
          <button
            type="button"
            className="secondary-button"
            onClick={onRefresh}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        <div className="search-box">
          <Search size={17} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by URL or short code..."
          />
          {search && (
            <button
              type="button"
              className="icon-button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {loading ? (
          <EmptyState
            icon={RefreshCw}
            title="Loading your links"
            description="Please wait while we fetch your URLs."
          />
        ) : visibleLinks.length === 0 ? (
          <EmptyState
            icon={Link2}
            title={search ? 'No matching links' : 'No links created yet'}
            description={
              search
                ? 'Try another search term.'
                : 'Create your first short link to get started.'
            }
          />
        ) : (
          <div className="links-table-wrap">
            <table className="links-table">
              <thead>
                <tr>
                  <th>SHORT LINK</th>
                  <th>DESTINATION</th>
                  <th>CREATED</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {visibleLinks.map((link) => (
                  <tr key={link.code || link.originalUrl}>
                    <td>
                      <div className="table-short-link">
                        <Link2 size={15} />
                        <span>{link.code || 'â€”'}</span>
                      </div>
                    </td>
                    <td>
                      <span className="table-destination">
                        {link.originalUrl || 'â€”'}
                      </span>
                    </td>
                    <td>
                      {link.createdAt
                        ? new Date(link.createdAt).toLocaleDateString()
                        : 'â€”'}
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-button"
                          title="Copy link"
                          onClick={() => onCopy(link.shortUrl)}
                          disabled={!link.shortUrl}
                        >
                          <Copy size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-button danger"
                          title="Delete link"
                          onClick={() => onDelete(link.code)}
                          disabled={!link.code}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}

function ProjectsPage() {
  return (
    <>
      <PageHeading
        title="Projects"
        description="Organize your links into separate projects."
      />
      <div className="content-card glass-panel">
        <EmptyState
          icon={FolderKanban}
          title="Project management is coming later"
          description="Your current backend does not expose project creation or project management APIs. This section is ready for future integration."
        />
        <div className="feature-note">
          <Info size={17} />
          <span>
            No sample projects are shown because project data is not connected yet.
          </span>
        </div>
      </div>
    </>
  )
}

function AnalyticsPage() {
  return (
    <>
      <PageHeading
        title="Analytics"
        description="Track engagement and understand your link performance."
      />
      <div className="stats-grid">
        <div className="stat-card glass-panel">
          <div className="stat-card-top">
            <span>Total clicks</span>
            <Activity size={19} />
          </div>
          <strong>â€”</strong>
          <span className="stat-caption">Not available from current API</span>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-card-top">
            <span>Unique visitors</span>
            <UserRound size={19} />
          </div>
          <strong>â€”</strong>
          <span className="stat-caption">Not available from current API</span>
        </div>
      </div>
      <div className="content-card glass-panel">
        <EmptyState
          icon={BarChart3}
          title="Analytics data is not connected"
          description="The current backend does not provide click-tracking or analytics endpoints. Real charts will appear here once those APIs are implemented."
        />
      </div>
    </>
  )
}

function NotificationsPage() {
  return (
    <>
      <PageHeading
        title="Notifications"
        description="Updates and activity related to your account."
      />
      <div className="content-card glass-panel">
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="There is no notification service connected to the current backend yet."
        />
      </div>
    </>
  )
}

function SettingsPage({ user }) {
  return (
    <>
      <PageHeading
        title="Settings"
        description="Review your account and application settings."
      />

      <div className="settings-layout">
        <div className="content-card glass-panel">
          <div className="section-heading">
            <div>
              <h2>Account information</h2>
              <p>Your currently signed-in account.</p>
            </div>
            <UserRound size={20} />
          </div>

          <div className="setting-row">
            <div>
              <strong>Name</strong>
              <span>{user?.name || 'Not provided'}</span>
            </div>
            <LockKeyhole size={17} />
          </div>

          <div className="setting-row">
            <div>
              <strong>Email address</strong>
              <span>{user?.email || 'Not available'}</span>
            </div>
            <LockKeyhole size={17} />
          </div>
        </div>

        <div className="content-card glass-panel">
          <div className="section-heading">
            <div>
              <h2>Security</h2>
              <p>Authentication and account protection.</p>
            </div>
            <ShieldCheck size={20} />
          </div>

          <div className="setting-row">
            <div>
              <strong>Authentication</strong>
              <span>JWT-based session</span>
            </div>
            <span className="status-pill">Enabled</span>
          </div>

          <div className="feature-note">
            <Info size={17} />
            <span>
              Profile editing and password changes require additional backend API support.
            </span>
          </div>
        </div>
      </div>
    </>
  )
}

function HelpPage() {
  const faqs = [
    {
      question: 'How do I create a short link?',
      answer:
        'Open Overview or My Links, select Create link, enter your original URL and submit it. Your shortened URL will appear in your link list.',
    },
    {
      question: 'How do I copy a short link?',
      answer:
        'Open My Links and select the copy icon next to the link you want to share.',
    },
    {
      question: 'Can I delete a shortened URL?',
      answer:
        'Yes. Open My Links and select the delete icon next to the URL. You will be asked to confirm before deletion.',
    },
    {
      question: 'Why is Analytics empty?',
      answer:
        'The current backend does not expose click-tracking or analytics endpoints. Analytics will need backend implementation before real statistics can be displayed.',
    },
    {
      question: 'Can I organize links into projects?',
      answer:
        'Project management is not connected to the current backend yet. The Projects page is a placeholder for future API integration.',
    },
  ]

  const [openIndex, setOpenIndex] = useState(0)

  return (
    <>
      <PageHeading
        title="Help & FAQ"
        description="Answers to common questions about LinkSphere."
      />

      <div className="content-card glass-panel faq-container">
        <div className="section-heading">
          <div>
            <h2>Frequently asked questions</h2>
            <p>Quick answers to help you use LinkSphere.</p>
          </div>
          <CircleHelp size={21} />
        </div>

        {faqs.map((faq, index) => (
          <div className="faq-item" key={faq.question}>
            <button
              type="button"
              className="faq-question"
              onClick={() =>
                setOpenIndex(openIndex === index ? -1 : index)
              }
              aria-expanded={openIndex === index}
            >
              <span>{faq.question}</span>
              <ChevronDown
                size={18}
                className={openIndex === index ? 'rotated' : ''}
              />
            </button>

            <AnimatePresence initial={false}>
              {openIndex === index && (
                <motion.div
                  className="faq-answer"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                >
                  <p>{faq.answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </>
  )
}

function ProfilePage({ user }) {
  const initial = (user?.name || user?.email || 'U')
    .charAt(0)
    .toUpperCase()

  return (
    <>
      <PageHeading
        title="Profile"
        description="Your LinkSphere account details."
      />

      <div className="profile-card content-card glass-panel">
        <div className="profile-cover" />
        <div className="profile-details">
          <div className="profile-avatar">{initial}</div>
          <h2>{user?.name || 'LinkSphere User'}</h2>
          <p>{user?.email || 'Email not available'}</p>
          <span className="status-pill">Active account</span>
        </div>

        <div className="profile-information">
          <div>
            <span>Full name</span>
            <strong>{user?.name || 'Not provided'}</strong>
          </div>
          <div>
            <span>Email address</span>
            <strong>{user?.email || 'Not available'}</strong>
          </div>
          <div>
            <span>Account type</span>
            <strong>Personal workspace</strong>
          </div>
        </div>

        <div className="feature-note">
          <Info size={17} />
          <span>
            Profile details are currently read-only. Editing requires a profile update API.
          </span>
        </div>
      </div>
    </>
  )
}

function SphereAIChat() {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: "Hi! I'm Sphere AI, your LinkSphere demo assistant. How can I help you today?",
    },
  ])

  function getReply(message) {
    const text = message.toLowerCase().trim()

    if (
      text.includes('create') ||
      text.includes('short link') ||
      text.includes('shorten')
    ) {
      return 'To create a short link, open Overview or My Links and click the Create link button. Enter your original URL and submit it. Your shortened URL will then appear in My Links.'
    }

    if (text.includes('copy') || text.includes('share')) {
      return 'Open My Links and click the copy icon next to the short URL. You can then paste and share that link.'
    }

    if (text.includes('delete') || text.includes('remove')) {
      return 'Go to My Links and click the delete icon beside the URL you want to remove. Confirm your choice when prompted.'
    }

    if (text.includes('analytics') || text.includes('click')) {
      return 'The Analytics page is currently a placeholder. Click tracking and analytics APIs are not connected to this version of LinkSphere yet.'
    }

    if (text.includes('project')) {
      return 'The Projects page is prepared for future development. Project management APIs are not connected yet.'
    }

    if (
      text.includes('login') ||
      text.includes('sign in') ||
      text.includes('account') ||
      text.includes('register')
    ) {
      return 'You can create an account using the Create account option on the login page. If you already have an account, enter your email and password to sign in.'
    }

    if (
      text.includes('password') ||
      text.includes('security') ||
      text.includes('jwt')
    ) {
      return 'LinkSphere uses JWT-based authentication for protected API requests. You can review your account and security information in Settings.'
    }

    if (text.includes('setting') || text.includes('profile')) {
      return 'Open Settings to review your account information and security status. Visit Profile to see your account details.'
    }

    if (
      text.includes('hello') ||
      text.includes('hi') ||
      text.includes('hey')
    ) {
      return 'Hello! Welcome to LinkSphere. You can ask me about creating, managing, copying or deleting short links.'
    }

    if (text.includes('thank')) {
      return "You're welcome! Feel free to ask another question about LinkSphere."
    }

    if (text.includes('help') || text.includes('what can you do')) {
      return 'I can help with basic LinkSphere questions, including creating short links, managing URLs, copying links, account access, settings and current feature availability.'
    }

    return "I'm currently a basic demo assistant, so I can answer predefined questions about LinkSphere. Try asking about creating a short link, copying a URL, deleting a link, Analytics or Settings."
  }

  function sendMessage(message = input) {
    const cleanMessage = message.trim()

    if (!cleanMessage) return

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: cleanMessage,
    }

    const botMessage = {
      id: Date.now() + 1,
      sender: 'bot',
      text: getReply(cleanMessage),
    }

    setMessages((current) => [
      ...current,
      userMessage,
      botMessage,
    ])

    setInput('')
  }

  function clearChat() {
    setMessages([
      {
        id: Date.now(),
        sender: 'bot',
        text: "Chat cleared! I'm ready to help you with LinkSphere.",
      },
    ])
  }

  const quickPrompts = [
    'How do I create a short link?',
    'How can I copy a link?',
    'Why is Analytics empty?',
  ]

  return (
    <div className="sphere-ai">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="sphere-chat-window glass-panel"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.2 }}
          >
            <div className="sphere-chat-header">
              <div className="sphere-chat-brand">
                <div className="sphere-bot-avatar">
                  <Bot size={20} />
                </div>

                <div>
                  <strong>Sphere AI</strong>
                  <span>
                    <i /> Demo Assistant
                  </span>
                </div>
              </div>

              <div className="sphere-chat-actions">
                <button
                  type="button"
                  title="Clear chat"
                  onClick={clearChat}
                >
                  <RefreshCw size={16} />
                </button>

                <button
                  type="button"
                  title="Minimize chat"
                  onClick={() => setIsOpen(false)}
                >
                  <Minimize2 size={17} />
                </button>
              </div>
            </div>

            <div className="sphere-chat-messages">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`sphere-message-row ${message.sender}`}
                >
                  {message.sender === 'bot' && (
                    <div className="sphere-message-avatar">
                      <Bot size={15} />
                    </div>
                  )}

                  <div className="sphere-message-bubble">
                    {message.text}
                  </div>
                </div>
              ))}
            </div>

            {messages.length === 1 && (
              <div className="sphere-quick-prompts">
                <span>TRY ASKING</span>

                {quickPrompts.map((prompt) => (
                  <button
                    type="button"
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            <form
              className="sphere-chat-input"
              onSubmit={(event) => {
                event.preventDefault()
                sendMessage()
              }}
            >
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask something..."
                aria-label="Type your message"
              />

              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
              >
                <Send size={17} />
              </button>
            </form>

            <div className="sphere-chat-disclaimer">
              Demo assistant Â· Uses predefined responses
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        className="sphere-chat-toggle"
        onClick={() => setIsOpen((current) => !current)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label={isOpen ? 'Close Sphere AI' : 'Open Sphere AI'}
      >
        {isOpen ? <X size={23} /> : <MessageCircle size={23} />}
        {!isOpen && <span className="sphere-chat-pulse" />}
      </motion.button>
    </div>
  )
}

export default function App() {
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

  const [links, setLinks] = useState([])
  const [loading, setLoading] = useState(false)
  const [activePage, setActivePage] = useState('Overview')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const totalLinks = useMemo(() => links.length, [links])

  function saveSession(newToken, newUser) {
    localStorage.setItem('linksphere_token', newToken)
    localStorage.setItem('linksphere_user', JSON.stringify(newUser))
    setToken(newToken)
    setUser(newUser)
    setActivePage('Overview')
  }

  function logout() {
    localStorage.removeItem('linksphere_token')
    localStorage.removeItem('linksphere_user')
    setToken('')
    setUser(null)
    setLinks([])
    setActivePage('Overview')
    setMobileMenuOpen(false)
  }

  async function apiRequest(path, options = {}) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    })

    const data = await response.json().catch(() => null)

    if (response.status === 401 || response.status === 403) {
      logout()
      throw new Error('Your session has expired. Please sign in again.')
    }

    if (!response.ok) {
      throw new Error(
        data?.message || data?.error || 'The request could not be completed.'
      )
    }

    return data
  }

  async function loadLinks() {
    if (!token) return

    setLoading(true)
    setError('')

    try {
      const data = await apiRequest('/api/urls')
      const items = Array.isArray(data)
        ? data
        : data?.content || data?.urls || data?.data || []

      setLinks(items.map(normalizeLink))
    } catch (err) {
      setError(err.message || 'Unable to load your links.')
    } finally {
      setLoading(false)
    }
  }

  async function createLink() {
    const url = window.prompt('Enter the original URL:')

    if (!url || !url.trim()) return

    try {
      setError('')
      setMessage('')

      const data = await apiRequest('/api/urls', {
        method: 'POST',
        body: JSON.stringify({ originalUrl: url.trim() }),
      })

      const created = normalizeLink(data?.data || data)
      setLinks((current) => [
        created,
        ...current.filter((item) => item.code !== created.code),
      ])

      setMessage('Your short link was created successfully.')
      setActivePage('My Links')
    } catch (err) {
      setError(err.message || 'Unable to create the link.')
    }
  }

  async function copyLink(shortUrl) {
    if (!shortUrl) {
      setError('Short URL is not available for copying.')
      return
    }

    try {
      await navigator.clipboard.writeText(shortUrl)
      setMessage('Short link copied to clipboard.')
      setError('')
    } catch {
      setError('Could not copy the link. Please copy it manually.')
    }
  }

  async function deleteLink(code) {
    if (!code) return

    const confirmed = window.confirm(
      'Are you sure you want to delete this shortened URL?'
    )

    if (!confirmed) return

    try {
      await apiRequest(`/api/urls/${encodeURIComponent(code)}`, {
        method: 'DELETE',
      })

      setLinks((current) =>
        current.filter((link) => link.code !== code)
      )
      setMessage('Link deleted successfully.')
      setError('')
    } catch (err) {
      setError(err.message || 'Unable to delete the link.')
    }
  }

  function navigate(page) {
    setActivePage(page)
    setMobileMenuOpen(false)
    setMessage('')
    setError('')
  }

  useEffect(() => {
    if (token) loadLinks()
  }, [token])

  useEffect(() => {
    if (!message) return
    const timeout = window.setTimeout(() => setMessage(''), 3500)
    return () => window.clearTimeout(timeout)
  }, [message])

  const pageProps = {
    links,
    loading,
    search,
    setSearch,
    onCopy: copyLink,
    onDelete: deleteLink,
    onRefresh: loadLinks,
    onCreate: createLink,
    onNavigate: navigate,
    message,
  }

  function renderPage() {
    switch (activePage) {
      case 'My Links':
        return <MyLinksPage {...pageProps} />

      case 'Projects':
        return <ProjectsPage />

      case 'Analytics':
        return <AnalyticsPage />

      case 'Notifications':
        return <NotificationsPage />

      case 'Settings':
        return <SettingsPage user={user} />

      case 'Help & FAQ':
        return <HelpPage />

      case 'Profile':
        return <ProfilePage user={user} />

      default:
        return (
          <OverviewPage
            links={links}
            loading={loading}
            onNavigate={navigate}
            onCreate={createLink}
            onCopy={copyLink}
            message={message}
          />
        )
    }
  }

  if (!token) {
    return <AuthScreen onAuthenticated={saveSession} />
  }

  return (
    <div className="app-shell">
      {mobileMenuOpen && (
        <button
          type="button"
          className="mobile-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside className={`sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <SidebarContent
          activePage={activePage}
          onNavigate={navigate}
          user={user}
          onLogout={logout}
        />
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>

            <div className="breadcrumb">
              <span>Workspace</span>
              <ChevronRight size={14} />
              <strong>{activePage}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <div className="topbar-status">
              <span className="status-dot" />
              Session active
            </div>

            <button
              type="button"
              className="topbar-profile"
              onClick={() => navigate('Profile')}
              title="Open profile"
            >
              {(user?.name || user?.email || 'U')
                .charAt(0)
                .toUpperCase()}
            </button>
          </div>
        </header>

        <div className="page-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              className="page-transition"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.18 }}
            >
              {error && (
                <div className="notice notice-error global-notice">
                  <Info size={16} />
                  <span>{error}</span>
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => setError('')}
                    aria-label="Dismiss error"
                  >
                    <X size={15} />
                  </button>
                </div>
              )}

              {renderPage()}
            </motion.div>
          </AnimatePresence>

          <footer className="app-footer">
            <span>Â© {new Date().getFullYear()} LinkSphere</span>
            <span>Built for simpler link management</span>
          </footer>
        </div>
      </main>
      <SphereAIChat />
    </div>
  )
}