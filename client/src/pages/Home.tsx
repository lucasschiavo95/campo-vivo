import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, CalendarDays, Check, ChevronDown,
  ChevronRight, CircleAlert, CloudRain, CloudSun, FileBarChart, Filter, Gauge,
  LayoutDashboard, Leaf, LogOut, Map, Menu, MoreHorizontal, Package, Pencil, Plus,
  Search, Settings, Sprout, ThermometerSun, Tractor, TrendingUp, Users, Wallet,
  Wheat, Wind, Wrench, X, MapPin, Droplets,
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip as ChartTooltip,
  XAxis, YAxis,
} from "recharts";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { farmRecordMeta, type FarmRecordDetails, type FarmRecordRow, type FarmRecordType } from "@shared/farm";

// One account can only see and change records belonging to that account.
type Section = "overview" | FarmRecordType | "weather" | "reports";
type NavItem = { id: Section; label: string; icon: typeof LayoutDashboard };
const navigation: { label: string; items: NavItem[] }[] = [
  { label: "FAZENDA", items: [{ id: "overview", label: "Visão geral", icon: LayoutDashboard }, { id: "harvest", label: "Safras", icon: Wheat }, { id: "field", label: "Talhões", icon: Map }, { id: "operation", label: "Operações", icon: Activity }] },
  { label: "RECURSOS", items: [{ id: "inventory", label: "Estoque e insumos", icon: Package }, { id: "machinery", label: "Máquinas", icon: Tractor }, { id: "team", label: "Equipe", icon: Users }] },
  { label: "GESTÃO", items: [{ id: "weather", label: "Clima", icon: CloudSun }, { id: "finance", label: "Financeiro", icon: Wallet }, { id: "reports", label: "Relatórios", icon: FileBarChart }] },
];
const recordTypeForSection: Partial<Record<Section, FarmRecordType>> = {
  harvest: "harvest", field: "field", operation: "operation", inventory: "inventory",
  machinery: "machinery", team: "team", finance: "finance", overview: "operation",
  weather: "operation", reports: "finance",
};
const sectionTitles: Record<Section, { title: string; subtitle: string }> = {
  overview: { title: "Visão geral", subtitle: "Uma leitura rápida dos registros da sua fazenda." },
  harvest: { title: "Safras", subtitle: "Registre culturas, ciclos, etapas e estimativas." },
  field: { title: "Talhões", subtitle: "Organize áreas produtivas e acompanhe sua situação." },
  operation: { title: "Operações", subtitle: "Planeje e consulte as atividades registradas no campo." },
  inventory: { title: "Estoque e insumos", subtitle: "Registre quantidades, categorias e necessidades de reposição." },
  machinery: { title: "Máquinas", subtitle: "Acompanhe equipamentos, uso e manutenção." },
  team: { title: "Equipe", subtitle: "Mantenha funções e frentes de trabalho organizadas." },
  weather: { title: "Clima", subtitle: "Área reservada para informações meteorológicas." },
  finance: { title: "Financeiro", subtitle: "Registre receitas e despesas da propriedade." },
  reports: { title: "Relatórios", subtitle: "Resumo calculado a partir dos registros salvos." },
};
const addLabels: Record<FarmRecordType, string> = {
  harvest: "Adicionar cultura", field: "Adicionar talhão", operation: "Registrar atividade",
  inventory: "Adicionar insumo", machinery: "Adicionar máquina", team: "Adicionar colaborador",
  finance: "Adicionar lançamento",
};
const typeIcons: Record<FarmRecordType, typeof LayoutDashboard> = {
  harvest: Wheat, field: Map, operation: Activity, inventory: Package,
  machinery: Tractor, team: Users, finance: Wallet,
};

function numberValue(value?: string): number {
  if (!value) return 0;
  const cleaned = value.replace(/[^\d,.-]/g, "");
  const normalized = /,\d{1,3}$/.test(cleaned)
    ? cleaned.replace(/\./g, "").replace(",", ".")
    : cleaned.replace(/,/g, "");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}
function formatAmount(value: number, digits = 0) {
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: digits }).format(value);
}
function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(value);
}
function localDate(value: Date | string) {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}
function statusTone(value = "") {
  const s = value.toLocaleLowerCase("pt-BR");
  if (s.includes("atenção") || s.includes("mínimo") || s.includes("reposição") || s.includes("manutenção") || s.includes("pendente")) return "amber";
  if (s.includes("conclu") || s.includes("pago") || s.includes("disponível") || s.includes("normal")) return "green";
  if (s.includes("andamento") || s.includes("program") || s.includes("previst")) return "blue";
  return "gray";
}
function initials(name?: string | null) {
  return (name || "Conta").trim().split(/\s+/).slice(0, 2).map((s) => s[0]?.toLocaleUpperCase("pt-BR") ?? "").join("");
}

function Logo() {
  return <div className="brand"><div className="brand-mark"><Sprout size={22} strokeWidth={2.1} /></div><div><strong>campo vivo</strong><span>GESTÃO RURAL</span></div></div>;
}
function StatusPill({ children, tone = "green" }: { children: ReactNode; tone?: string }) {
  return <span className={`status-pill tone-${tone}`}><i />{children}</span>;
}
function Progress({ value, color = "green" }: { value: number; color?: string }) {
  const safeValue = Math.max(0, Math.min(100, value));
  return <div className={`progress-track ${color}`}><span style={{ width: `${safeValue}%` }} /></div>;
}
function MetricCard({ label, value, unit, icon, color, note }: { label: string; value: string; unit?: string; icon: ReactNode; color: string; note: string }) {
  return <article className="metric-card"><div className="metric-top"><span>{label}</span><div className={`metric-icon ${color}`}>{icon}</div></div><div className="metric-value">{value}<small>{unit}</small></div><div className="metric-bottom"><span>{note}</span></div></article>;
}
function PageHeading({ section, onAdd }: { section: Section; onAdd: () => void }) {
  const copy = sectionTitles[section];
  const type = recordTypeForSection[section];
  return <div className="page-heading"><div><div className="eyebrow">CAMPO VIVO <span>·</span> DADOS DA SUA CONTA</div><h1>{copy.title}</h1><p>{copy.subtitle}</p></div><div className="heading-actions"><button className="button button-secondary hide-small" onClick={() => window.print()}><FileBarChart size={16} /> Imprimir</button><button className="button button-primary" onClick={onAdd}><Plus size={17} /> {type ? addLabels[type] : "Registrar atividade"}</button></div></div>;
}

function buildFinanceMonths(records: FarmRecordRow[]) {
  const now = new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const key = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, "0")}`;
    const total = { month: new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(monthDate), receitas: 0, despesas: 0 };
    for (const record of records) {
      if (record.recordType !== "finance") continue;
      const created = new Date(record.createdAt);
      const recordKey = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, "0")}`;
      if (recordKey !== key) continue;
      const amount = numberValue(record.details.amount);
      if ((record.details.type || "").toLocaleLowerCase("pt-BR").includes("receita")) total.receitas += amount;
      else if ((record.details.type || "").toLocaleLowerCase("pt-BR").includes("despesa")) total.despesas += amount;
    }
    return total;
  });
}
function FinanceChart({ records }: { records: FarmRecordRow[] }) {
  const data = buildFinanceMonths(records);
  const hasValues = data.some((row) => row.receitas || row.despesas);
  if (!hasValues) return <EmptyState icon={<Wallet size={18} />} title="Ainda sem lançamentos financeiros" detail="Cadastre receitas e despesas para visualizar o fluxo." />;
  return <><div className="chart-legend"><span><i className="legend-revenue" /> Receitas</span><span><i className="legend-expense" /> Despesas</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}><defs><linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2e7d59" stopOpacity={0.18} /><stop offset="95%" stopColor="#2e7d59" stopOpacity={0} /></linearGradient><linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#d7a34b" stopOpacity={0.13} /><stop offset="95%" stopColor="#d7a34b" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#e9eee8" strokeDasharray="3 4" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#8b958e", fontSize: 11 }} dy={8} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#8b958e", fontSize: 10 }} tickFormatter={(value) => `R$${formatAmount(value / 1000)}k`} /><ChartTooltip formatter={(value) => [formatCurrency(Number(value)), ""]} contentStyle={{ border: "1px solid #e5eae4", borderRadius: 10, fontSize: 12 }} /><Area type="monotone" dataKey="receitas" name="Receitas" stroke="#32845d" strokeWidth={2.5} fill="url(#revenueFill)" activeDot={{ r: 4 }} /><Area type="monotone" dataKey="despesas" name="Despesas" stroke="#d7a34b" strokeWidth={2.5} fill="url(#expenseFill)" activeDot={{ r: 4 }} /></AreaChart></ResponsiveContainer></div></>;
}
function EmptyState({ icon, title, detail, action }: { icon: ReactNode; title: string; detail: string; action?: ReactNode }) {
  return <div className="empty-records"><div className="empty-record-icon">{icon}</div><strong>{title}</strong><span>{detail}</span>{action}</div>;
}

function Overview({ records, onOpen, onAdd }: { records: FarmRecordRow[]; onOpen: (section: Section) => void; onAdd: () => void }) {
  const fields = records.filter((r) => r.recordType === "field");
  const harvests = records.filter((r) => r.recordType === "harvest");
  const operations = records.filter((r) => r.recordType === "operation");
  const finance = records.filter((r) => r.recordType === "finance");
  const areaRows = fields.length ? fields : harvests;
  const area = areaRows.reduce((sum, r) => sum + numberValue(r.details.areaHa), 0);
  const yields = harvests.map((r) => numberValue(r.details.expectedYield)).filter((v) => v > 0);
  const averageYield = yields.length ? yields.reduce((a, b) => a + b, 0) / yields.length : 0;
  const revenue = finance.filter((r) => (r.details.type || "").toLocaleLowerCase("pt-BR").includes("receita")).reduce((sum, r) => sum + numberValue(r.details.amount), 0);
  const expenses = finance.filter((r) => (r.details.type || "").toLocaleLowerCase("pt-BR").includes("despesa")).reduce((sum, r) => sum + numberValue(r.details.amount), 0);
  const dayStart = new Date(); dayStart.setHours(0, 0, 0, 0);
  const opsToday = operations.filter((r) => new Date(r.createdAt) >= dayStart).length;
  const recent = [...records].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 3);
  const inventory = records.filter((r) => r.recordType === "inventory");
  const lowStock = inventory.filter((r) => r.details.minimum && numberValue(r.details.quantity) <= numberValue(r.details.minimum));
  const crops = harvests.slice(0, 3);
  return <>
    <div className="season-banner"><div className="season-mark"><Wheat size={21} /></div><div className="season-copy"><span>SAFRAS CADASTRADAS</span><strong>{harvests.length ? `${harvests.length} cultura(s) no cadastro` : "Comece adicionando uma cultura"}</strong></div><div className="season-progress"><div><span>Área cadastrada</span><strong>{area ? `${formatAmount(area, 1)} ha` : "—"}</strong></div><Progress value={area > 0 ? 100 : 0} /></div><button className="text-link" onClick={() => onOpen("harvest")}>Ver safras <ChevronRight size={15} /></button></div>
    <div className="metrics-grid">
      <MetricCard label="Área cadastrada" value={area ? formatAmount(area, 1) : "—"} unit={area ? "ha" : ""} icon={<Map size={18} />} color="sage" note={area ? `de ${areaRows.length} registro(s)` : "Adicione talhões ou safras"} />
      <MetricCard label="Produção estimada" value={averageYield ? formatAmount(averageYield, 1) : "—"} unit={averageYield ? "sc/ha" : ""} icon={<Sprout size={18} />} color="gold" note={averageYield ? `${yields.length} estimativa(s) cadastrada(s)` : "Adicione estimativas de safra"} />
      <MetricCard label="Despesas registradas" value={expenses ? formatCurrency(expenses) : "—"} icon={<Wallet size={18} />} color="blue" note={expenses ? `${finance.length} lançamento(s) financeiro(s)` : "Sem lançamentos financeiros"} />
      <MetricCard label="Atividades registradas hoje" value={opsToday ? String(opsToday) : "0"} icon={<Activity size={18} />} color="lilac" note={`${operations.length} atividade(s) no total`} />
    </div>
    <div className="main-grid">
      <section className="panel crop-panel"><div className="panel-heading"><div><div className="panel-kicker">REGISTROS SALVOS</div><h2>Safras e culturas</h2></div><button className="text-link" onClick={() => onOpen("harvest")}>Abrir <ChevronRight size={15} /></button></div>{crops.length ? <div className="crop-list">{crops.map((crop) => <div className="crop-row" key={crop.id}><div className="crop-icon"><Leaf size={17} /></div><div className="crop-info"><div className="crop-name-line"><strong>{crop.title}</strong><span>{crop.details.areaHa ? `${crop.details.areaHa} ha` : "Área não informada"}</span></div><div className="crop-stage">{[crop.details.season, crop.details.phase].filter(Boolean).join(" · ") || "Etapa não informada"}</div><Progress value={numberValue(crop.details.progress)} /><div className="crop-foot"><span>{crop.details.variety || "Variedade não informada"}</span><b>{crop.details.progress ? `${crop.details.progress}%` : "Sem progresso"}</b></div></div></div>)}</div> : <EmptyState icon={<Wheat size={18} />} title="Nenhuma safra cadastrada" detail="As culturas e estimativas aparecem aqui depois de adicionadas." action={<button className="text-link" onClick={() => onOpen("harvest")}>Adicionar cultura <ChevronRight size={14} /></button>} />}<button className="panel-link" onClick={() => onOpen("harvest")}>Ver todas as safras <ChevronRight size={15} /></button></section>
      <section className="panel weather-panel"><div className="panel-heading"><div><div className="panel-kicker">SEM FONTE METEOROLÓGICA CONECTADA</div><h2>Clima na fazenda</h2></div><button className="text-link" onClick={() => onOpen("weather")}>Detalhes <ChevronRight size={15} /></button></div><div className="weather-main"><div className="weather-illustration"><CloudSun size={51} strokeWidth={1.4} /></div><div><strong>—</strong><span>Conecte uma fonte de clima</span></div><div className="weather-location"><MapPin size={13} /> Local não definido</div></div><div className="weather-note"><CircleAlert size={14} /> Não há previsão real disponível. Este painel não apresenta dados meteorológicos fictícios.</div></section>
    </div>
    <div className="main-grid lower-grid"><section className="panel operations-panel"><div className="panel-heading"><div><div className="panel-kicker">DADOS SALVOS NA SUA CONTA</div><h2>Atividades recentes</h2></div><button className="text-link" onClick={() => onOpen("operation")}>Ver operações <ChevronRight size={15} /></button></div>{operations.length ? <div className="operation-list">{operations.slice(0, 4).map((r) => <div className="operation-row" key={r.id}><time>{r.details.time || localDate(r.createdAt)}</time><div className="timeline-dot green" /><div className="operation-description"><strong>{r.title}</strong><span>{[r.details.field, r.details.assignee].filter(Boolean).join(" · ") || "Detalhes não informados"}</span></div><StatusPill tone={statusTone(r.details.status)}>{r.details.status || "Registrada"}</StatusPill></div>)}</div> : <EmptyState icon={<Activity size={18} />} title="Nenhuma atividade registrada" detail="Registre uma operação para começar a acompanhar o trabalho de campo." action={<button className="button button-primary" onClick={onAdd}><Plus size={14} /> Registrar atividade</button>} />}</section><section className="panel finance-panel"><div className="panel-heading"><div><div className="panel-kicker">LANÇAMENTOS PERSISTIDOS</div><h2>Resumo financeiro</h2></div><button className="text-link" onClick={() => onOpen("finance")}>Abrir <ChevronRight size={15} /></button></div><div className="finance-summary"><strong>{revenue || expenses ? formatCurrency(revenue - expenses) : "—"}</strong><span><TrendingUp size={14} /> saldo calculado</span></div><FinanceChart records={records} /></section></div>
    <section className="panel activity-panel"><div className="panel-heading"><div><div className="panel-kicker">ÚLTIMAS ALTERAÇÕES</div><h2>Registros da sua conta</h2></div><span className="count-badge">{records.length} registros</span></div>{recent.length ? <div className="recent-list">{recent.map((r) => { const Icon = typeIcons[r.recordType]; return <div className="recent-item" key={r.id}><div className="recent-icon"><Icon size={16} /></div><div><strong>{r.title}</strong><span>{farmRecordMeta[r.recordType].label} · {localDate(r.createdAt)}</span></div></div>; })}</div> : <EmptyState icon={<FileBarChart size={18} />} title="Seu painel ainda está vazio" detail="Adicione uma safra, talhão, insumo ou atividade. Os registros serão salvos no banco da sua conta." />}<div className="table-foot">Acesso restrito à sua conta Manus. Nenhum dado de exemplo é exibido.</div></section>
    {lowStock.length > 0 && <div className="panel low-stock-banner"><CircleAlert size={17} /><span>{lowStock.length} item(ns) de estoque estão no limite ou abaixo do mínimo registrado.</span><button className="text-link" onClick={() => onOpen("inventory")}>Ver estoque <ChevronRight size={14} /></button></div>}
  </>;
}

function recordColumns(type: FarmRecordType): { label: string; key: string }[] {
  const columns: Record<FarmRecordType, { label: string; key: string }[]> = {
    harvest: [{ label: "Safra", key: "season" }, { label: "Variedade", key: "variety" }, { label: "Área", key: "areaHa" }, { label: "Etapa", key: "phase" }, { label: "Estimativa", key: "expectedYield" }, { label: "Progresso", key: "progress" }],
    field: [{ label: "Cultura", key: "crop" }, { label: "Área", key: "areaHa" }, { label: "Etapa", key: "stage" }, { label: "Progresso", key: "progress" }, { label: "Situação", key: "status" }],
    operation: [{ label: "Talhão / local", key: "field" }, { label: "Horário", key: "time" }, { label: "Responsável", key: "assignee" }, { label: "Situação", key: "status" }],
    inventory: [{ label: "Categoria", key: "category" }, { label: "Quantidade", key: "quantity" }, { label: "Unidade", key: "unit" }, { label: "Mínimo", key: "minimum" }, { label: "Situação", key: "status" }],
    machinery: [{ label: "Identificação", key: "identifier" }, { label: "Atividade / local", key: "activity" }, { label: "Horímetro", key: "hours" }, { label: "Situação", key: "status" }],
    team: [{ label: "Função", key: "role" }, { label: "Frente atual", key: "assignment" }, { label: "Turno", key: "shift" }, { label: "Situação", key: "status" }],
    finance: [{ label: "Tipo", key: "type" }, { label: "Categoria", key: "category" }, { label: "Valor", key: "amount" }, { label: "Data", key: "dueDate" }, { label: "Situação", key: "status" }],
  };
  return columns[type];
}
function displayValue(record: FarmRecordRow, key: string) {
  const value = record.details[key];
  if (!value) return "—";
  if (key === "areaHa") return `${formatAmount(numberValue(value), 1)} ha`;
  if (key === "progress") return `${formatAmount(numberValue(value))}%`;
  if (key === "amount") return formatCurrency(numberValue(value));
  return value;
}
function RecordsView({ type, records, search, onAdd, onEdit, onRemove, removingId, savingId }: { type: FarmRecordType; records: FarmRecordRow[]; search: string; onAdd: () => void; onEdit: (record: FarmRecordRow) => void; onRemove: (record: FarmRecordRow) => void; removingId?: number; savingId?: number }) {
  const query = search.trim().toLocaleLowerCase("pt-BR");
  const rows = records.filter((r) => r.recordType === type && (!query || `${r.title} ${Object.values(r.details).join(" ")}`.toLocaleLowerCase("pt-BR").includes(query)));
  const meta = farmRecordMeta[type];
  const Icon = typeIcons[type];
  return <section className="panel data-panel">
    <div className="table-toolbar"><div><div className="panel-kicker">REGISTROS PERSISTENTES</div><h2>{meta.label} <span className="count-badge">{rows.length}</span></h2></div><button className="button button-secondary" onClick={onAdd}><Plus size={15} /> {addLabels[type]}</button></div>
    {rows.length ? <div className="data-table-wrap"><table><thead><tr><th>Nome / registro</th>{recordColumns(type).map((c) => <th key={c.key}>{c.label}</th>)}<th>Incluído</th><th>Ações</th></tr></thead><tbody>{rows.map((record) => <tr key={record.id}><td><strong>{record.title}</strong></td>{recordColumns(type).map((c) => <td key={c.key}>{c.key === "status" && record.details[c.key] ? <StatusPill tone={statusTone(record.details[c.key])}>{record.details[c.key]}</StatusPill> : displayValue(record, c.key)}</td>)}<td>{localDate(record.createdAt)}</td><td><div className="record-row-actions"><button className="edit-record" title={`Editar ${record.title}`} aria-label={`Editar ${record.title}`} disabled={savingId === record.id} onClick={() => onEdit(record)}><Pencil size={15} /></button><button className="delete-record" title={`Excluir ${record.title}`} aria-label={`Excluir ${record.title}`} disabled={removingId === record.id} onClick={() => onRemove(record)}><X size={15} /></button></div></td></tr>)}</tbody></table></div> : <EmptyState icon={<Icon size={19} />} title={query ? "Nenhum resultado" : `Nenhum registro de ${meta.singular}`} detail={query ? "Tente outra busca ou limpe o filtro." : "Cadastre um registro para começar. Ele ficará salvo na sua conta e estará disponível quando você voltar."} action={!query && <button className="button button-primary" onClick={onAdd}><Plus size={14} /> {addLabels[type]}</button>} />}
    <div className="table-foot">{rows.length} registro(s) nesta categoria · sincronizados com o banco de dados da sua conta.</div>
  </section>;
}

function FinanceView({ records, onAdd, onEdit, onRemove, removingId, savingId }: { records: FarmRecordRow[]; onAdd: () => void; onEdit: (record: FarmRecordRow) => void; onRemove: (record: FarmRecordRow) => void; removingId?: number; savingId?: number }) {
  const finance = records.filter((r) => r.recordType === "finance");
  const revenue = finance.filter((r) => (r.details.type || "").toLocaleLowerCase("pt-BR").includes("receita")).reduce((sum, r) => sum + numberValue(r.details.amount), 0);
  const expenses = finance.filter((r) => (r.details.type || "").toLocaleLowerCase("pt-BR").includes("despesa")).reduce((sum, r) => sum + numberValue(r.details.amount), 0);
  return <><div className="metrics-grid mini-metrics"><MetricCard label="Receitas registradas" value={revenue ? formatCurrency(revenue) : "—"} icon={<TrendingUp size={18} />} color="sage" note={`${finance.filter((r) => (r.details.type || "").toLocaleLowerCase("pt-BR").includes("receita")).length} lançamento(s)`} /><MetricCard label="Despesas registradas" value={expenses ? formatCurrency(expenses) : "—"} icon={<Wallet size={18} />} color="gold" note={`${finance.filter((r) => (r.details.type || "").toLocaleLowerCase("pt-BR").includes("despesa")).length} lançamento(s)`} /><MetricCard label="Saldo registrado" value={revenue || expenses ? formatCurrency(revenue - expenses) : "—"} icon={<Gauge size={18} />} color="blue" note="Receitas menos despesas" /></div><section className="panel data-panel finance-detail"><div className="table-toolbar"><div><div className="panel-kicker">MOVIMENTAÇÕES DA SUA CONTA</div><h2>Fluxo dos últimos seis meses</h2></div><button className="button button-primary" onClick={onAdd}><Plus size={15} /> Lançamento</button></div><div className="large-chart"><FinanceChart records={records} /></div><div className="table-foot">O gráfico usa a data de inclusão do lançamento. Os totais refletem somente registros salvos nesta conta.</div></section><RecordsView type="finance" records={records} search="" onAdd={onAdd} onEdit={onEdit} onRemove={onRemove} removingId={removingId} savingId={savingId} /></>;
}
function WeatherView() {
  return <><div className="weather-detail-banner"><div className="weather-large-icon"><CloudSun size={52} /></div><div><div className="panel-kicker">FONTE NÃO CONECTADA</div><h2>Dados meteorológicos indisponíveis</h2><p>O painel não apresenta previsão ou medições fictícias.</p></div></div><div className="weather-detail-grid"><div className="panel weather-stat-card"><ThermometerSun /><span>Temperatura</span><strong>—</strong></div><div className="panel weather-stat-card"><Droplets /><span>Umidade relativa</span><strong>—</strong></div><div className="panel weather-stat-card"><Wind /><span>Vento</span><strong>—</strong></div><div className="panel weather-stat-card"><CloudRain /><span>Precipitação</span><strong>—</strong></div></div><div className="panel weather-disclaimer"><CircleAlert size={17} /><div><strong>Integração de clima não configurada</strong><p>O banco salva seus registros da fazenda; para previsões meteorológicas reais será necessário conectar uma fonte de clima.</p></div></div></>;
}
function ReportsView({ records, onOpen }: { records: FarmRecordRow[]; onOpen: (section: Section) => void }) {
  const counts = farmRecordMeta;
  return <><div className="report-cards">{(Object.keys(counts) as FarmRecordType[]).map((type) => { const Icon = typeIcons[type]; const count = records.filter((r) => r.recordType === type).length; return <button className="panel report-card" key={type} onClick={() => onOpen(type)}><div className="report-icon"><Icon size={18} /></div><div><strong>{counts[type].label}</strong><span>{count} registro(s) salvos</span></div><ChevronRight /></button>; })}</div><section className="panel report-note"><FileBarChart size={21} /><div><strong>Relatórios calculados com seus próprios registros</strong><p>Nenhum indicador é preenchido com números de exemplo. Adicione dados nas seções correspondentes para compor os resumos. Use Imprimir para salvar uma cópia em PDF.</p></div></section></>;
}

function RecordModal({ type, record, onClose, onSave, pending }: { type: FarmRecordType; record?: FarmRecordRow; onClose: () => void; onSave: (title: string, details: FarmRecordDetails) => void; pending: boolean }) {
  const [title, setTitle] = useState(record?.title ?? "");
  const [details, setDetails] = useState<FarmRecordDetails>(record?.details ?? {});
  const submit = (event: FormEvent) => { event.preventDefault(); if (title.trim()) onSave(title.trim(), Object.fromEntries(Object.entries(details).filter(([, value]) => value.trim()))); };
  const meta = farmRecordMeta[type];
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget && !pending) onClose(); }}><form className="modal-card" onSubmit={submit}><div className="modal-head"><div><div className="panel-kicker">{record ? "EDITAR REGISTRO · CATEGORIA PRESERVADA" : "NOVO REGISTRO · SERÁ SALVO NO BANCO"}</div><h2>{record ? `Editar ${meta.singular}` : addLabels[type]}</h2></div><button type="button" className="icon-button" aria-label="Fechar" disabled={pending} onClick={onClose}><X size={19} /></button></div><label className="form-label">Nome / identificação<input required autoFocus maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`Ex.: ${type === "operation" ? "Inspeção do talhão Norte" : type === "inventory" ? "Fertilizante NPK" : "Nome do registro"}`} /></label><div className="record-field-grid">{meta.fields.map((field) => <label className="form-label" key={field.key}>{field.label}<input type={field.type ?? "text"} min={field.type === "number" ? "0" : undefined} max={field.key === "progress" ? "100" : undefined} step={field.type === "number" ? "any" : undefined} maxLength={field.type === "number" ? undefined : 500} value={details[field.key] ?? ""} onChange={(e) => setDetails((current) => ({ ...current, [field.key]: e.target.value }))} placeholder={field.placeholder ?? field.label} /></label>)}</div><div className="modal-hint"><CircleAlert size={14} /> {record ? `A categoria ${meta.label} não pode ser alterada. O registro permanece privado na sua conta.` : "Registro privado da sua conta Manus. Os dados demonstrativos não serão copiados."}</div><div className="modal-actions"><button type="button" className="button button-secondary" disabled={pending} onClick={onClose}>Cancelar</button><button className="button button-primary" type="submit" disabled={pending || !title.trim()}><Check size={16} /> {pending ? "Salvando…" : record ? "Salvar alterações" : "Salvar registro"}</button></div></form></div>;
}

function AuthScreen({ loading }: { loading: boolean }) {
  return <div className="auth-screen"><div className="auth-card"><Logo /><div className="auth-mark"><Leaf size={22} /></div><h1>{loading ? "Verificando sua conta…" : "Entre para acessar sua fazenda"}</h1><p>{loading ? "Aguarde um instante." : "Os registros são privados e ficam vinculados à sua conta. Entre com Manus para visualizar, salvar e retomar seus dados."}</p>{!loading && <button className="button button-primary auth-login" onClick={() => startLogin()}><Leaf size={16} /> Entrar com Manus</button>}<span className="auth-footnote">Banco de dados gerenciado · acesso restrito à conta autenticada</span></div></div>;
}

export default function Home() {
  const auth = useAuth();
  const utils = trpc.useUtils();
  const recordsQuery = trpc.farmRecords.list.useQuery(undefined, { enabled: auth.isAuthenticated, retry: false });
  const [active, setActive] = useState<Section>("overview");
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [modalType, setModalType] = useState<FarmRecordType | null>(null);
  const [editingRecord, setEditingRecord] = useState<FarmRecordRow | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [removingId, setRemovingId] = useState<number>();
  const [savingId, setSavingId] = useState<number>();
  const records = recordsQuery.data ?? [];
  const lowStock = useMemo(() => records.filter((r) => r.recordType === "inventory" && r.details.minimum && numberValue(r.details.quantity) <= numberValue(r.details.minimum)), [records]);
  const createMutation = trpc.farmRecords.create.useMutation({
    onSuccess: async () => { await utils.farmRecords.list.invalidate(); setModalType(null); setToastMessage("Registro salvo com sucesso."); window.setTimeout(() => setToastMessage(""), 3500); },
    onError: () => { setToastMessage("Não foi possível salvar. Confira sua conexão e tente novamente."); window.setTimeout(() => setToastMessage(""), 4500); },
  });
  const updateMutation = trpc.farmRecords.update.useMutation({
    onSuccess: async () => { await utils.farmRecords.list.invalidate(); setModalType(null); setEditingRecord(null); setSavingId(undefined); setToastMessage("Registro atualizado com sucesso."); window.setTimeout(() => setToastMessage(""), 3500); },
    onError: () => { setSavingId(undefined); setToastMessage("Não foi possível atualizar. Confira sua conexão e tente novamente."); window.setTimeout(() => setToastMessage(""), 4500); },
  });
  const removeMutation = trpc.farmRecords.remove.useMutation({
    onSuccess: async () => { await utils.farmRecords.list.invalidate(); setRemovingId(undefined); setToastMessage("Registro removido."); window.setTimeout(() => setToastMessage(""), 3000); },
    onError: () => { setRemovingId(undefined); setToastMessage("Não foi possível remover o registro."); window.setTimeout(() => setToastMessage(""), 4000); },
  });
  const dateLabel = useMemo(() => new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" }).format(new Date()), []);
  const title = sectionTitles[active];
  const changeSection = (section: Section) => { setActive(section); setMobileNavOpen(false); setSearch(""); };
  const closeRecordModal = () => { setModalType(null); setEditingRecord(null); };
  const addRecord = () => { setEditingRecord(null); setModalType(recordTypeForSection[active] ?? "operation"); };
  const editRecord = (record: FarmRecordRow) => { setEditingRecord(record); setModalType(record.recordType); };
  const saveRecord = (recordTitle: string, details: FarmRecordDetails) => {
    if (editingRecord) {
      setSavingId(editingRecord.id);
      updateMutation.mutate({ id: editingRecord.id, title: recordTitle, details });
    } else if (modalType) {
      createMutation.mutate({ recordType: modalType, title: recordTitle, details });
    }
  };
  const removeRecord = (record: FarmRecordRow) => {
    if (!window.confirm(`Excluir “${record.title}”? Essa ação remove o registro salvo na sua conta.`)) return;
    setRemovingId(record.id); removeMutation.mutate({ id: record.id });
  };
  const recordType = recordTypeForSection[active];
  const currentRows = recordType ? records.filter((r) => r.recordType === recordType) : records;

  if (auth.loading || !auth.isAuthenticated) return <AuthScreen loading={auth.loading} />;
  if (recordsQuery.isLoading) return <div className="auth-screen"><div className="auth-card"><Logo /><h1>Carregando seus registros…</h1><p>Consultando o banco de dados da sua conta.</p></div></div>;
  if (recordsQuery.isError) return <div className="auth-screen"><div className="auth-card"><Logo /><div className="auth-mark"><CircleAlert size={22} /></div><h1>Não foi possível carregar os registros</h1><p>Confira a conexão e tente novamente. Seus dados não foram substituídos por exemplos.</p><button className="button button-primary auth-login" onClick={() => void recordsQuery.refetch()}>Tentar novamente</button><span className="auth-footnote">Se este for o primeiro acesso, atualize a página após a configuração inicial do banco.</span></div></div>;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}><Logo /><div className="farm-switch"><div className="farm-avatar"><Leaf size={16} /></div><div className="farm-switch-copy"><span>ÁREA DE TRABALHO</span><strong>Minha fazenda</strong><small>Registros da sua conta</small></div><ChevronDown size={15} /></div><nav className="side-nav">{navigation.map((group) => <div className="nav-group" key={group.label}><div className="nav-group-label">{group.label}</div>{group.items.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-item ${active === id ? "active" : ""}`} onClick={() => changeSection(id)}><Icon size={18} strokeWidth={1.8} /><span>{label}</span>{id === "inventory" && lowStock.length > 0 && <i className="nav-alert">{lowStock.length}</i>}</button>)}</div>)}</nav><div className="sidebar-bottom"><div className="sidebar-help"><div className="help-icon"><Check size={17} /></div><div><strong>Dados salvos no banco.</strong><span>Acesso privado à sua conta.</span></div></div><button className="nav-item settings-link" onClick={() => setToastMessage("Ajustes da propriedade serão configurados em uma próxima etapa.")}><Settings size={18} /><span>Configurações</span></button><button className="user-profile user-profile-button" onClick={() => void auth.logout()} title="Sair da conta"><div className="user-avatar">{initials(auth.user?.name)}</div><div><strong>{auth.user?.name || "Conta Manus"}</strong><span>Sair da conta</span></div><LogOut size={16} /></button></div></aside>
    {mobileNavOpen && <button className="mobile-scrim" aria-label="Fechar navegação" onClick={() => setMobileNavOpen(false)} />}
    <main className="main-area"><header className="topbar"><div className="topbar-left"><button className="mobile-menu-button" aria-label="Abrir navegação" onClick={() => setMobileNavOpen(true)}><Menu size={20} /></button><div className="breadcrumb"><span>Minha fazenda</span><ChevronRight size={14} /><strong>{title.title}</strong></div></div><div className="topbar-right"><span className="today-date"><CalendarDays size={15} />{dateLabel}</span><div className="search-wrap"><button className="search-toggle" aria-label="Pesquisar registros" onClick={() => setSearchOpen((v) => !v)}><Search size={18} /></button>{searchOpen && <div className="search-box"><Search size={16} /><input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar registros..." onKeyDown={(e) => e.key === "Escape" && setSearchOpen(false)} /><button aria-label="Fechar busca" onClick={() => { setSearchOpen(false); setSearch(""); }}><X size={15} /></button></div>}</div><div className="notification-wrap"><button className={`icon-button notification-button ${notificationsOpen ? "selected" : ""}`} aria-label="Alertas de estoque" onClick={() => setNotificationsOpen((v) => !v)}><Bell size={18} />{lowStock.length > 0 && <i />}</button>{notificationsOpen && <div className="notification-popover"><div className="popover-heading"><strong>Alertas de estoque</strong><button onClick={() => setNotificationsOpen(false)} aria-label="Fechar alertas"><X size={15} /></button></div>{lowStock.length ? lowStock.map((r) => <div className="notification-item" key={r.id}><span className="notice-dot warning" /><div><strong>{r.title}</strong><p>{r.details.quantity || "Quantidade não informada"} {r.details.unit || ""} · mínimo {r.details.minimum}</p><small>Com base nos registros da sua conta</small></div></div>) : <div className="notification-demo">Nenhum item abaixo do mínimo registrado.</div>}</div>}</div><div className="top-user">{initials(auth.user?.name)}</div></div></header>
      <div className="content-area"><PageHeading section={active} onAdd={addRecord} />{active === "overview" ? <Overview records={records} onOpen={changeSection} onAdd={addRecord} /> : active === "weather" ? <WeatherView /> : active === "reports" ? <ReportsView records={records} onOpen={changeSection} /> : active === "finance" ? <FinanceView records={records} onAdd={addRecord} onEdit={editRecord} onRemove={removeRecord} removingId={removingId} savingId={savingId} /> : recordType ? <RecordsView type={recordType} records={currentRows} search={search} onAdd={addRecord} onEdit={editRecord} onRemove={removeRecord} removingId={removingId} savingId={savingId} /> : null}<footer className="page-footer"><span><i /> Banco conectado</span><span>Campo Vivo <b>·</b> {records.length} registro(s) persistido(s) na sua conta</span></footer></div>
    </main>
    {modalType && <RecordModal key={editingRecord?.id ?? `new-${modalType}`} type={modalType} record={editingRecord ?? undefined} onClose={closeRecordModal} onSave={saveRecord} pending={createMutation.isPending || updateMutation.isPending} />}
    {toastMessage && <div className="toast-message"><Check size={16} />{toastMessage}<button onClick={() => setToastMessage("")} aria-label="Fechar"><X size={14} /></button></div>}
  </div>;
}
