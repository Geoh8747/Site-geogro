import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Play, Pause, SkipBack, SkipForward, Heart, Home, Library, ListMusic, Settings,
  Search, Volume2, VolumeX, Maximize, Repeat, Shuffle, Plus, X, LogOut, UserRound,
  Eye, EyeOff, ChevronLeft, ChevronRight, Film, Palette, ShieldCheck, CircleHelp,
  Check, LockKeyhole, Mail, Menu, Clock3, RotateCcw
} from 'lucide-react'
import { hasSupabase, supabase } from './lib/supabase'

const clips = [
  { id: 'nosso-momento', title: 'Nosso Momento ♡', artist: 'Kawan & Você', cover: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=900&q=85', video: '/videos/nosso-momento.mp4', note: 'Um pedacinho da nossa história.' },
  { id: 'dias-melhores', title: 'Dias Melhores', artist: 'Kawan & Você', cover: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=900&q=85', video: '/videos/dias-melhores.mp4', note: 'Para lembrar que os melhores dias ainda estão por vir.' },
  { id: 'voce-sempre', title: 'Você Sempre', artist: 'Kawan & Você', cover: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=900&q=85', video: '/videos/voce-sempre.mp4', note: 'Feito especialmente para você.' },
  { id: 'so-nos', title: 'Só Nós', artist: 'Kawan & Você', cover: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=900&q=85&sat=-20', video: '/videos/so-nos.mp4', note: 'Nosso universo particular.' },
  { id: 'te-amo', title: 'Te Amo', artist: 'Kawan & Você', cover: 'https://images.unsplash.com/photo-1475274047050-1d0c0975c63e?auto=format&fit=crop&w=900&q=85', video: '/videos/te-amo.mp4', note: 'Uma lembrança para guardar.' },
  { id: 'minha-garota', title: 'Minha Garota', artist: 'Kawan & Você', cover: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&w=900&q=85', video: '/videos/minha-garota.mp4', note: 'Você é minha pessoa favorita.' },
  { id: 'pra-sempre', title: 'Pra Sempre', artist: 'Kawan & Você', cover: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=900&q=85&brightness=20', video: '/videos/pra-sempre.mp4', note: 'Mais capítulos da nossa história.' },
  { id: 'meu-mundo', title: 'Meu Mundo', artist: 'Kawan & Você', cover: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85', video: '/videos/meu-mundo.mp4', note: 'Um mundo que fica melhor com você.' },
]
const themes = [
  { id: 'purple', label: 'Roxo', color: '#a855f7' }, { id: 'red', label: 'Vermelho', color: '#ef4444' },
  { id: 'pink', label: 'Rosa', color: '#ec4899' }, { id: 'blue', label: 'Azul', color: '#3b82f6' },
  { id: 'green', label: 'Verde', color: '#22c55e' }, { id: 'orange', label: 'Laranja', color: '#f97316' },
]
const defaultPrefs = { theme: 'purple', mode: 'dark', autoplay: true, repeat: false, quality: 'auto', resume: true, effects: true }
const readStore = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }

function App() {
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authMessage, setAuthMessage] = useState('')
  const [demoUser, setDemoUser] = useState(() => readStore('novaplay-demo-user', null))
  const [activePage, setActivePage] = useState('Início')
  const [selected, setSelected] = useState(clips[0])
  const [isPlaying, setIsPlaying] = useState(false)
  const [favorites, setFavorites] = useState(() => readStore('novaplay-favorites', []))
  const [playlists, setPlaylists] = useState(() => readStore('novaplay-playlists', [{ id: 'love', name: 'Nosso Amor', items: ['nosso-momento', 'voce-sempre'] }, { id: 'memories', name: 'Momentos Especiais', items: ['dias-melhores', 'te-amo'] }]))
  const [prefs, setPrefs] = useState(() => ({ ...defaultPrefs, ...readStore('novaplay-prefs', {}) }))
  const [query, setQuery] = useState('')
  const [showSettings, setShowSettings] = useState(false)
  const [settingsTab, setSettingsTab] = useState('Aparência')
  const [showCreatePlaylist, setShowCreatePlaylist] = useState(false)
  const [playlistName, setPlaylistName] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const [volume, setVolume] = useState(75)
  const [history, setHistory] = useState(() => readStore('novaplay-history', []))
  const [progress, setProgress] = useState(() => readStore('novaplay-progress', {}))
  const [cloudReady, setCloudReady] = useState(!hasSupabase)
  const videoRef = useRef(null)

  useEffect(() => {
    if (!hasSupabase) { setSession(demoUser ? { user: demoUser } : null); setAuthReady(true); return }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setAuthReady(true) })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession))
    return () => listener.subscription.unsubscribe()
  }, [demoUser])
  useEffect(() => {
    if (!hasSupabase || !session?.user?.id) { setCloudReady(true); return }
    let alive = true
    setCloudReady(false)
    supabase.from('user_data').select('*').eq('user_id', session.user.id).maybeSingle().then(({ data, error }) => {
      if (!alive) return
      if (!error && data) {
        setFavorites(data.favorites || [])
        setPlaylists(data.playlists || [])
        setPrefs({ ...defaultPrefs, ...(data.prefs || {}) })
        setHistory(data.history || [])
        setProgress(data.progress || {})
      }
      setCloudReady(true)
    })
    return () => { alive = false }
  }, [session?.user?.id])
  useEffect(() => {
    localStorage.setItem('novaplay-favorites', JSON.stringify(favorites))
    localStorage.setItem('novaplay-playlists', JSON.stringify(playlists))
    localStorage.setItem('novaplay-prefs', JSON.stringify(prefs))
    localStorage.setItem('novaplay-history', JSON.stringify(history))
    localStorage.setItem('novaplay-progress', JSON.stringify(progress))
    if (hasSupabase && session?.user?.id && cloudReady) {
      supabase.from('user_data').upsert({ user_id: session.user.id, favorites, playlists, prefs, history, progress, updated_at: new Date().toISOString() }, { onConflict: 'user_id' }).then(({ error }) => { if (error) console.error('Falha ao sincronizar dados da NovaPlay:', error.message) })
    }
  }, [favorites, playlists, prefs, history, progress, session?.user?.id, cloudReady])
  useEffect(() => { document.documentElement.dataset.theme = prefs.theme; document.documentElement.dataset.mode = prefs.mode }, [prefs])
  useEffect(() => { if (videoRef.current) videoRef.current.volume = volume / 100 }, [volume, selected])

  const userKey = session?.user?.id || session?.user?.email || 'local-demo'
  const visibleClips = useMemo(() => clips.filter(c => `${c.title} ${c.artist}`.toLowerCase().includes(query.toLowerCase())), [query])
  const playClip = (clip) => { setSelected(clip); setIsPlaying(true); setActivePage('Início'); setHistory(old => [clip.id, ...old.filter(id => id !== clip.id)].slice(0, 20)); setTimeout(() => videoRef.current?.play().catch(() => setIsPlaying(false)), 80) }
  const toggleFavorite = (id) => setFavorites(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id])
  const togglePlayback = () => { if (!videoRef.current) { setIsPlaying(v => !v); return } if (videoRef.current.paused) videoRef.current.play().catch(() => setIsPlaying(false)); else videoRef.current.pause() }
  const nextClip = () => { const i = clips.findIndex(c => c.id === selected.id); playClip(clips[(i + 1) % clips.length]) }
  const prevClip = () => { const i = clips.findIndex(c => c.id === selected.id); playClip(clips[(i - 1 + clips.length) % clips.length]) }

  async function handleAuth(e) {
    e.preventDefault(); setAuthMessage('')
    if (!email.trim() || !password.trim()) { setAuthMessage('Preencha seu e-mail e sua senha.'); return }
    if (hasSupabase) {
      const result = authMode === 'signup'
        ? await supabase.auth.signUp({ email: email.trim(), password, options: { data: { display_name: name.trim() } } })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (result.error) setAuthMessage(result.error.message)
      else if (authMode === 'signup' && !result.data.session) setAuthMessage('Conta criada! Confirme seu e-mail para entrar.')
      else setSession(result.data.session)
    } else {
      if (authMode === 'signup' && password.length < 6) { setAuthMessage('Use uma senha com pelo menos 6 caracteres.'); return }
      const account = readStore(`novaplay-account:${email.trim().toLowerCase()}`, null)
      if (authMode === 'signup') {
        if (account) { setAuthMessage('Este e-mail já possui um perfil neste dispositivo.'); return }
        const newAccount = { id: email.trim().toLowerCase(), email: email.trim(), display_name: name.trim() || email.split('@')[0] }
        localStorage.setItem(`novaplay-account:${email.trim().toLowerCase()}`, JSON.stringify(newAccount)); localStorage.setItem('novaplay-demo-user', JSON.stringify(newAccount)); setDemoUser(newAccount); setSession({ user: newAccount })
      } else if (account) { localStorage.setItem('novaplay-demo-user', JSON.stringify(account)); setDemoUser(account); setSession({ user: account }) }
      else setAuthMessage('Perfil não encontrado neste dispositivo. Crie uma conta ou configure o Supabase para login real.')
    }
  }
  async function logout() { if (hasSupabase) await supabase.auth.signOut(); else { localStorage.removeItem('novaplay-demo-user'); setDemoUser(null) } setSession(null); setIsPlaying(false) }
  async function resetPassword() { if (!email.trim()) { setAuthMessage('Digite seu e-mail primeiro para receber o link.'); return } if (!hasSupabase) { setAuthMessage('Configure o Supabase para ativar a recuperação de senha.'); return } const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin }); setAuthMessage(error ? error.message : 'Enviamos um link de recuperação para seu e-mail.') }
  const updatePref = (key, value) => setPrefs(old => ({ ...old, [key]: value }))
  const createPlaylist = () => { if (!playlistName.trim()) return; setPlaylists(old => [...old, { id: crypto.randomUUID(), name: playlistName.trim(), items: [] }]); setPlaylistName(''); setShowCreatePlaylist(false) }
  const addToPlaylist = (playlistId, clipId) => setPlaylists(old => old.map(p => p.id === playlistId ? { ...p, items: p.items.includes(clipId) ? p.items : [...p.items, clipId] } : p))

  if (!authReady) return <div className="loading-screen"><div className="brand-mark">▷</div><span>Preparando sua NovaPlay...</span></div>
  if (!session) return <AuthScreen authMode={authMode} setAuthMode={setAuthMode} email={email} setEmail={setEmail} password={password} setPassword={setPassword} name={name} setName={setName} showPassword={showPassword} setShowPassword={setShowPassword} message={authMessage} onSubmit={handleAuth} onReset={resetPassword} />

  const pageClips = activePage === 'Favoritos' ? clips.filter(c => favorites.includes(c.id)) : activePage === 'Minha Biblioteca' ? visibleClips : activePage === 'Início' ? visibleClips : []
  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <a className="brand" href="#inicio" onClick={() => { setActivePage('Início'); setMobileNav(false) }}><span className="brand-mark">▷</span><span>Nova<span>Play</span></span></a>
      <nav className="nav-list">
        {[['Início', Home], ['Minha Biblioteca', Library], ['Favoritos', Heart], ['Playlists', ListMusic]].map(([label, Icon]) => <button key={label} className={`nav-item ${activePage === label ? 'active' : ''}`} onClick={() => { setActivePage(label); setMobileNav(false) }}><Icon size={19}/><span>{label}</span></button>)}
        <button className={`nav-item ${showSettings ? 'active' : ''}`} onClick={() => { setShowSettings(true); setMobileNav(false) }}><Settings size={19}/><span>Configurações</span></button>
      </nav>
      <div className="sidebar-note"><Film size={20}/><p>Sua coleção de videoclipes, em um só lugar. ♡</p></div>
      <button className="account-mini" onClick={logout}><span className="avatar">{(session.user.user_metadata?.display_name || session.user.display_name || session.user.email || 'N').slice(0,1).toUpperCase()}</span><span className="account-label">{session.user.user_metadata?.display_name || session.user.display_name || session.user.email}</span><LogOut size={16}/></button>
    </aside>
    {mobileNav && <button className="mobile-scrim" aria-label="Fechar menu" onClick={() => setMobileNav(false)}/>}
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMobileNav(true)} aria-label="Abrir menu"><Menu/></button><div className="search-box"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar por um videoclipe..."/></div><div className="top-actions"><span className="online-dot"/><span className="top-user">{session.user.user_metadata?.display_name || session.user.display_name || session.user.email}</span><button className="avatar small" onClick={logout} title="Sair">{(session.user.user_metadata?.display_name || session.user.display_name || session.user.email || 'N').slice(0,1).toUpperCase()}</button></div></header>
      <div className="content-wrap">
        {activePage === 'Início' && <>
          <section className="hero"><div className="hero-copy"><span className="eyebrow">UM LUGAR SÓ NOSSO</span><h1>Sua música.<br/><em>Seu universo.</em></h1><p>Seus videoclipes favoritos, reunidos em um só lugar.</p><button className="primary-button" onClick={() => document.getElementById('library-section')?.scrollIntoView({ behavior: 'smooth' })}><Play size={16} fill="currentColor"/> Explorar biblioteca</button></div></section>
          <section className="section" id="library-section"><SectionHeading title="Sua biblioteca" action="Ver biblioteca" onAction={() => setActivePage('Minha Biblioteca')}/><ClipGrid items={visibleClips.slice(0,4)} favorites={favorites} onPlay={playClip} onFavorite={toggleFavorite} onAdd={addToPlaylist} playlists={playlists}/></section>
          <section className="section"><SectionHeading title="Mais recentes" action="Ver todos" onAction={() => setActivePage('Minha Biblioteca')}/><div className="recent-row">{clips.slice(4).map(c => <button className="recent-card" key={c.id} onClick={() => playClip(c)}><img src={c.cover} alt=""/><span><b>{c.title}</b><small>{c.artist}</small></span><Play size={16}/></button>)}</div></section>
          <section className="section"><SectionHeading title="Playlists personalizadas" action="Criar playlist" onAction={() => setShowCreatePlaylist(true)}/><PlaylistGrid playlists={playlists} onOpen={(p) => { setActivePage(`playlist:${p.id}`) }}/></section>
        </>}
        {activePage === 'Minha Biblioteca' && <section className="section page-section"><SectionHeading title="Minha biblioteca" subtitle="Todos os videoclipes que fazem parte da nossa história."/><ClipGrid items={visibleClips} favorites={favorites} onPlay={playClip} onFavorite={toggleFavorite} onAdd={addToPlaylist} playlists={playlists}/></section>}
        {activePage === 'Favoritos' && <section className="section page-section"><SectionHeading title="Seus favoritos" subtitle="Os videoclipes que você guardou com carinho."/><ClipGrid items={pageClips} favorites={favorites} onPlay={playClip} onFavorite={toggleFavorite} onAdd={addToPlaylist} playlists={playlists}/>{!pageClips.length && <EmptyState text="Ainda não há favoritos. Toque no coração de um videoclipe para guardá-lo aqui."/>}</section>}
        {activePage === 'Playlists' && <section className="section page-section"><SectionHeading title="Playlists" subtitle="Coleções especiais para cada momento." action="Nova playlist" onAction={() => setShowCreatePlaylist(true)}/><PlaylistGrid playlists={playlists} onOpen={p => setActivePage(`playlist:${p.id}`)}/></section>}
        {activePage.startsWith('playlist:') && (() => { const p = playlists.find(x => x.id === activePage.split(':')[1]); const items = clips.filter(c => p?.items.includes(c.id)); return <section className="section page-section"><button className="back-link" onClick={() => setActivePage('Playlists')}><ChevronLeft size={17}/> Voltar às playlists</button><SectionHeading title={p?.name || 'Playlist'} subtitle={`${items.length} videoclipes`}/><ClipGrid items={items} favorites={favorites} onPlay={playClip} onFavorite={toggleFavorite} onAdd={addToPlaylist} playlists={playlists}/>{!items.length && <EmptyState text="Adicione videoclipes a esta playlist pelo menu de cada card."/>}</section> })()}
      </div>
    </main>
    <aside className="video-panel"><div className="video-panel-top"><span>TOCANDO AGORA</span><button className="icon-button" onClick={() => setIsPlaying(false)} aria-label="Minimizar player"><X size={17}/></button></div><div className="video-frame">{selected.video && <video ref={videoRef} key={selected.id} src={selected.video} poster={selected.cover} playsInline onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} onTimeUpdate={e => setProgress(old => ({ ...old, [selected.id]: e.currentTarget.currentTime }))} onLoadedMetadata={e => { if (prefs.resume && progress[selected.id]) e.currentTarget.currentTime = progress[selected.id] }} onEnded={() => prefs.repeat ? (videoRef.current.currentTime = 0, videoRef.current.play()) : prefs.autoplay ? nextClip() : setIsPlaying(false)} controls={false} />}{!isPlaying && <button className="video-overlay-play" onClick={togglePlayback}><Play fill="currentColor" size={25}/></button>}</div><div className="video-info"><div className="video-title-row"><div><h2>{selected.title}</h2><p>{selected.artist}</p></div><button className={`heart-button ${favorites.includes(selected.id) ? 'liked' : ''}`} onClick={() => toggleFavorite(selected.id)} aria-label="Favoritar"><Heart fill={favorites.includes(selected.id) ? 'currentColor' : 'none'}/></button></div><p className="video-note">{selected.note}</p><div className="video-controls"><button className="icon-button" onClick={prevClip} aria-label="Anterior"><SkipBack/></button><button className="play-button" onClick={togglePlayback}>{isPlaying ? <Pause fill="currentColor"/> : <Play fill="currentColor"/>}</button><button className="icon-button" onClick={nextClip} aria-label="Próximo"><SkipForward/></button><button className="icon-button" onClick={() => videoRef.current && (videoRef.current.currentTime = 0)} aria-label="Recomeçar"><RotateCcw size={18}/></button></div><div className="video-caption"><span>Seu videoclipe, do seu jeito. ♡</span><span className="quality-label">{prefs.quality === 'auto' ? 'AUTO' : prefs.quality.toUpperCase()}</span></div></div></aside>
    <footer className="player-bar"><div className="now-playing"><img src={selected.cover} alt=""/><div><b>{selected.title}</b><small>{selected.artist}</small></div></div><div className="player-main"><div className="player-buttons"><button className="icon-button" onClick={() => toggleFavorite(selected.id)}><Heart size={18} fill={favorites.includes(selected.id) ? 'currentColor' : 'none'}/></button><button className="icon-button" onClick={prevClip}><SkipBack size={19}/></button><button className="play-button compact" onClick={togglePlayback}>{isPlaying ? <Pause fill="currentColor" size={18}/> : <Play fill="currentColor" size={18}/>}</button><button className="icon-button" onClick={nextClip}><SkipForward size={19}/></button><button className="icon-button" onClick={() => videoRef.current && (videoRef.current.currentTime = 0)}><Repeat size={17}/></button></div><div className="volume-control"><Volume2 size={17}/><input type="range" min="0" max="100" value={volume} onChange={e => setVolume(Number(e.target.value))}/></div></div><button className="icon-button settings-shortcut" onClick={() => setShowSettings(true)} aria-label="Configurações"><Settings size={19}/></button></footer>
    {showSettings && <SettingsModal prefs={prefs} updatePref={updatePref} tab={settingsTab} setTab={setSettingsTab} onClose={() => setShowSettings(false)} onLogout={logout}/>} 
    {showCreatePlaylist && <div className="modal-backdrop" onClick={() => setShowCreatePlaylist(false)}><div className="small-modal" onClick={e => e.stopPropagation()}><div className="modal-heading"><h2>Criar playlist</h2><button className="icon-button" onClick={() => setShowCreatePlaylist(false)}><X/></button></div><label>Nome da playlist<input value={playlistName} onChange={e => setPlaylistName(e.target.value)} placeholder="Ex.: Nossas lembranças" autoFocus/></label><button className="primary-button full" onClick={createPlaylist}>Criar playlist</button></div></div>}
  </div>
}

function AuthScreen({ authMode, setAuthMode, email, setEmail, password, setPassword, name, setName, showPassword, setShowPassword, message, onSubmit, onReset }) {
  return <main className="auth-page"><div className="auth-art"><div className="auth-brand"><span className="brand-mark">▷</span><span>Nova<span>Play</span></span></div><div className="auth-art-copy"><span className="eyebrow">UM LUGAR SÓ NOSSO</span><h1>Sua música.<br/><em>Seu universo.</em></h1><p>Uma coleção de momentos transformados em videoclipes.</p></div><div className="auth-art-foot">Feito com carinho, para você. ♡</div></div><section className="auth-form-side"><div className="auth-form-wrap"><div className="auth-mobile-brand"><span className="brand-mark">▷</span> Nova<span>Play</span></div><span className="eyebrow">BEM-VINDA À NOVAPLAY</span><h2>{authMode === 'login' ? 'Que bom ter você de volta.' : 'Crie seu cantinho.'}</h2><p className="auth-subtitle">{authMode === 'login' ? 'Entre para continuar assistindo seus videoclipes.' : 'Sua conta vai guardar seus favoritos e playlists.'}</p><form onSubmit={onSubmit} className="auth-form">{authMode === 'signup' && <label>Como podemos te chamar?<div className="input-wrap"><UserRound size={18}/><input value={name} onChange={e => setName(e.target.value)} placeholder="Seu nome" autoComplete="name"/></div></label>}<label>Seu e-mail<div className="input-wrap"><Mail size={18}/><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="voce@email.com" autoComplete="email" required/></div></label><label>Sua senha<div className="input-wrap"><LockKeyhole size={18}/><input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo de 6 caracteres" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} required/><button type="button" className="show-password" onClick={() => setShowPassword(v => !v)} aria-label="Mostrar senha">{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>{authMode === 'login' && <button type="button" className="forgot-link" onClick={onReset}>Esqueceu a senha?</button>}{message && <p className="auth-message">{message}</p>}<button className="primary-button full" type="submit">{authMode === 'login' ? 'Entrar' : 'Criar minha conta'} <ChevronRight size={18}/></button></form><p className="auth-switch">{authMode === 'login' ? 'Ainda não tem uma conta?' : 'Já tem uma conta?'} <button onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}>{authMode === 'login' ? 'Criar conta' : 'Fazer login'}</button></p><div className="auth-security"><ShieldCheck size={16}/> No modo conectado, seus dados são sincronizados com sua conta.</div></div></section></main>
}
function SectionHeading({ title, subtitle, action, onAction }) { return <div className="section-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action && <button className="text-button" onClick={onAction}>{action} <ChevronRight size={15}/></button>}</div> }
function ClipGrid({ items, favorites, onPlay, onFavorite, onAdd, playlists }) { return <div className="clip-grid">{items.map(c => <article className="clip-card" key={c.id}><button className="cover-button" onClick={() => onPlay(c)}><img src={c.cover} alt={`Capa de ${c.title}`}/><span className="cover-play"><Play fill="currentColor" size={20}/></span></button><button className={`card-heart ${favorites.includes(c.id) ? 'liked' : ''}`} onClick={() => onFavorite(c.id)} aria-label="Favoritar"><Heart size={18} fill={favorites.includes(c.id) ? 'currentColor' : 'none'}/></button><div className="clip-meta"><div><b>{c.title}</b><small>{c.artist}</small></div><div className="card-menu-wrap"><details className="card-menu"><summary aria-label="Mais opções">•••</summary><div className="menu-popover"><span>Adicionar à playlist</span>{playlists.map(p => <button key={p.id} onClick={() => onAdd(p.id, c.id)}>{p.name}</button>)}</div></details></div></div></article>)}</div> }
function PlaylistGrid({ playlists, onOpen }) { return <div className="playlist-grid">{playlists.map((p, i) => <button className="playlist-card" key={p.id} onClick={() => onOpen(p)}><span className={`playlist-art art-${i % 4}`}><Heart size={22}/></span><span><b>{p.name}</b><small>{p.items.length} videoclipes</small></span><Play size={17}/></button>)}</div> }
function EmptyState({ text }) { return <div className="empty-state"><Heart size={28}/><p>{text}</p></div> }
function SettingsModal({ prefs, updatePref, tab, setTab, onClose, onLogout }) {
  const tabs = [['Aparência', Palette], ['Reprodução', Play], ['Conta', UserRound], ['Sobre', CircleHelp]]
  return <div className="modal-backdrop" onClick={onClose}><div className="settings-modal" onClick={e => e.stopPropagation()}><div className="modal-heading"><div><span className="eyebrow">PREFERÊNCIAS</span><h2>Configurações</h2></div><button className="icon-button" onClick={onClose}><X/></button></div><div className="settings-tabs">{tabs.map(([t, Icon]) => <button key={t} className={tab === t ? 'selected' : ''} onClick={() => setTab(t)}><Icon size={16}/>{t}</button>)}</div><div className="settings-body">{tab === 'Aparência' && <><div className="setting-block"><div><h3>Temas de cores</h3><p>Escolha a cor que vai dar personalidade à NovaPlay.</p></div><div className="theme-options">{themes.map(t => <button key={t.id} className={`theme-option ${prefs.theme === t.id ? 'chosen' : ''}`} onClick={() => updatePref('theme', t.id)}><span style={{ '--swatch': t.color }}><i/></span><b>{t.label}</b>{prefs.theme === t.id && <Check size={14}/>}</button>)}</div></div><div className="setting-row"><div><h3>Modo de aparência</h3><p>Escolha entre o tema claro ou escuro.</p></div><div className="segmented"><button className={prefs.mode === 'light' ? 'on' : ''} onClick={() => updatePref('mode', 'light')}>Claro</button><button className={prefs.mode === 'dark' ? 'on' : ''} onClick={() => updatePref('mode', 'dark')}>Escuro</button></div></div><div className="setting-row"><div><h3>Efeitos visuais</h3><p>Animações e brilhos sutis na interface.</p></div><Toggle value={prefs.effects} onChange={v => updatePref('effects', v)}/></div></>}{tab === 'Reprodução' && <>{[['Reprodução automática do próximo videoclipe','autoplay'],['Repetir videoclipe','repeat'],['Continuar de onde parou','resume']].map(([label,key]) => <div className="setting-row" key={key}><div><h3>{label}</h3></div><Toggle value={prefs[key]} onChange={v => updatePref(key,v)}/></div>)}<div className="setting-row"><div><h3>Qualidade do vídeo</h3><p>Escolha a qualidade preferida.</p></div><select value={prefs.quality} onChange={e => updatePref('quality',e.target.value)}><option value="auto">Automática</option><option value="720p">720p</option><option value="1080p">1080p</option></select></div></>}{tab === 'Conta' && <div className="account-settings"><div className="account-avatar"><UserRound/></div><h3>Sua conta NovaPlay</h3><p>Suas preferências e sua biblioteca ficam associadas à sua conta.</p><button className="secondary-button" onClick={onLogout}><LogOut size={16}/> Sair da conta</button></div>}{tab === 'Sobre' && <div className="about-settings"><div className="about-logo">▷</div><h3>NovaPlay</h3><p>Sua música. Seu universo.</p><small>Uma coleção pessoal de videoclipes feitos com carinho. ♡</small><span>Versão 1.0.0</span></div>}</div><div className="modal-footer"><button className="secondary-button" onClick={onClose}>Fechar</button><button className="primary-button" onClick={onClose}>Salvar preferências</button></div></div></div>
}
function Toggle({ value, onChange }) { return <button className={`toggle ${value ? 'enabled' : ''}`} role="switch" aria-checked={value} onClick={() => onChange(!value)}><i/></button> }

export default App
