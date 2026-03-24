import { useState } from "react";

const DB = {
  usuarios: [
    { id: 1, nome: "Carlos Financeiro", email: "carlos@email.com", senha: "123456", empresa: "CF Empréstimos", telefone: "(11) 99999-0001", pix: "carlos@pix.com",
      clientes: [{ id: 1, nome: "João Silva", cpf: "123.456.789-00", telefone: "(11) 98888-1111", email: "joao@email.com" }],
      contratos: [{ id: 1, clienteId: 1, numeroContrato: "CTR-001", dataInicial: "2025-01-15", valor: 1000, juros: 30, numeroParcelas: 3, periodoDias: 30, observacao: "Pagamento via PIX" }],
    },
  ],
};

function calcularParcelas(contrato) {
  const totalComJuros = contrato.valor * (1 + contrato.juros / 100);
  const valorParcela = totalComJuros / contrato.numeroParcelas;
  const parcelas = [];
  const dataInicio = new Date(contrato.dataInicial + "T00:00:00");
  for (let i = 1; i <= contrato.numeroParcelas; i++) {
    const vencimento = new Date(dataInicio);
    vencimento.setDate(vencimento.getDate() + contrato.periodoDias * i);
    parcelas.push({ numero: i, vencimento, valor: valorParcela });
  }
  return parcelas;
}

function isToday(date) {
  const h = new Date();
  return date.getDate() === h.getDate() && date.getMonth() === h.getMonth() && date.getFullYear() === h.getFullYear();
}

function formatDate(date) { return date.toLocaleDateString("pt-BR"); }
function formatCurrency(v) { return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
function getInitials(nome) { return nome.split(" ").slice(0, 2).map(n => n[0]).join("").toUpperCase(); }

const C = {
  bg: "#080d1a", card: "#0f1829", cardBorder: "#1a2845",
  accent: "#00d4ff", gold: "#f5c542", danger: "#ff4d6d",
  success: "#00e096", text: "#e2e8f0", muted: "#4a6080",
  navBg: "#050a14", purple: "#a855f7",
};

const S = {
  app: { minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'DM Sans','Segoe UI',sans-serif", display: "flex", flexDirection: "column" },
  topBar: { background: C.navBg, borderBottom: `1px solid ${C.cardBorder}`, padding: "0 24px", display: "flex", alignItems: "center", height: 62, gap: 12 },
  logo: { fontFamily: "'Sora',sans-serif", fontWeight: 800, fontSize: 20, color: C.accent, letterSpacing: 1, marginRight: "auto" },
  navBtn: (a) => ({ background: a ? `${C.accent}15` : "transparent", border: a ? `1px solid ${C.accent}40` : "1px solid transparent", color: a ? C.accent : C.muted, borderRadius: 8, padding: "7px 15px", cursor: "pointer", fontWeight: a ? 700 : 500, fontSize: 13, transition: "all .2s" }),
  main: { flex: 1, padding: "32px 24px", maxWidth: 1100, margin: "0 auto", width: "100%", boxSizing: "border-box" },
  pageTitle: { fontSize: 26, fontWeight: 800, fontFamily: "'Sora',sans-serif", marginBottom: 6, color: "#fff" },
  pageSub: { color: C.muted, fontSize: 13, marginBottom: 28 },
  grid3: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 24 },
  statCard: (accent) => ({ background: C.card, border: `1px solid ${accent || C.cardBorder}`, borderRadius: 14, padding: "20px 22px", display: "flex", flexDirection: "column", gap: 6 }),
  statLabel: { fontSize: 11, color: C.muted, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase" },
  statValue: (color) => ({ fontSize: 28, fontWeight: 800, fontFamily: "'Sora',sans-serif", color: color || C.text }),
  card: { background: C.card, border: `1px solid ${C.cardBorder}`, borderRadius: 14, padding: 24, marginBottom: 20 },
  cardTitle: { fontSize: 15, fontWeight: 700, marginBottom: 16, color: "#fff" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { textAlign: "left", padding: "10px 14px", fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 1, textTransform: "uppercase", borderBottom: `1px solid ${C.cardBorder}` },
  td: { padding: "12px 14px", fontSize: 13, borderBottom: `1px solid ${C.cardBorder}22`, verticalAlign: "middle" },
  badge: (color) => ({ display: "inline-block", background: `${color}20`, color, border: `1px solid ${color}40`, borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 700 }),
  btn: (v) => ({ background: v === "primary" ? C.accent : v === "danger" ? C.danger : "transparent", color: v === "ghost" ? C.muted : v === "danger" ? "#fff" : "#000", border: v === "ghost" ? `1px solid ${C.cardBorder}` : "none", borderRadius: 8, padding: "9px 18px", cursor: "pointer", fontWeight: 700, fontSize: 13, transition: "all .15s" }),
  input: { background: "#0a1220", border: `1px solid ${C.cardBorder}`, borderRadius: 8, padding: "10px 14px", color: C.text, fontSize: 14, width: "100%", outline: "none", boxSizing: "border-box" },
  label: { fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 6, display: "block", letterSpacing: 0.5 },
  formGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 20px" },
  fullWidth: { gridColumn: "1 / -1" },
  errorBox: { background: `${C.danger}15`, border: `1px solid ${C.danger}40`, borderRadius: 8, padding: "10px 14px", color: C.danger, fontSize: 13, marginBottom: 16 },
  successBox: { background: `${C.success}15`, border: `1px solid ${C.success}40`, borderRadius: 8, padding: "10px 14px", color: C.success, fontSize: 13, marginBottom: 16 },
};

function AuthScreen({ onLogin }) {
  const [tab, setTab] = useState("login");
  const [lf, setLf] = useState({ email: "", senha: "" });
  const [rf, setRf] = useState({ nome: "", email: "", senha: "", confirmar: "", empresa: "", telefone: "", pix: "" });
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  const handleLogin = () => {
    setErro("");
    const u = DB.usuarios.find(u => u.email === lf.email && u.senha === lf.senha);
    if (!u) return setErro("E-mail ou senha incorretos.");
    onLogin(u);
  };

  const handleCadastro = () => {
    setErro(""); setSucesso("");
    if (!rf.nome || !rf.email || !rf.senha || !rf.empresa) return setErro("Preencha os campos obrigatórios (*).");
    if (rf.senha !== rf.confirmar) return setErro("As senhas não coincidem.");
    if (rf.senha.length < 6) return setErro("A senha deve ter ao menos 6 caracteres.");
    if (DB.usuarios.find(u => u.email === rf.email)) return setErro("E-mail já cadastrado.");
    DB.usuarios.push({ id: Date.now(), clientes: [], contratos: [], ...rf });
    setSucesso("Conta criada! Faça o login.");
    setRf({ nome: "", email: "", senha: "", confirmar: "", empresa: "", telefone: "", pix: "" });
    setTab("login");
  };

  const tabBtn = (t, label) => ({
    flex: 1, padding: "10px", cursor: "pointer", fontWeight: 700, fontSize: 14,
    background: tab === t ? C.accent : "transparent", color: tab === t ? "#000" : C.muted,
    border: "none", borderRadius: 8, transition: "all .2s",
  });

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans','Segoe UI',sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Sora:wght@700;800&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />

      <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "radial-gradient(ellipse at 30% 20%, #00d4ff08 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, #a855f708 0%, transparent 60%)", pointerEvents: "none" }} />

      <div style={{ background: C.card, border: `1px solid ${C.cardBorder}`, borderRadius: 20, padding: "44px 40px", width: "100%", maxWidth: 420, boxSizing: "border-box", position: "relative", zIndex: 1 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>💰</div>
          <div style={{ fontFamily: "'Sora',sans-serif", fontWeight: 800, fontSize: 22, color: C.accent, letterSpacing: 1 }}>EmpréstimoPRO</div>
          <div style={{ color: C.muted, fontSize: 13, marginTop: 4 }}>Plataforma de Controle de Empréstimos</div>
        </div>

        <div style={{ display: "flex", gap: 6, marginBottom: 24, background: "#0a1220", borderRadius: 10, padding: 4 }}>
          <button style={tabBtn("login")} onClick={() => { setTab("login"); setErro(""); setSucesso(""); }}>Entrar</button>
          <button style={tabBtn("cadastro")} onClick={() => { setTab("cadastro"); setErro(""); setSucesso(""); }}>Criar Conta</button>
        </div>

        {erro && <div style={S.errorBox}>⚠ {erro}</div>}
        {sucesso && <div style={S.successBox}>✓ {sucesso}</div>}

        {tab === "login" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={S.label}>E-mail</label>
              <input style={S.input} type="email" placeholder="seu@email.com" value={lf.email} onChange={e => setLf({ ...lf, email: e.target.value })} />
            </div>
            <div>
              <label style={S.label}>Senha</label>
              <input style={S.input} type="password" placeholder="••••••••" value={lf.senha} onChange={e => setLf({ ...lf, senha: e.target.value })} onKeyDown={e => e.key === "Enter" && handleLogin()} />
            </div>
            <button style={{ background: C.accent, color: "#000", border: "none", borderRadius: 10, padding: "12px", fontSize: 15, fontWeight: 800, cursor: "pointer", marginTop: 4, width: "100%" }} onClick={handleLogin}>
              Entrar
            </button>
            <div style={{ textAlign: "center", fontSize: 12, color: C.muted, marginTop: 4 }}>
              Demo: <strong style={{ color: C.accent }}>carlos@email.com</strong> / <strong style={{ color: C.accent }}>123456</strong>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              ["nome", "Nome Completo *", "text", "Seu nome completo"],
              ["empresa", "Empresa / Apelido *", "text", "Ex: CF Empréstimos"],
              ["email", "E-mail *", "email", "seu@email.com"],
              ["telefone", "Telefone", "text", "(11) 99999-0000"],
              ["pix", "Chave PIX", "text", "CPF, e-mail ou telefone"],
              ["senha", "Senha * (mín. 6 caracteres)", "password", "••••••••"],
              ["confirmar", "Confirmar Senha *", "password", "••••••••"],
            ].map(([k, l, t, ph]) => (
              <div key={k}>
                <label style={S.label}>{l}</label>
                <input style={S.input} type={t} placeholder={ph} value={rf[k]} onChange={e => setRf({ ...rf, [k]: e.target.value })} />
              </div>
            ))}
            <button style={{ background: C.accent, color: "#000", border: "none", borderRadius: 10, padding: "12px", fontSize: 15, fontWeight: 800, cursor: "pointer", marginTop: 4, width: "100%" }} onClick={handleCadastro}>
              Criar Conta Grátis
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Inicio({ usuario }) {
  const { clientes, contratos } = usuario;
  const totalEmprestado = contratos.reduce((s, c) => s + c.valor, 0);
  const totalComJuros = contratos.reduce((s, c) => s + c.valor * (1 + c.juros / 100), 0);
  const totalLucro = totalComJuros - totalEmprestado;
  let parcelasHoje = 0;
  contratos.forEach(c => calcularParcelas(c).forEach(p => { if (isToday(p.vencimento)) parcelasHoje++; }));

  return (
    <div>
      <div style={S.pageTitle}>Olá, {usuario.nome.split(" ")[0]} 👋</div>
      <div style={S.pageSub}>{usuario.empresa} — Visão geral dos seus empréstimos</div>
      <div style={S.grid3}>
        <div style={S.statCard(C.accent + "44")}><span style={S.statLabel}>Total Emprestado</span><span style={S.statValue(C.accent)}>{formatCurrency(totalEmprestado)}</span></div>
        <div style={S.statCard(C.gold + "44")}><span style={S.statLabel}>Retorno com Juros</span><span style={S.statValue(C.gold)}>{formatCurrency(totalComJuros)}</span></div>
        <div style={S.statCard(C.success + "44")}><span style={S.statLabel}>Lucro Total</span><span style={S.statValue(C.success)}>{formatCurrency(totalLucro)}</span></div>
      </div>
      <div style={{ ...S.grid3, gridTemplateColumns: "1fr 1fr 1fr" }}>
        <div style={S.statCard()}><span style={S.statLabel}>Contratos Ativos</span><span style={S.statValue()}>{contratos.length}</span></div>
        <div style={S.statCard()}><span style={S.statLabel}>Clientes</span><span style={S.statValue()}>{clientes.length}</span></div>
        <div style={S.statCard(parcelasHoje > 0 ? C.danger + "44" : undefined)}>
          <span style={S.statLabel}>Vencendo Hoje</span>
          <span style={S.statValue(parcelasHoje > 0 ? C.danger : C.text)}>{parcelasHoje} parcela{parcelasHoje !== 1 ? "s" : ""}</span>
        </div>
      </div>
    </div>
  );
}

function Clientes({ usuario, setUsuario }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ nome: "", cpf: "", telefone: "", email: "" });

  const salvar = () => {
    if (!form.nome) return;
    const novos = [...usuario.clientes, { id: Date.now(), ...form }];
    const updated = { ...usuario, clientes: novos };
    const u = DB.usuarios.find(u => u.id === usuario.id);
    if (u) u.clientes = novos;
    setUsuario(updated);
    setForm({ nome: "", cpf: "", telefone: "", email: "" });
    setShowForm(false);
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", marginBottom: 8 }}>
        <div style={{ flex: 1 }}><div style={S.pageTitle}>Clientes</div><div style={S.pageSub}>Seus clientes cadastrados</div></div>
        <button style={S.btn("primary")} onClick={() => setShowForm(!showForm)}>{showForm ? "Cancelar" : "+ Novo Cliente"}</button>
      </div>
      {showForm && (
        <div style={S.card}>
          <div style={S.cardTitle}>Cadastrar Cliente</div>
          <div style={S.formGrid}>
            {[["nome", "Nome Completo"], ["cpf", "CPF"], ["telefone", "Telefone"], ["email", "E-mail"]].map(([k, l]) => (
              <div key={k}><label style={S.label}>{l}</label><input style={S.input} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} placeholder={l} /></div>
            ))}
          </div>
          <div style={{ marginTop: 18 }}><button style={S.btn("primary")} onClick={salvar}>Salvar</button></div>
        </div>
      )}
      <div style={S.card}>
        {usuario.clientes.length === 0 ? <div style={{ textAlign: "center", color: C.muted, padding: "40px 0" }}>Nenhum cliente ainda.</div> : (
          <table style={S.table}>
            <thead><tr>{["Nome", "CPF", "Telefone", "E-mail"].map(h => <th key={h} style={S.th}>{h}</th>)}</tr></thead>
            <tbody>
              {usuario.clientes.map(c => (
                <tr key={c.id}>
                  <td style={S.td}><strong>{c.nome}</strong></td>
                  <td style={S.td}>{c.cpf}</td>
                  <td style={S.td}>{c.telefone}</td>
                  <td style={S.td}>{c.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function Contratos({ usuario, setUsuario }) {
  const emptyForm = { clienteId: "", numeroContrato: "", dataInicial: new Date().toISOString().slice(0, 10), valor: "", juros: 30, numeroParcelas: "", periodoDias: 30, observacao: "" };
  const [showForm, setShowForm] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const totalComJuros = form.valor ? Number(form.valor) * (1 + Number(form.juros) / 100) : 0;
  const valorParcela = totalComJuros && form.numeroParcelas ? totalComJuros / Number(form.numeroParcelas) : 0;

  const abrirNovo = () => { setEditandoId(null); setForm(emptyForm); setShowForm(true); };
  const abrirEditar = (c) => {
    setEditandoId(c.id);
    setForm({ clienteId: String(c.clienteId), numeroContrato: c.numeroContrato, dataInicial: c.dataInicial, valor: String(c.valor), juros: c.juros, numeroParcelas: String(c.numeroParcelas), periodoDias: c.periodoDias, observacao: c.observacao || "" });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const cancelar = () => { setShowForm(false); setEditandoId(null); setForm(emptyForm); };

  const salvar = () => {
    if (!form.clienteId || !form.numeroContrato || !form.valor || !form.numeroParcelas) return;
    let novos;
    if (editandoId) {
      novos = usuario.contratos.map(c => c.id === editandoId
        ? { ...c, ...form, valor: Number(form.valor), juros: Number(form.juros), numeroParcelas: Number(form.numeroParcelas), periodoDias: Number(form.periodoDias) }
        : c);
    } else {
      const novo = { id: Date.now(), ...form, valor: Number(form.valor), juros: Number(form.juros), numeroParcelas: Number(form.numeroParcelas), periodoDias: Number(form.periodoDias) };
      novos = [...usuario.contratos, novo];
    }
    const updated = { ...usuario, contratos: novos };
    const u = DB.usuarios.find(u => u.id === usuario.id);
    if (u) u.contratos = novos;
    setUsuario(updated);
    cancelar();
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", marginBottom: 8 }}>
        <div style={{ flex: 1 }}><div style={S.pageTitle}>Contratos</div><div style={S.pageSub}>Gerencie seus contratos de empréstimo</div></div>
        {!showForm
          ? <button style={S.btn("primary")} onClick={abrirNovo}>+ Novo Contrato</button>
          : <button style={{ background: "transparent", border: `1px solid ${C.cardBorder}`, color: C.muted, borderRadius: 8, padding: "9px 18px", cursor: "pointer", fontWeight: 700, fontSize: 13 }} onClick={cancelar}>Cancelar</button>
        }
      </div>
      {showForm && (
        <div style={{ ...S.card, borderColor: editandoId ? C.gold + "55" : C.cardBorder }}>
          <div style={S.cardTitle}>{editandoId ? "✏️ Editar Contrato" : "📋 Novo Contrato"}</div>
          <div style={S.formGrid}>
            <div>
              <label style={S.label}>Cliente</label>
              <select style={S.input} value={form.clienteId} onChange={e => setForm({ ...form, clienteId: e.target.value })}>
                <option value="">Selecione o cliente</option>
                {usuario.clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </div>
            <div><label style={S.label}>Número do Contrato</label><input style={S.input} value={form.numeroContrato} onChange={e => setForm({ ...form, numeroContrato: e.target.value })} placeholder="CTR-001" /></div>
            <div><label style={S.label}>Data Inicial</label><input style={S.input} type="date" value={form.dataInicial} onChange={e => setForm({ ...form, dataInicial: e.target.value })} /></div>
            <div><label style={S.label}>Valor Emprestado (R$)</label><input style={S.input} type="number" value={form.valor} onChange={e => setForm({ ...form, valor: e.target.value })} placeholder="0,00" /></div>
            <div><label style={S.label}>Juros (%)</label><input style={S.input} type="number" value={form.juros} onChange={e => setForm({ ...form, juros: e.target.value })} /></div>
            <div><label style={S.label}>Número de Parcelas</label><input style={S.input} type="number" value={form.numeroParcelas} onChange={e => setForm({ ...form, numeroParcelas: e.target.value })} placeholder="Ex: 3" /></div>
            <div><label style={S.label}>Período (dias entre parcelas)</label><input style={S.input} type="number" value={form.periodoDias} onChange={e => setForm({ ...form, periodoDias: e.target.value })} placeholder="30" /></div>
            {totalComJuros > 0 && (
              <div style={{ background: "#0a1220", borderRadius: 10, padding: "14px 16px", border: `1px solid ${C.gold}33` }}>
                <div style={{ fontSize: 11, color: C.muted, marginBottom: 6, fontWeight: 700, letterSpacing: 1 }}>RESUMO</div>
                <div style={{ fontSize: 13, marginBottom: 4 }}>Total c/ juros: <strong style={{ color: C.gold }}>{formatCurrency(totalComJuros)}</strong></div>
                {valorParcela > 0 && <div style={{ fontSize: 13 }}>Por parcela: <strong style={{ color: C.accent }}>{formatCurrency(valorParcela)}</strong></div>}
              </div>
            )}
            <div style={S.fullWidth}><label style={S.label}>Observação</label><textarea style={{ ...S.input, minHeight: 80, resize: "vertical" }} value={form.observacao} onChange={e => setForm({ ...form, observacao: e.target.value })} placeholder="Anotações..." /></div>
          </div>
          <div style={{ marginTop: 18, display: "flex", gap: 10 }}>
            <button style={{ background: editandoId ? C.gold : C.accent, color: "#000", border: "none", borderRadius: 8, padding: "10px 22px", cursor: "pointer", fontWeight: 800, fontSize: 13 }} onClick={salvar}>
              {editandoId ? "✓ Salvar Edição" : "Salvar Contrato"}
            </button>
          </div>
        </div>
      )}
      <div style={S.card}>
        {usuario.contratos.length === 0 ? <div style={{ textAlign: "center", color: C.muted, padding: "40px 0" }}>Nenhum contrato ainda.</div> : (
          <table style={S.table}>
            <thead><tr>{["Contrato", "Cliente", "Data", "Valor", "Juros", "Total", "Parcelas", "Período", ""].map(h => <th key={h} style={S.th}>{h}</th>)}</tr></thead>
            <tbody>
              {usuario.contratos.map(c => {
                const cl = usuario.clientes.find(x => String(x.id) === String(c.clienteId));
                const total = c.valor * (1 + c.juros / 100);
                const isEditing = editandoId === c.id;
                return (
                  <tr key={c.id} style={{ background: isEditing ? `${C.gold}08` : "transparent" }}>
                    <td style={S.td}><span style={S.badge(isEditing ? C.gold : C.accent)}>{c.numeroContrato}</span></td>
                    <td style={S.td}><strong>{cl?.nome || "—"}</strong></td>
                    <td style={S.td}>{new Date(c.dataInicial + "T00:00:00").toLocaleDateString("pt-BR")}</td>
                    <td style={S.td}>{formatCurrency(c.valor)}</td>
                    <td style={S.td}><span style={S.badge(C.gold)}>{c.juros}%</span></td>
                    <td style={S.td}><strong style={{ color: C.gold }}>{formatCurrency(total)}</strong></td>
                    <td style={S.td}>{c.numeroParcelas}x</td>
                    <td style={S.td}>{c.periodoDias}d</td>
                    <td style={S.td}>
                      <button
                        onClick={() => isEditing ? cancelar() : abrirEditar(c)}
                        style={{ background: isEditing ? `${C.gold}20` : `${C.accent}15`, color: isEditing ? C.gold : C.accent, border: `1px solid ${isEditing ? C.gold : C.accent}40`, borderRadius: 7, padding: "5px 14px", cursor: "pointer", fontWeight: 700, fontSize: 12, whiteSpace: "nowrap" }}>
                        {isEditing ? "✕ Cancelar" : "✏ Editar"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function Vencimentos({ usuario }) {
  const hoje = new Date();
  const todas = [];
  usuario.contratos.forEach(c => {
    const cl = usuario.clientes.find(x => String(x.id) === String(c.clienteId));
    calcularParcelas(c).forEach(p => todas.push({ ...p, contrato: c, clienteNome: cl?.nome || "—" }));
  });
  todas.sort((a, b) => a.vencimento - b.vencimento);
  const parcelasHoje = todas.filter(p => isToday(p.vencimento));
  const totalAReceber = todas.reduce((s, p) => s + p.valor, 0);
  const totalHoje = parcelasHoje.reduce((s, p) => s + p.valor, 0);

  return (
    <div>
      <div style={S.pageTitle}>Vencimentos</div>
      <div style={S.pageSub}>Controle de parcelas e recebimentos</div>
      <div style={S.grid3}>
        <div style={S.statCard(C.accent + "44")}><span style={S.statLabel}>Parcelas a Receber</span><span style={S.statValue(C.accent)}>{todas.length}</span></div>
        <div style={S.statCard(C.gold + "44")}><span style={S.statLabel}>Valores a Receber</span><span style={S.statValue(C.gold)}>{formatCurrency(totalAReceber)}</span></div>
        <div style={S.statCard(parcelasHoje.length > 0 ? C.danger + "44" : C.cardBorder)}>
          <span style={S.statLabel}>Vencimento Hoje</span>
          <span style={S.statValue(parcelasHoje.length > 0 ? C.danger : C.muted)}>{parcelasHoje.length > 0 ? formatCurrency(totalHoje) : "Nenhum"}</span>
          {parcelasHoje.length > 0 && <span style={{ fontSize: 12, color: C.danger }}>{parcelasHoje.length} parcela{parcelasHoje.length !== 1 ? "s" : ""}</span>}
        </div>
      </div>
      {parcelasHoje.length > 0 && (
        <div style={{ ...S.card, borderColor: C.danger + "55" }}>
          <div style={{ ...S.cardTitle, color: C.danger }}>⚠ Vencendo Hoje</div>
          <table style={S.table}>
            <thead><tr>{["Cliente", "Contrato", "Parcela", "Valor"].map(h => <th key={h} style={S.th}>{h}</th>)}</tr></thead>
            <tbody>
              {parcelasHoje.map((p, i) => (
                <tr key={i}>
                  <td style={S.td}><strong>{p.clienteNome}</strong></td>
                  <td style={S.td}><span style={S.badge(C.accent)}>{p.contrato.numeroContrato}</span></td>
                  <td style={S.td}>{p.numero}/{p.contrato.numeroParcelas}</td>
                  <td style={S.td}><strong style={{ color: C.danger }}>{formatCurrency(p.valor)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div style={S.card}>
        <div style={S.cardTitle}>Todas as Parcelas</div>
        {todas.length === 0 ? <div style={{ textAlign: "center", color: C.muted, padding: "30px 0" }}>Nenhuma parcela ainda.</div> : (
          <table style={S.table}>
            <thead><tr>{["Cliente", "Contrato", "Parcela", "Vencimento", "Valor", "Status"].map(h => <th key={h} style={S.th}>{h}</th>)}</tr></thead>
            <tbody>
              {todas.map((p, i) => {
                const atrasado = p.vencimento < hoje && !isToday(p.vencimento);
                const hj = isToday(p.vencimento);
                const status = atrasado ? "Vencido" : hj ? "Hoje" : "Pendente";
                const sc = atrasado ? C.danger : hj ? C.gold : C.muted;
                return (
                  <tr key={i}>
                    <td style={S.td}>{p.clienteNome}</td>
                    <td style={S.td}><span style={S.badge(C.accent)}>{p.contrato.numeroContrato}</span></td>
                    <td style={S.td}>{p.numero}/{p.contrato.numeroParcelas}</td>
                    <td style={S.td}>{formatDate(p.vencimento)}</td>
                    <td style={S.td}><strong>{formatCurrency(p.valor)}</strong></td>
                    <td style={S.td}><span style={S.badge(sc)}>{status}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function Perfil({ usuario, setUsuario, onLogout }) {
  const [form, setForm] = useState({ nome: usuario.nome, empresa: usuario.empresa, telefone: usuario.telefone || "" });
  const [senhaForm, setSenhaForm] = useState({ atual: "", nova: "", confirmar: "" });
  const [saved, setSaved] = useState(false);
  const [senhaErro, setSenhaErro] = useState("");
  const [senhaSucesso, setSenhaSucesso] = useState(false);

  const salvarPerfil = () => {
    const u = DB.usuarios.find(u => u.id === usuario.id);
    if (u) Object.assign(u, form);
    setUsuario({ ...usuario, ...form });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const trocarSenha = () => {
    setSenhaErro(""); setSenhaSucesso(false);
    if (senhaForm.atual !== usuario.senha) return setSenhaErro("Senha atual incorreta.");
    if (senhaForm.nova.length < 6) return setSenhaErro("A nova senha deve ter ao menos 6 caracteres.");
    if (senhaForm.nova !== senhaForm.confirmar) return setSenhaErro("As senhas não coincidem.");
    const u = DB.usuarios.find(u => u.id === usuario.id);
    if (u) u.senha = senhaForm.nova;
    setUsuario({ ...usuario, senha: senhaForm.nova });
    setSenhaSucesso(true);
    setSenhaForm({ atual: "", nova: "", confirmar: "" });
    setTimeout(() => setSenhaSucesso(false), 2500);
  };

  return (
    <div>
      <div style={S.pageTitle}>Meu Perfil</div>
      <div style={S.pageSub}>Gerencie as informações da sua conta</div>

      <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 24, background: C.card, border: `1px solid ${C.cardBorder}`, borderRadius: 14, padding: "20px 24px" }}>
        <div style={{ width: 68, height: 68, borderRadius: "50%", background: `linear-gradient(135deg, ${C.accent}, ${C.purple})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 800, color: "#000", fontFamily: "'Sora',sans-serif", flexShrink: 0 }}>
          {getInitials(usuario.nome)}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#fff" }}>{usuario.nome}</div>
          <div style={{ fontSize: 13, color: C.muted }}>{usuario.empresa}</div>
          <div style={{ fontSize: 12, color: C.accent, marginTop: 3 }}>{usuario.email}</div>
        </div>
        <button style={{ background: C.danger, color: "#fff", border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer", fontWeight: 700, fontSize: 13 }} onClick={onLogout}>
          Sair da Conta
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div style={S.card}>
          <div style={S.cardTitle}>Informações Pessoais</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[["nome", "Nome Completo"], ["empresa", "Empresa / Apelido"], ["telefone", "Telefone"]].map(([k, l]) => (
              <div key={k}><label style={S.label}>{l}</label><input style={S.input} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} /></div>
            ))}
            <div><label style={S.label}>E-mail (não editável)</label><input style={{ ...S.input, opacity: 0.5 }} value={usuario.email} disabled /></div>
            <button style={{ background: saved ? C.success : C.accent, color: "#000", border: "none", borderRadius: 10, padding: "12px", fontSize: 14, fontWeight: 800, cursor: "pointer", width: "100%" }} onClick={salvarPerfil}>
              {saved ? "✓ Salvo!" : "Salvar Alterações"}
            </button>
          </div>
        </div>

        <div style={S.card}>
          <div style={S.cardTitle}>Alterar Senha</div>
          {senhaErro && <div style={S.errorBox}>⚠ {senhaErro}</div>}
          {senhaSucesso && <div style={S.successBox}>✓ Senha alterada com sucesso!</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[["atual", "Senha Atual"], ["nova", "Nova Senha"], ["confirmar", "Confirmar Nova Senha"]].map(([k, l]) => (
              <div key={k}><label style={S.label}>{l}</label><input style={S.input} type="password" placeholder="••••••••" value={senhaForm[k]} onChange={e => setSenhaForm({ ...senhaForm, [k]: e.target.value })} /></div>
            ))}
            <button style={{ background: C.accent, color: "#000", border: "none", borderRadius: 10, padding: "12px", fontSize: 14, fontWeight: 800, cursor: "pointer", width: "100%", marginTop: 4 }} onClick={trocarSenha}>
              Alterar Senha
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [page, setPage] = useState("inicio");

  if (!usuario) return <AuthScreen onLogin={(u) => { setUsuario({ ...u }); setPage("inicio"); }} />;

  const pages = [
    { id: "inicio", label: "Início" },
    { id: "clientes", label: "Clientes" },
    { id: "contratos", label: "Contratos" },
    { id: "vencimentos", label: "Vencimentos" },
    { id: "perfil", label: "Meu Perfil" },
  ];

  return (
    <div style={S.app}>
      <link href="https://fonts.googleapis.com/css2?family=Sora:wght@700;800&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <div style={S.topBar}>
        <div style={S.logo}>💰 EmpréstimoPRO</div>
        <nav style={{ display: "flex", gap: 4 }}>
          {pages.map(p => (
            <button key={p.id} style={S.navBtn(page === p.id)} onClick={() => setPage(p.id)}>{p.label}</button>
          ))}
        </nav>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: 16, paddingLeft: 16, borderLeft: `1px solid ${C.cardBorder}` }}>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: `linear-gradient(135deg, ${C.accent}, ${C.purple})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: "#000", cursor: "pointer" }} onClick={() => setPage("perfil")}>
            {getInitials(usuario.nome)}
          </div>
          <div style={{ fontSize: 13, color: C.text, fontWeight: 600 }}>{usuario.nome.split(" ")[0]}</div>
        </div>
      </div>
      <div style={S.main}>
        {page === "inicio" && <Inicio usuario={usuario} />}
        {page === "clientes" && <Clientes usuario={usuario} setUsuario={setUsuario} />}
        {page === "contratos" && <Contratos usuario={usuario} setUsuario={setUsuario} />}
        {page === "vencimentos" && <Vencimentos usuario={usuario} />}
        {page === "perfil" && <Perfil usuario={usuario} setUsuario={setUsuario} onLogout={() => { setUsuario(null); setPage("inicio"); }} />}
      </div>
    </div>
  );
}
