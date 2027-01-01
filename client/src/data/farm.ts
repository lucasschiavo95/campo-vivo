export type FarmSection =
  | "overview"
  | "harvest"
  | "fields"
  | "operations"
  | "inventory"
  | "machinery"
  | "team"
  | "weather"
  | "finance"
  | "reports";

export const seasons = ["Safra 2026/27", "Safra 2025/26", "Safra 2024/25"];

export const fieldRows = [
  { name: "Talhão Norte", area: "186 ha", crop: "Soja", stage: "Desenvolvimento", progress: 74, status: "Em andamento" },
  { name: "Chapadão 1", area: "242 ha", crop: "Soja", stage: "Plantio", progress: 100, status: "Concluído" },
  { name: "Baixada", area: "118 ha", crop: "Milho safrinha", stage: "Preparação", progress: 32, status: "Atenção" },
  { name: "Santa Rita", area: "304 ha", crop: "Soja", stage: "Desenvolvimento", progress: 68, status: "Em andamento" },
  { name: "Leste 2", area: "156 ha", crop: "Algodão", stage: "Plantio", progress: 91, status: "Em andamento" },
  { name: "Várzea", area: "242 ha", crop: "Soja", stage: "Colheita", progress: 18, status: "Programado" },
];

export const operationRows = [
  { time: "07:00", task: "Aplicação de fertilizante", field: "Talhão Norte · 186 ha", person: "Carlos Mendes", status: "Em andamento", tone: "green" },
  { time: "08:30", task: "Inspeção de pragas", field: "Santa Rita · 304 ha", person: "Ana Oliveira", status: "Programada", tone: "blue" },
  { time: "10:00", task: "Manutenção preventiva", field: "Oficina · Trator 03", person: "Rafael Souza", status: "Programada", tone: "amber" },
  { time: "13:30", task: "Plantio de milho", field: "Baixada · 118 ha", person: "João Ferreira", status: "Pendente", tone: "gray" },
];

export const inventoryRows = [
  { name: "Fertilizante NPK 04-30-10", category: "Fertilizantes", quantity: "2.450 kg", minimum: "1.000 kg", status: "Estoque normal", tone: "green" },
  { name: "Sementes de soja BMX", category: "Sementes", quantity: "680 sc", minimum: "400 sc", status: "Estoque normal", tone: "green" },
  { name: "Herbicida Glifosato", category: "Defensivos", quantity: "84 L", minimum: "120 L", status: "Reposição necessária", tone: "red" },
  { name: "Óleo diesel S10", category: "Combustível", quantity: "1.280 L", minimum: "800 L", status: "Estoque normal", tone: "green" },
  { name: "Inseticida Lambda", category: "Defensivos", quantity: "38 L", minimum: "50 L", status: "Abaixo do mínimo", tone: "amber" },
];

export const machineRows = [
  { name: "Trator John Deere 7230J", tag: "TR-03", activity: "Plantio · Baixada", hours: "1.842 h", status: "Em operação", tone: "green" },
  { name: "Colheitadeira S780", tag: "CL-01", activity: "Pátio da sede", hours: "2.106 h", status: "Disponível", tone: "blue" },
  { name: "Pulverizador Uniport 3030", tag: "PV-02", activity: "Talhão Norte", hours: "986 h", status: "Em operação", tone: "green" },
  { name: "Caminhão graneleiro 2429", tag: "CM-01", activity: "Manutenção agendada", hours: "3.420 h", status: "Manutenção", tone: "amber" },
];

export const teamRows = [
  { name: "Carlos Mendes", role: "Operador de máquinas", assignment: "Talhão Norte", shift: "06:00 – 14:00", status: "Em campo", initials: "CM" },
  { name: "Ana Oliveira", role: "Técnica agrícola", assignment: "Santa Rita", shift: "07:00 – 16:00", status: "Em campo", initials: "AO" },
  { name: "Rafael Souza", role: "Mecânico", assignment: "Oficina", shift: "07:00 – 17:00", status: "Na sede", initials: "RS" },
  { name: "João Ferreira", role: "Encarregado de plantio", assignment: "Baixada", shift: "06:00 – 15:00", status: "Em campo", initials: "JF" },
];

export const harvestRows = [
  { crop: "Soja", variety: "BMX Foça IPRO", area: "732 ha", phase: "Desenvolvimento vegetativo", planted: "18 ago – 12 set", forecast: "63,4 sc/ha", progress: 74 },
  { crop: "Milho safrinha", variety: "AG 8700 PRO3", area: "286 ha", phase: "Preparação do solo", planted: "Previsto: fev/27", forecast: "108 sc/ha", progress: 32 },
  { crop: "Algodão", variety: "FM 985 GLTP", area: "230 ha", phase: "Plantio", planted: "02 – 22 dez", forecast: "285 @/ha", progress: 91 },
];

export const monthlyFinance = [
  { month: "Ago", receitas: 410, despesas: 290 },
  { month: "Set", receitas: 520, despesas: 365 },
  { month: "Out", receitas: 480, despesas: 420 },
  { month: "Nov", receitas: 690, despesas: 470 },
  { month: "Dez", receitas: 760, despesas: 510 },
  { month: "Jan", receitas: 580, despesas: 395 },
];

export const recentActivity = [
  { title: "Plantio concluído", detail: "Chapadão 1 · 242 ha de soja", time: "Hoje, 11:42", icon: "check" },
  { title: "Estoque atualizado", detail: "Entrada de 500 kg de NPK", time: "Hoje, 10:18", icon: "package" },
  { title: "Máquina em manutenção", detail: "Caminhão graneleiro CM-01", time: "Hoje, 09:05", icon: "tool" },
];
