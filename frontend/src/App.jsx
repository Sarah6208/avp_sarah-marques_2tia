import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest, clearSession, getSavedSession, saveSession } from "./api.js";

const FIELDS = [
  { key: "nome", label: "Nome da raça", placeholder: "Ex.: Golden Retriever" },
  { key: "origem", label: "Origem", placeholder: "Ex.: Escócia" },
  { key: "porte", label: "Porte", placeholder: "Ex.: Grande" },
  { key: "temperamento", label: "Temperamento", placeholder: "Ex.: Amigável e inteligente" }
];
const EMPTY_BREED = { nome: "", origem: "", porte: "", temperamento: "" };

function Icon({ name, size = 20 }) {
  const shared = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  const paths = {
    paw: <><ellipse cx="12" cy="15.5" rx="5.4" ry="4.2" /><ellipse cx="5.5" cy="9" rx="1.8" ry="2.5" /><ellipse cx="10" cy="6.5" rx="1.8" ry="2.5" /><ellipse cx="15" cy="6.5" rx="1.8" ry="2.5" /><ellipse cx="18.5" cy="9" rx="1.8" ry="2.5" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    edit: <><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /></>,
    trash: <><path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
    dog: <><path d="M4 14V8l3-3 4 2h4l3-2 2 3v6l-3 4H7l-3-4Z" /><path d="M9 12h.01M15 12h.01M9 16c1.8 1.2 4.2 1.2 6 0" /></>
  };
  return <svg {...shared}>{paths[name] || paths.paw}</svg>;
}

export default function App() {
  const [session, setSession] = useState(getSavedSession);
  const [racas, setRacas] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [savingAuth, setSavingAuth] = useState(false);
  const [savingBreed, setSavingBreed] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [auth, setAuth] = useState({ nome: "", email: "", senha: "", confirmarSenha: "" });
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_BREED);
  const [feedback, setFeedback] = useState(null);
  const [filter, setFilter] = useState("");

  const notify = useCallback((type, text) => {
    setFeedback({ type, text });
    window.clearTimeout(notify.timeout);
    notify.timeout = window.setTimeout(() => setFeedback(null), 4200);
  }, []);

  const loadRacas = useCallback(async () => {
    setLoadingList(true);
    try {
      const data = await apiRequest("/racas");
      setRacas(Array.isArray(data) ? data : []);
    } catch (error) {
      notify("error", error.message);
    } finally {
      setLoadingList(false);
    }
  }, [notify]);

  useEffect(() => { loadRacas(); }, [loadRacas]);

  const filteredRacas = useMemo(() => {
    const term = filter.trim().toLocaleLowerCase("pt-BR");
    if (!term) return racas;
    return racas.filter((raca) => [raca.nome, raca.origem, raca.porte, raca.temperamento]
      .some((value) => value?.toLocaleLowerCase("pt-BR").includes(term)));
  }, [filter, racas]);

  function applySession(data) {
    saveSession(data.token, data.usuario);
    setSession({ token: data.token, user: data.usuario });
    setAuth({ nome: "", email: "", senha: "", confirmarSenha: "" });
    notify("success", data.mensagem || "Sessão iniciada com sucesso.");
  }

  async function submitAuth(event) {
    event.preventDefault();
    if (authMode === "register" && auth.senha !== auth.confirmarSenha) {
      notify("error", "As senhas não coincidem.");
      return;
    }
    setSavingAuth(true);
    try {
      const payload = authMode === "register"
        ? { nome: auth.nome.trim(), email: auth.email.trim(), senha: auth.senha }
        : { email: auth.email.trim(), senha: auth.senha };
      const data = await apiRequest(`/auth/${authMode === "register" ? "register" : "login"}`, {
        method: "POST", body: JSON.stringify(payload)
      });
      applySession(data);
    } catch (error) {
      notify("error", error.message);
    } finally {
      setSavingAuth(false);
    }
  }

  function logout() {
    clearSession();
    setSession({ token: null, user: null });
    setEditing(null);
    setForm(EMPTY_BREED);
    notify("success", "Você saiu da sua conta.");
  }

  function startCreate() {
    setEditing("new");
    setForm(EMPTY_BREED);
    document.getElementById("breed-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function startEdit(raca) {
    setEditing(raca.id);
    setForm({ nome: raca.nome, origem: raca.origem, porte: raca.porte, temperamento: raca.temperamento });
    document.getElementById("breed-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function submitBreed(event) {
    event.preventDefault();
    const body = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim()]));
    if (Object.values(body).some((value) => !value || value.length > 191)) {
      notify("error", "Preencha todos os campos com até 191 caracteres.");
      return;
    }
    const isNew = editing === "new";
    setSavingBreed(true);
    try {
      const data = await apiRequest(isNew ? "/racas" : `/racas/${editing}`, {
        method: isNew ? "POST" : "PATCH", token: session.token, body: JSON.stringify(body)
      });
      setRacas((current) => isNew
        ? [...current, data.raca].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
        : current.map((item) => item.id === data.raca.id ? data.raca : item));
      setEditing(null);
      setForm(EMPTY_BREED);
      notify("success", data.mensagem || (isNew ? "Raça cadastrada." : "Raça atualizada."));
    } catch (error) {
      if (error.status === 401) logout();
      notify("error", error.message);
    } finally {
      setSavingBreed(false);
    }
  }

  async function deleteBreed(raca) {
    if (!window.confirm(`Excluir a raça ${raca.nome}? Esta ação não pode ser desfeita.`)) return;
    setBusyId(raca.id);
    try {
      const data = await apiRequest(`/racas/${raca.id}`, { method: "DELETE", token: session.token });
      setRacas((current) => current.filter((item) => item.id !== raca.id));
      notify("success", data.mensagem || "Raça excluída.");
    } catch (error) {
      if (error.status === 401) logout();
      notify("error", error.message);
    } finally {
      setBusyId(null);
    }
  }

  const isLoggedIn = Boolean(session.token && session.user);

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#inicio" aria-label="Canis — início"><span className="brand-mark"><Icon name="paw" size={23} /></span><span>canis<span className="brand-dot">.</span></span></a>
      <nav className="topnav" aria-label="Navegação principal"><a href="#catalogo">Catálogo</a><a href="#sobre">Sobre</a></nav>
      <div className="top-actions">{isLoggedIn ? <><span className="welcome">Olá, <strong>{session.user.nome.split(" ")[0]}</strong></span><button className="button button-quiet" onClick={logout}><Icon name="logout" size={17} /> Sair</button></> : <a className="button button-dark button-small" href="#conta">Entrar <Icon name="arrow" size={16} /></a>}</div>
    </header>

    <main id="inicio">
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow"><span className="eyebrow-line" /> UM GUIA PARA QUEM AMA CÃES</span><h1>Encontre seu<br /><em>melhor amigo.</em></h1><p>Conheça as raças, descubra suas origens e encontre o companheiro que combina com você.</p><a className="button button-dark" href="#catalogo">Explorar raças <Icon name="arrow" size={17} /></a><div className="hero-note"><span className="note-avatars"><i>🐕</i><i>🐩</i><i>🐶</i></span><span>Um catálogo feito com carinho<br /><strong>para todos os apaixonados.</strong></span></div></div>
        <div className="hero-art" aria-label="Ilustração de um cachorro"><div className="art-sun" /><div className="art-ring ring-one" /><div className="art-ring ring-two" /><div className="dog-illustration"><Icon name="dog" size={168} /></div><div className="art-caption"><span>01 — 04</span><span>Raças para descobrir</span></div><span className="art-spark spark-one">✳</span><span className="art-spark spark-two">✳</span></div>
        <span className="hero-index">CANIS / 2026</span>
      </section>

      <section className="catalog-section" id="catalogo">
        <div className="section-heading"><div><span className="eyebrow"><span className="eyebrow-line" /> NOSSO CATÁLOGO</span><h2>Pequenos detalhes,<br /><em>grandes personalidades.</em></h2></div><div className="catalog-tools"><label className="search-box"><span className="search-symbol">⌕</span><input aria-label="Buscar raças" value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Buscar uma raça..." /></label>{isLoggedIn && <button className="button button-dark" onClick={startCreate}><Icon name="plus" size={18} /> Nova raça</button>}</div></div>

        {editing !== null && isLoggedIn && <form className="breed-form" id="breed-form" onSubmit={submitBreed}>
          <div className="form-title"><div><span className="eyebrow">{editing === "new" ? "ADICIONAR AO CATÁLOGO" : "ATUALIZAR INFORMAÇÕES"}</span><h3>{editing === "new" ? "Uma nova raça" : "Editar raça"}</h3></div><button type="button" className="close-button" onClick={() => setEditing(null)} aria-label="Fechar formulário">×</button></div>
          <div className="breed-fields">{FIELDS.map((field) => <label key={field.key}>{field.label}<input required maxLength={191} placeholder={field.placeholder} value={form[field.key]} onChange={(event) => setForm({ ...form, [field.key]: event.target.value })} /></label>)}</div>
          <div className="form-actions"><button type="button" className="button button-quiet" onClick={() => setEditing(null)} disabled={savingBreed}>Cancelar</button><button type="submit" className="button button-dark" disabled={savingBreed}>{savingBreed ? <><span className="button-spinner" /> Salvando...</> : <>Salvar raça <Icon name="arrow" size={16} /></>}</button></div>
        </form>}

        {loadingList ? <div className="loading-state"><span className="spinner" /> Carregando raças...</div> : filteredRacas.length === 0 ? <div className="empty-state"><span className="empty-icon"><Icon name="paw" size={28} /></span><h3>{filter ? "Nenhuma raça encontrada" : "O catálogo está começando"}</h3><p>{filter ? "Tente buscar por outro nome, origem ou temperamento." : "Assim que houver raças cadastradas, elas aparecerão aqui."}</p>{isLoggedIn && !filter && <button className="button button-dark" onClick={startCreate}><Icon name="plus" size={17} /> Cadastrar primeira raça</button>}</div> : <div className="breed-grid">{filteredRacas.map((raca, index) => <article className="breed-card" key={raca.id}>
          <div className={`card-art card-art-${index % 4}`}><span className="card-number">{String(index + 1).padStart(2, "0")}</span><Icon name="paw" size={46} /><span className="card-ornament">✳</span></div>
          <div className="card-content"><div className="card-overline"><span>{raca.porte || "Raça"}</span><span>#{String(raca.id).padStart(3, "0")}</span></div><h3>{raca.nome}</h3><p className="card-origin">Origem <strong>{raca.origem}</strong></p><div className="card-temperament"><span>Temperamento</span><p>{raca.temperamento}</p></div>
            {isLoggedIn && <div className="card-actions"><button className="text-action" onClick={() => startEdit(raca)}><Icon name="edit" size={16} /> Editar</button><button className="text-action delete-action" onClick={() => deleteBreed(raca)} disabled={busyId === raca.id}><Icon name="trash" size={16} /> {busyId === raca.id ? "Excluindo..." : "Excluir"}</button></div>}
          </div>
        </article>)}</div>}
        {!loadingList && racas.length > 0 && <div className="catalog-foot"><span>Exibindo <strong>{filteredRacas.length}</strong> de <strong>{racas.length}</strong> {racas.length === 1 ? "raça" : "raças"}</span><span>FEITO PARA QUEM AMA CÃES <span className="foot-paw">✳</span></span></div>}
      </section>

      <section className="account-section" id="conta">
        <div className="account-decoration"><span>✳</span><span>✳</span><Icon name="paw" size={76} /></div>
        <div className="account-copy"><span className="eyebrow"><span className="eyebrow-line" /> {isLoggedIn ? "SUA ÁREA" : "FAÇA PARTE DA COMUNIDADE"}</span><h2>{isLoggedIn ? <>Bom ter você<br /><em>por aqui.</em></> : <>O catálogo é nosso.<br /><em>A comunidade também.</em></>}</h2><p>{isLoggedIn ? "Sua conta está pronta para gerenciar as informações do catálogo." : "Entre para contribuir com novas raças e manter o catálogo sempre completo."}</p></div>
        <div className="account-panel">{isLoggedIn ? <div className="logged-card"><span className="logged-avatar">{session.user.nome.slice(0, 1).toUpperCase()}</span><div><span>Conectado como</span><strong>{session.user.nome}</strong><small>{session.user.email}</small></div><button className="button button-quiet" onClick={logout}>Sair</button></div> : <>
          <div className="auth-tabs" role="tablist" aria-label="Acesso à conta"><button type="button" role="tab" aria-selected={authMode === "login"} className={authMode === "login" ? "active" : ""} onClick={() => setAuthMode("login")}>Entrar</button><button type="button" role="tab" aria-selected={authMode === "register"} className={authMode === "register" ? "active" : ""} onClick={() => setAuthMode("register")}>Criar conta</button></div>
          <form className="auth-form" onSubmit={submitAuth}>
            {authMode === "register" && <label>Seu nome<input autoComplete="name" required maxLength={100} value={auth.nome} onChange={(event) => setAuth({ ...auth, nome: event.target.value })} placeholder="Como podemos te chamar?" /></label>}
            <label>E-mail<input type="email" autoComplete="email" required maxLength={191} value={auth.email} onChange={(event) => setAuth({ ...auth, email: event.target.value })} placeholder="voce@email.com" /></label>
            <label>Senha<input type="password" autoComplete={authMode === "register" ? "new-password" : "current-password"} required minLength={authMode === "register" ? 8 : 1} maxLength={72} value={auth.senha} onChange={(event) => setAuth({ ...auth, senha: event.target.value })} placeholder={authMode === "register" ? "Mínimo de 8 caracteres" : "Sua senha"} /></label>
            {authMode === "register" && <label>Confirmar senha<input type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={auth.confirmarSenha} onChange={(event) => setAuth({ ...auth, confirmarSenha: event.target.value })} placeholder="Digite a senha novamente" /></label>}
            <button className="button button-dark auth-submit" type="submit" disabled={savingAuth}>{savingAuth ? <><span className="button-spinner" /> Aguarde...</> : <>{authMode === "register" ? "Criar minha conta" : "Entrar na minha conta"} <Icon name="arrow" size={17} /></>}</button>
          </form>
          <p className="auth-hint">{authMode === "register" ? "Já tem uma conta? " : "Primeira vez por aqui? "}<button onClick={() => setAuthMode(authMode === "register" ? "login" : "register")}>{authMode === "register" ? "Entre" : "Crie sua conta"}</button></p>
        </>}</div>
      </section>
      <section className="about-strip" id="sobre"><span className="about-symbol"><Icon name="paw" size={28} /></span><p>Mais do que nomes e características.<br /><strong>Uma celebração de cada jeito de ser cão.</strong></p><span className="about-year">CANIS © 2026</span></section>
    </main>
    <footer className="footer"><a className="brand" href="#inicio"><span className="brand-mark"><Icon name="paw" size={20} /></span><span>canis<span className="brand-dot">.</span></span></a><span>Feito com carinho por quem ama cães.</span><a href="#catalogo">Voltar ao topo ↑</a></footer>
    {feedback && <div className={`toast toast-${feedback.type}`} role={feedback.type === "error" ? "alert" : "status"}><span>{feedback.type === "error" ? "!" : "✓"}</span>{feedback.text}<button onClick={() => setFeedback(null)} aria-label="Fechar mensagem">×</button></div>}
  </div>;
}
