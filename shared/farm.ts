export const farmRecordTypes = ["harvest", "field", "operation", "inventory", "machinery", "team", "finance"] as const;
export type FarmRecordType = (typeof farmRecordTypes)[number];
export type FarmRecordDetails = Record<string, string>;

export interface FarmRecordRow {
  id: number;
  recordType: FarmRecordType;
  title: string;
  details: FarmRecordDetails;
  createdAt: Date;
  updatedAt: Date;
}

export interface FarmRecordField {
  key: string;
  label: string;
  placeholder?: string;
  type?: "text" | "number" | "date";
}

export const farmRecordMeta: Record<FarmRecordType, { label: string; singular: string; fields: FarmRecordField[] }> = {
  harvest: { label: "Safras", singular: "cultura / safra", fields: [
    { key: "season", label: "Safra / ciclo", placeholder: "Ex.: 2026/27" },
    { key: "variety", label: "Variedade", placeholder: "Cultivar ou híbrido" },
    { key: "areaHa", label: "Área (ha)", type: "number" },
    { key: "phase", label: "Etapa atual", placeholder: "Plantio, desenvolvimento…" },
    { key: "expectedYield", label: "Produção estimada", placeholder: "Ex.: 63 sc/ha" },
    { key: "progress", label: "Progresso (%)", type: "number" },
  ] },
  field: { label: "Talhões", singular: "talhão", fields: [
    { key: "crop", label: "Cultura", placeholder: "Soja, milho…" },
    { key: "areaHa", label: "Área (ha)", type: "number" },
    { key: "stage", label: "Etapa", placeholder: "Preparo, plantio…" },
    { key: "progress", label: "Progresso (%)", type: "number" },
    { key: "status", label: "Situação", placeholder: "Em andamento, atenção…" },
  ] },
  operation: { label: "Operações", singular: "atividade", fields: [
    { key: "field", label: "Talhão / local", placeholder: "Nome do talhão" },
    { key: "time", label: "Horário", type: "text" },
    { key: "assignee", label: "Responsável", placeholder: "Nome" },
    { key: "status", label: "Situação", placeholder: "Programada, em andamento…" },
  ] },
  inventory: { label: "Estoque e insumos", singular: "insumo", fields: [
    { key: "category", label: "Categoria", placeholder: "Sementes, defensivos…" },
    { key: "quantity", label: "Quantidade", placeholder: "Ex.: 120" },
    { key: "unit", label: "Unidade", placeholder: "kg, L, sacas…" },
    { key: "minimum", label: "Estoque mínimo", placeholder: "Ex.: 50" },
    { key: "status", label: "Situação", placeholder: "Disponível, reposição…" },
  ] },
  machinery: { label: "Máquinas", singular: "máquina / equipamento", fields: [
    { key: "identifier", label: "Identificação", placeholder: "Ex.: TR-01" },
    { key: "activity", label: "Atividade / local", placeholder: "Frente de trabalho" },
    { key: "hours", label: "Horímetro", placeholder: "Horas de uso" },
    { key: "status", label: "Situação", placeholder: "Disponível, manutenção…" },
  ] },
  team: { label: "Equipe", singular: "colaborador", fields: [
    { key: "role", label: "Função", placeholder: "Operador, técnico…" },
    { key: "assignment", label: "Frente atual", placeholder: "Talhão / setor" },
    { key: "shift", label: "Turno", placeholder: "Ex.: 07:00–16:00" },
    { key: "status", label: "Situação", placeholder: "Em campo, na sede…" },
  ] },
  finance: { label: "Financeiro", singular: "lançamento financeiro", fields: [
    { key: "type", label: "Tipo", placeholder: "Receita ou despesa" },
    { key: "amount", label: "Valor (R$)", type: "number" },
    { key: "category", label: "Categoria", placeholder: "Insumos, venda…" },
    { key: "dueDate", label: "Data", type: "date" },
    { key: "status", label: "Situação", placeholder: "Pago, previsto…" },
  ] },
};
