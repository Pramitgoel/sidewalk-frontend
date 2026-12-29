import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { createClient } from '@supabase/supabase-js'
import './App.css'
import './fixes.css'
import norrisImage from '../assets/norris.png'
import muddImage from '../assets/mudd.png'
import lisasCafeImage from '../assets/lisas-cafe.png'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const supabase = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ? createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY) : null
const fallbackProfiles = [
  { id: 'maya', firstName: 'Maya', lastName: 'Chen', major: 'Computer Science', graduationYear: '2026', availability: 'Free this week', interests: ['Algorithms', 'Running'], profilePicture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=700&q=84', bio: 'Always up for a lakefill walk, a new cafe, or a playlist swap.' },
  { id: 'ethan', firstName: 'Ethan', lastName: 'Brooks', major: 'Economics', graduationYear: '2027', availability: 'Weekday evenings', interests: ['Markets', 'Basketball'], profilePicture: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&q=84', bio: 'Looking for good conversations and campus activities.' },
  { id: 'priya', firstName: 'Priya', lastName: 'Shah', major: 'Biology', graduationYear: '2026', availability: 'Flexible', interests: ['Pre-med', 'Coffee'], profilePicture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=84', bio: 'Happy to meet for coffee or a study session.' },
  { id: 'daniel', firstName: 'Daniel', lastName: 'Park', major: 'Mechanical Engineering', graduationYear: '2027', availability: 'This weekend', interests: ['Design', 'Intramurals'], profilePicture: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=700&q=84', bio: 'Always interested in design, sports, and campus life.' },
  { id: 'emma', firstName: 'Emma', lastName: 'Lewis', major: 'Psychology', graduationYear: '2026', availability: 'Afternoons', interests: ['Mental health', 'Yoga'], profilePicture: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=700&q=84', bio: 'Interested in wellness, yoga, and thoughtful conversations.' },
  { id: 'kevin', firstName: 'Kevin', lastName: 'Liu', major: 'Data Science', graduationYear: '2027', availability: 'Evenings', interests: ['AI/ML', 'Study groups'], profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=84', bio: 'Looking for study groups and side-project collaborators.' },
  { id: 'sofia', firstName: 'Sofia', lastName: 'Ramos', major: 'Political Science', graduationYear: '2026', availability: 'This week', interests: ['Policy', 'Campus events'], profilePicture: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=700&q=84', bio: 'I enjoy campus events and meeting people across Northwestern.' },
  { id: 'jack', firstName: 'Jack', lastName: 'Miller', major: 'Bienen Music', graduationYear: '2027', availability: 'Flexible', interests: ['Music', 'Coffee'], profilePicture: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=700&q=84', bio: 'Music, coffee, and finding a good campus rhythm.' },
]
const AuthContext = createContext(null)
const useAuth = () => useContext(AuthContext)
function AuthProvider({ children }) { const [session, setSession] = useState(null); useEffect(() => { if (!supabase) return undefined; supabase.auth.getSession().then(({ data }) => setSession(data.session)); const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next)); return () => listener.subscription.unsubscribe() }, []); return <AuthContext.Provider value={useMemo(() => ({ session, user: session?.user || null, supabase }), [session])}>{children}</AuthContext.Provider> }
function apiFetch(path, options = {}, session) { const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }; if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`; return fetch(`${API_URL}${path}`, { ...options, headers }) }
const fullName = p => `${p.firstName || ''} ${p.lastName || ''}`.trim()
const profileImage = profile => profile.profilePicture || ''
const profileInitial = profile => (profile.firstName || fullName(profile) || '?').trim().charAt(0).toUpperCase()
const sampleProfile = profile => fallbackProfiles.find(item => fullName(item) === fullName(profile))
const profileSaveKey = profile => sampleProfile(profile)?.id || profile.id
const isSavedProfile = (saved, profile) => saved.includes(profile.id) || saved.includes(profileSaveKey(profile))
const interestOptions = ['Playlists', 'Concerts', 'Guitar', 'Piano', 'Music production', 'Coffee', 'Cooking', 'Baking', 'Restaurants', 'Brunch', 'Gym', 'Running', 'Sports', 'Volleyball', 'Yoga', 'Hiking', 'Coding', 'Technology', 'Side projects', 'Travel', 'Exploring Chicago', 'Study groups', 'Research', 'Volunteering']
const availabilityOptions = ['Free after class', 'Weekday evenings', 'Evenings', 'Weekends', 'This weekend', 'Afternoons', 'Mornings', 'Flexible']
function NavBar() { return <header className="topbar"><Link className="logo" to="/"><span className="logo-mark" />Sidewalk</Link><nav className="nav"><NavLink to="/discover">Explore</NavLink><NavLink to="/account">Account</NavLink></nav></header> }
function Footer() { return <footer className="footer">Sidewalk · Made for finding your people at Northwestern</footer> }
function ProfilePhoto({ profile }) { const [failed, setFailed] = useState(false); const name = fullName(profile); if (!profileImage(profile) || failed) return <div className="person-photo person-placeholder" aria-label={`${name}'s profile initial`}>{profileInitial(profile)}</div>; return <img className="person-photo" src={profileImage(profile)} alt={`Portrait of ${name}`} onError={() => setFailed(true)} /> }
function StudentCard({ profile, saved, onSave }) { const name = fullName(profile); const navigate = useNavigate(); return <article className="person-card" onClick={() => navigate(`/profile/${profile.id}`)} role="link" tabIndex="0" onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') navigate(`/profile/${profile.id}`) }}><button className={`save ${saved ? 'saved' : ''}`} onClick={e => { e.stopPropagation(); onSave(profile) }} aria-label={`${saved ? 'Remove' : 'Save'} ${name}`}>{saved ? '♥' : '♡'}</button><ProfilePhoto profile={profile} /><div className="person-body"><h3>{name}</h3><p>{profile.major}<br />Class of {profile.graduationYear}</p><span className="availability"><i />{profile.availability || 'Flexible'}</span><div className="tags">{(profile.interests || []).map(tag => <span className="tag" key={tag}>{tag}</span>)}</div><span className="contact-link">View profile</span></div></article> }
function CampusPlaces() { return <section className="places"><div className="section-heading"><h2>Explore by campus place</h2></div><div className="place-grid"><div className="place-card"><img src={norrisImage} alt="Norris University Center" /><h3>Norris</h3></div><div className="place-card"><img src="https://images.unsplash.com/photo-1713055591795-562cd7d14e10?auto=format&fit=crop&w=900&q=82" alt="Northwestern campus by the lake" /><h3>The Lakefill</h3></div><div className="place-card"><img src={muddImage} alt="Mudd Library" /><h3>Mudd Library</h3></div><div className="place-card"><img src={lisasCafeImage} alt="Lisa's Cafe" /><h3>Lisa's Cafe</h3></div></div></section> }
function useProfiles() { const { session } = useAuth(); const [profiles, setProfiles] = useState(fallbackProfiles); const [loading, setLoading] = useState(true); useEffect(() => { let alive = true; apiFetch('/users/profiles', {}, session).then(r => r.ok ? r.json() : []).then(data => { if (alive && Array.isArray(data) && data.length) { const merged = new Map(fallbackProfiles.map(profile => [fullName(profile), profile])); data.forEach(profile => { const sample = sampleProfile(profile); merged.set(fullName(profile), { ...sample, ...profile, profilePicture: profile.profilePicture || sample?.profilePicture || '' }) }); setProfiles([...merged.values()]) } }).catch(() => {}).finally(() => alive && setLoading(false)); return () => { alive = false } }, [session]); return { profiles, loading } }
function HomePage() { const { profiles } = useProfiles(); const navigate = useNavigate(); const [kind, setKind] = useState('all'); const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem('sidewalk-saved') || '[]')); const updateSaved = profile => { const key = profileSaveKey(profile); const next = isSavedProfile(saved, profile) ? saved.filter(id => id !== profile.id && id !== key) : [...saved, key]; setSaved(next); localStorage.setItem('sidewalk-saved', JSON.stringify(next)) }; const shown = kind === 'all' ? profiles : profiles.filter(p => (p.interests || []).some(i => i.toLowerCase().includes(kind.toLowerCase()))); return <main className="home"><div className="home-main"><h1 className="home-title">Find Northwestern students to study, play, and explore campus with.</h1><p className="home-subtitle">A student directory for study partners, coffee chats, intramurals, and more.</p><div className="search-control"><label className="search-field"><span>♧</span><div><small>I'm looking for</small><select value={kind} onChange={e => setKind(e.target.value)} aria-label="What are you looking for?"><option value="all">Anything</option><option value="study">Study partner</option><option value="coffee">Coffee chat</option><option value="sports">Intramural teammate</option></select></div></label><div className="search-field"><span>⌖</span><div><small>Around</small><strong>On campus</strong></div></div><div className="search-field"><span>◷</span><div><small>When</small><strong>This week</strong></div></div><button className="search-button" onClick={() => navigate('/discover')}>⌕&nbsp; Search</button></div><div className="section-heading"><div><h2>A few people you could meet</h2><p>Study partners, teammates, coffee-chat buddies, and many more.</p></div><Link className="explore-link" to="/discover">Explore everyone ↗</Link></div><div className="people-grid">{shown.slice(0, 4).map(profile => <StudentCard key={profile.id} profile={profile} saved={isSavedProfile(saved, profile)} onSave={updateSaved} />)}</div></div><CampusPlaces /></main> }
function DiscoverPage() { const { profiles, loading } = useProfiles(); const [query, setQuery] = useState(''); const [interest, setInterest] = useState('all'); const [major, setMajor] = useState('all'); const [year, setYear] = useState('all'); const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem('sidewalk-saved') || '[]')); const updateSaved = p => { const key = profileSaveKey(p); const next = isSavedProfile(saved, p) ? saved.filter(id => id !== p.id && id !== key) : [...saved, key]; setSaved(next); localStorage.setItem('sidewalk-saved', JSON.stringify(next)) }; const filtered = profiles.filter(p => { const text = `${fullName(p)} ${p.major} ${(p.interests || []).join(' ')}`.toLowerCase(); return text.includes(query.toLowerCase()) && (interest === 'all' || (p.interests || []).some(i => i.toLowerCase().includes(interest.toLowerCase()))) && (major === 'all' || p.major === major) && (year === 'all' || String(p.graduationYear) === year) }); return <main className="discover-page"><div className="discover-header"><h1>People to meet.</h1><p>Search by major, interest, or the kind of plan you want to make this week.</p></div><div className="discover-layout"><aside className="filters"><h2>Refine results</h2><label>What are you looking for<select value={interest} onChange={e => setInterest(e.target.value)}><option value="all">Anything</option><option value="coffee">Coffee</option><option value="coding">Coding</option><option value="sports">Sports</option></select></label><label>Major<select value={major} onChange={e => setMajor(e.target.value)}><option value="all">All majors</option>{[...new Set(profiles.map(p => p.major))].map(value => <option key={value}>{value}</option>)}</select></label><label>Class year<select value={year} onChange={e => setYear(e.target.value)}><option value="all">Any year</option>{[...new Set(profiles.map(p => String(p.graduationYear)))].map(value => <option key={value} value={value}>Class of {value}</option>)}</select></label></aside><div><label className="search-inline">⌕<input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search names, interests, or majors" /></label>{loading && <p className="muted">Loading profiles…</p>}<div className="people-grid discover-grid">{filtered.map(profile => <StudentCard key={profile.id} profile={profile} saved={isSavedProfile(saved, profile)} onSave={updateSaved} />)}</div>{!loading && !filtered.length && <p className="muted">No students match those filters yet.</p>}</div></div></main> }
function AccountPage() {
  const { user, supabase: client } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState('login')
  const [accountTab, setAccountTab] = useState('profile')
  const [message, setMessage] = useState('')
  const { profiles } = useProfiles()
  const ownProfile = user ? profiles.find(profile => profile.authUserId === user.id) : null
  const [saved] = useState(() => JSON.parse(localStorage.getItem('sidewalk-saved') || '[]'))
  const savedProfiles = profiles.filter(p => isSavedProfile(saved, p))

  const submitAuth = async e => {
    e.preventDefault()
    if (!client) {
      setMessage('Add the Supabase frontend environment variables to enable login.')
      return
    }
    const result = mode === 'login'
      ? await client.auth.signInWithPassword({ email, password })
      : await client.auth.signUp({ email, password })
    setMessage(result.error ? result.error.message : mode === 'login'
      ? 'You are signed in.'
      : 'Account created. You can now log in with your password.')
  }

  const savedPanel = <section className="account-panel">
    <div className="account-card">
      <div className="account-label">Saved people</div>
      <h2>People you want to meet</h2>
      <p>Saved profiles stay available on this device.</p>
      <div className="saved-list">
        {savedProfiles.length ? savedProfiles.map(p => <div className="saved-person" key={p.id}>
          {profileImage(p) ? <img src={profileImage(p)} alt={`Portrait of ${fullName(p)}`} /> : <div className="saved-placeholder">{profileInitial(p)}</div>}
          <div><h3>{fullName(p)}</h3><p>{p.major}</p></div>
        </div>) : <p className="muted">Save a person from Explore and they will appear here.</p>}
      </div>
    </div>
  </section>

  const profilePanel = <section className="account-panel">
    {user ? <div className="account-grid">
      <div className="account-card">
        <div className="account-label">Signed in</div>
        <h2>{user.email}</h2>
        <p>Your account details and saved profiles stay available on this device.</p>
        <div className="account-actions">
          <Link className="button" to="/profile">{ownProfile ? 'Edit profile' : 'Create profile'}</Link>
          <button className="button light" onClick={() => client?.auth.signOut()}>Log out</button>
        </div>
      </div>
      <div className="account-card profile-preview-card">
        <div className="account-label">Your profile</div>
        <h2>{ownProfile ? fullName(ownProfile) : 'No profile yet'}</h2>
        <p>{ownProfile ? 'Update your profile details whenever you want.' : 'Complete your profile so classmates can find you through shared interests and availability.'}</p>
        <Link className="button light" to="/discover">Browse students</Link>
      </div>
    </div> : <div className="account-card">
      <div className="account-label">{mode === 'login' ? 'Log in' : 'Create account'}</div>
      <h2>You're browsing as a guest</h2>
      <p>{mode === 'login' ? 'Log in with your email and password to create a profile or save people.' : 'Choose an email and password to create your Sidewalk account.'}</p>
      <form className="account-actions" onSubmit={submitAuth}>
        <input className="login-email" value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="Email" required />
        <input className="login-email" value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="Password (6+ characters)" minLength="6" required />
        <button className="button" type="submit">{mode === 'login' ? 'Log in' : 'Create account'}</button>
      </form>
      <button className="text-button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMessage('') }}>{mode === 'login' ? 'First time here? Create an account' : 'Already have an account? Log in'}</button>
      {message && <p className="form-message">{message}</p>}
    </div>}
  </section>

  return <main className="account-page">
    <h1>Make campus feel more familiar.</h1>
    <p>Explore is public. Create an account only when you want to make and save your own profile.</p>
    <div className="account-tabs" role="tablist" aria-label="Account sections">
      <button className={`account-tab ${accountTab === 'profile' ? 'active' : ''}`} onClick={() => setAccountTab('profile')} role="tab" aria-selected={accountTab === 'profile'}>Profile</button>
      <button className={`account-tab ${accountTab === 'saved' ? 'active' : ''}`} onClick={() => setAccountTab('saved')} role="tab" aria-selected={accountTab === 'saved'}>Saved</button>
    </div>
    {accountTab === 'profile' ? profilePanel : savedPanel}
  </main>
}
function ProfilePage() {
  const { user, session } = useAuth()
  const navigate = useNavigate()
  const { profiles, loading } = useProfiles()
  const existingProfile = user ? profiles.find(profile => profile.authUserId === user.id) : null
  const [form, setForm] = useState({ firstName: '', lastName: '', bio: '', major: '', graduationYear: '', availability: '', interests: [] })
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!existingProfile) return
    setForm({
      firstName: existingProfile.firstName || '',
      lastName: existingProfile.lastName || '',
      bio: existingProfile.bio || '',
      major: existingProfile.major || '',
      graduationYear: existingProfile.graduationYear || '',
      availability: existingProfile.availability || '',
      interests: existingProfile.interests || [],
    })
  }, [existingProfile])

  if (!user) return <main className="account-page"><h1>Log in to create your profile.</h1><Link className="button" to="/account">Go to account</Link></main>

  const toggleInterest = interest => setForm(current => ({ ...current, interests: current.interests.includes(interest) ? current.interests.filter(item => item !== interest) : [...current.interests, interest] }))
  const submit = async e => {
    e.preventDefault()
    const response = await apiFetch(existingProfile ? `/users/${existingProfile.id}` : '/users', { method: existingProfile ? 'PUT' : 'POST', body: JSON.stringify(form) }, session)
    const data = await response.json().catch(() => ({}))
    setMessage(response.ok ? 'Profile saved.' : data.error || 'Could not save profile.')
    if (response.ok) navigate('/discover')
  }

  return <main className="edit-page">
    <h1>{existingProfile ? 'Edit your profile.' : 'Create your profile.'}</h1>
    <p>{existingProfile ? 'Keep your details current so other Wildcats know what you are into.' : 'Share a few details so other Wildcats know what you are into.'}</p>
    {loading && <p className="muted">Loading your profile…</p>}
    <form className="edit-form" onSubmit={submit}>
      {[['firstName', 'First name'], ['lastName', 'Last name'], ['major', 'Major'], ['graduationYear', 'Graduation year']].map(([key, label]) => <label key={key}>{label}<input required value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} /></label>)}
      <label>Availability<select required value={form.availability} onChange={e => setForm({ ...form, availability: e.target.value })}><option value="">Choose one</option>{availabilityOptions.map(option => <option key={option}>{option}</option>)}</select></label>
      <label className="full">About you<textarea required value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} /></label>
      <fieldset className="interest-picker full"><legend>Interests</legend><p>Choose as many as you want so people can find you through the filters.</p><div className="interest-choice-grid">{interestOptions.map(interest => <button className={`interest-choice ${form.interests.includes(interest) ? 'selected' : ''}`} type="button" key={interest} onClick={() => toggleInterest(interest)}>{interest}</button>)}</div></fieldset>
      <div className="edit-actions"><button className="button" type="submit">Save changes</button><Link className="button light" to="/account">Cancel</Link></div>
    </form>
    {message && <p className="form-message">{message}</p>}
  </main>
}
function ProfileDetailPage() {
  const { id } = useParams()
  const { profiles, loading } = useProfiles()
  const profile = profiles.find(item => String(item.id) === String(id)) || fallbackProfiles.find(item => String(item.id) === String(id))
  const name = profile ? fullName(profile) : ''
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem('sidewalk-saved') || '[]'))
  if (loading && !profile) return <main className="profile-detail-page"><p className="muted">Loading profile…</p></main>
  if (!profile) return <main className="profile-detail-page"><h1>Profile not found.</h1><Link className="button" to="/discover">Back to Explore</Link></main>
  const isSaved = isSavedProfile(saved, profile)
  const saveKey = profileSaveKey(profile)
  const toggleSaved = () => { const next = isSaved ? saved.filter(item => item !== profile.id && item !== saveKey) : [...saved, saveKey]; setSaved(next); localStorage.setItem('sidewalk-saved', JSON.stringify(next)) }
  return <main className="profile-detail-page">
    <Link className="back-link" to="/discover">← Back to Explore</Link>
    <article className="profile-detail-card">
      <div className="profile-detail-photo"><ProfilePhoto profile={profile} /></div>
      <div className="profile-detail-body">
        <div className="profile-detail-heading"><div><div className="account-label">Northwestern student</div><h1>{name}</h1></div><button className={`save ${isSaved ? 'saved' : ''}`} onClick={toggleSaved} aria-label={`${isSaved ? 'Remove' : 'Save'} ${name}`}>{isSaved ? '♥' : '♡'}</button></div>
        <p className="profile-detail-meta">{profile.major} · Class of {profile.graduationYear}</p>
        <span className="availability"><i />{profile.availability || 'Flexible'}</span>
        <h2>About {profile.firstName || name}</h2>
        <p className="profile-detail-bio">{profile.bio || 'This student has not added an introduction yet.'}</p>
        <h2>Interests</h2>
        <div className="tags">{(profile.interests || []).length ? profile.interests.map(tag => <span className="tag" key={tag}>{tag}</span>) : <span className="muted">No interests added yet.</span>}</div>
        {profile.email && <a className="button profile-contact" href={`mailto:${profile.email}`}>Contact {profile.firstName || name}</a>}
      </div>
    </article>
  </main>
}
function App() { return <AuthProvider><div className="app"><NavBar /><Routes><Route path="/" element={<HomePage />} /><Route path="/discover" element={<DiscoverPage />} /><Route path="/account" element={<AccountPage />} /><Route path="/profile/:id" element={<ProfileDetailPage />} /><Route path="/profile" element={<ProfilePage />} /></Routes><Footer /></div></AuthProvider> }
createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>)
