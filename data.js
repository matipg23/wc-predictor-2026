window.WC = window.WC || {};

// --- Groups: each team has English name, Portuguese name, ISO flag code, and 3-letter bracket code ---
// Teams within each group are ordered to match the actual fixture schedule:
// MD1=[0v1,2v3], MD2=[0v2,3v1], MD3=[3v0,1v2]
WC.GROUPS = {
  A: [
    { en: "Mexico", pt: "México", code: "mx", short: "MEX", fifaRank: 15 },
    { en: "South Africa", pt: "África do Sul", code: "za", short: "RSA", fifaRank: 60 },
    { en: "Korea Republic", pt: "República da Coreia", code: "kr", short: "KOR", fifaRank: 25 },
    { en: "Czechia", pt: "República Tcheca", code: "cz", short: "CZE", fifaRank: 41 },
  ],
  B: [
    // MD1: Qatar vs Switzerland, Canada vs Bosnia
    { en: "Qatar", pt: "Catar", code: "qa", short: "QAT", fifaRank: 55 },
    { en: "Switzerland", pt: "Suíça", code: "ch", short: "SUI", fifaRank: 19 },
    { en: "Canada", pt: "Canadá", code: "ca", short: "CAN", fifaRank: 30 },
    { en: "Bosnia & Herzegovina", pt: "Bósnia e Herzegovina", code: "ba", short: "BIH", fifaRank: 65 },
  ],
  C: [
    // MD1: Brazil vs Morocco, Haiti vs Scotland
    { en: "Brazil", pt: "Brasil", code: "br", short: "BRA", fifaRank: 6 },
    { en: "Morocco", pt: "Marrocos", code: "ma", short: "MAR", fifaRank: 8 },
    { en: "Haiti", pt: "Haiti", code: "ht", short: "HAI", fifaRank: 68 },
    { en: "Scotland", pt: "Escócia", code: "gb-sct", short: "SCO", fifaRank: 43 },
  ],
  D: [
    // MD1: USA vs Paraguay, Australia vs Türkiye
    { en: "USA", pt: "Estados Unidos", code: "us", short: "USA", fifaRank: 16 },
    { en: "Paraguay", pt: "Paraguai", code: "py", short: "PAR", fifaRank: 40 },
    { en: "Australia", pt: "Austrália", code: "au", short: "AUS", fifaRank: 27 },
    { en: "Türkiye", pt: "Turquia", code: "tr", short: "TUR", fifaRank: 22 },
  ],
  E: [
    // MD1: Germany vs Curaçao, Côte d'Ivoire vs Ecuador
    { en: "Germany", pt: "Alemanha", code: "de", short: "GER", fifaRank: 10 },
    { en: "Curaçao", pt: "Curaçao", code: "cw", short: "CUW", fifaRank: 82 },
    { en: "Côte d'Ivoire", pt: "Costa do Marfim", code: "ci", short: "CIV", fifaRank: 34 },
    { en: "Ecuador", pt: "Equador", code: "ec", short: "ECU", fifaRank: 23 },
  ],
  F: [
    // MD1: Netherlands vs Japan, Sweden vs Tunisia
    { en: "Netherlands", pt: "Holanda", code: "nl", short: "NED", fifaRank: 7 },
    { en: "Japan", pt: "Japão", code: "jp", short: "JPN", fifaRank: 18 },
    { en: "Sweden", pt: "Suécia", code: "se", short: "SWE", fifaRank: 38 },
    { en: "Tunisia", pt: "Tunísia", code: "tn", short: "TUN", fifaRank: 44 },
  ],
  G: [
    { en: "Belgium", pt: "Bélgica", code: "be", short: "BEL", fifaRank: 9 },
    { en: "Egypt", pt: "Egito", code: "eg", short: "EGY", fifaRank: 29 },
    { en: "Iran", pt: "Irã", code: "ir", short: "IRN", fifaRank: 21 },
    { en: "New Zealand", pt: "Nova Zelândia", code: "nz", short: "NZL", fifaRank: 85 },
  ],
  H: [
    // MD1: Spain vs Cape Verde, Saudi Arabia vs Uruguay
    { en: "Spain", pt: "Espanha", code: "es", short: "ESP", fifaRank: 2 },
    { en: "Cape Verde", pt: "Cabo Verde", code: "cv", short: "CPV", fifaRank: 69 },
    { en: "Saudi Arabia", pt: "Arábia Saudita", code: "sa", short: "KSA", fifaRank: 61 },
    { en: "Uruguay", pt: "Uruguai", code: "uy", short: "URU", fifaRank: 17 },
  ],
  I: [
    // MD1: France vs Senegal, Iraq vs Norway
    { en: "France", pt: "França", code: "fr", short: "FRA", fifaRank: 1 },
    { en: "Senegal", pt: "Senegal", code: "sn", short: "SEN", fifaRank: 14 },
    { en: "Iraq", pt: "Iraque", code: "iq", short: "IRQ", fifaRank: 57 },
    { en: "Norway", pt: "Noruega", code: "no", short: "NOR", fifaRank: 31 },
  ],
  J: [
    // MD1: Argentina vs Algeria, Austria vs Jordan
    { en: "Argentina", pt: "Argentina", code: "ar", short: "ARG", fifaRank: 3 },
    { en: "Algeria", pt: "Argélia", code: "dz", short: "ALG", fifaRank: 28 },
    { en: "Austria", pt: "Áustria", code: "at", short: "AUT", fifaRank: 24 },
    { en: "Jordan", pt: "Jordânia", code: "jo", short: "JOR", fifaRank: 63 },
  ],
  K: [
    // MD1: Portugal vs DR Congo, Uzbekistan vs Colombia
    { en: "Portugal", pt: "Portugal", code: "pt", short: "POR", fifaRank: 5 },
    { en: "DR Congo", pt: "RD Congo", code: "cd", short: "COD", fifaRank: 46 },
    { en: "Uzbekistan", pt: "Uzbequistão", code: "uz", short: "UZB", fifaRank: 50 },
    { en: "Colombia", pt: "Colômbia", code: "co", short: "COL", fifaRank: 13 },
  ],
  L: [
    { en: "England", pt: "Inglaterra", code: "gb-eng", short: "ENG", fifaRank: 4 },
    { en: "Croatia", pt: "Croácia", code: "hr", short: "CRO", fifaRank: 11 },
    { en: "Ghana", pt: "Gana", code: "gh", short: "GHA", fifaRank: 74 },
    { en: "Panama", pt: "Panamá", code: "pa", short: "PAN", fifaRank: 33 },
  ],
};

WC.GROUP_LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];

// Round-robin pairing order (team indices within a group) -> 3 matchdays x 2 games
WC.GROUP_FIXTURES = [
  [0, 1], [2, 3], // MD1
  [0, 2], [3, 1], // MD2
  [3, 0], [1, 2], // MD3
];

// --- Round of 32 (rulebook 12.6) ---
// type: "winner" (1X) | "runner" (2X) | "third" (best 3rd into a slot)
WC.R32 = [
  { id: "m73", a: { type: "runner", group: "A" }, b: { type: "runner", group: "B" } },
  { id: "m74", a: { type: "winner", group: "E" }, b: { type: "third", slot: "1E" } },
  { id: "m75", a: { type: "winner", group: "F" }, b: { type: "runner", group: "C" } },
  { id: "m76", a: { type: "winner", group: "C" }, b: { type: "runner", group: "F" } },
  { id: "m77", a: { type: "winner", group: "I" }, b: { type: "third", slot: "1I" } },
  { id: "m78", a: { type: "runner", group: "E" }, b: { type: "runner", group: "I" } },
  { id: "m79", a: { type: "winner", group: "A" }, b: { type: "third", slot: "1A" } },
  { id: "m80", a: { type: "winner", group: "L" }, b: { type: "third", slot: "1L" } },
  { id: "m81", a: { type: "winner", group: "D" }, b: { type: "third", slot: "1D" } },
  { id: "m82", a: { type: "winner", group: "G" }, b: { type: "third", slot: "1G" } },
  { id: "m83", a: { type: "runner", group: "K" }, b: { type: "runner", group: "L" } },
  { id: "m84", a: { type: "winner", group: "H" }, b: { type: "runner", group: "J" } },
  { id: "m85", a: { type: "winner", group: "B" }, b: { type: "third", slot: "1B" } },
  { id: "m86", a: { type: "winner", group: "J" }, b: { type: "runner", group: "H" } },
  { id: "m87", a: { type: "winner", group: "K" }, b: { type: "third", slot: "1K" } },
  { id: "m88", a: { type: "runner", group: "D" }, b: { type: "runner", group: "G" } },
];

// Which group subset each 3rd-place slot draws from (rulebook 12.6), for display.
WC.THIRD_SLOT_SUBSETS = {
  "1E": "ABCDF", "1I": "CDFGH", "1A": "CEFHI", "1L": "EHIJK",
  "1D": "BEFIJ", "1G": "AEHIJ", "1B": "EFGIJ", "1K": "DEIJL",
};

// Map the lookup-table slot id -> R32 match id.
WC.SLOT_TO_MATCH = {
  "1E": "m74", "1I": "m77", "1A": "m79", "1L": "m80",
  "1D": "m81", "1G": "m82", "1B": "m85", "1K": "m87",
};

// --- Knockout wiring R16 -> Final (from the official bracket layout) ---
WC.KO = [
  { round: "R16", id: "m89", a: "m74", b: "m77" },
  { round: "R16", id: "m90", a: "m73", b: "m75" },
  { round: "R16", id: "m91", a: "m83", b: "m84" },
  { round: "R16", id: "m92", a: "m81", b: "m82" },
  { round: "R16", id: "m93", a: "m76", b: "m78" },
  { round: "R16", id: "m94", a: "m79", b: "m80" },
  { round: "R16", id: "m95", a: "m86", b: "m88" },
  { round: "R16", id: "m96", a: "m85", b: "m87" },
  { round: "QF", id: "m97", a: "m89", b: "m90" },
  { round: "QF", id: "m98", a: "m91", b: "m92" },
  { round: "QF", id: "m99", a: "m93", b: "m94" },
  { round: "QF", id: "m100", a: "m95", b: "m96" },
  { round: "SF", id: "m101", a: "m97", b: "m98" },
  { round: "SF", id: "m102", a: "m99", b: "m100" },
  { round: "3P", id: "m103", a: "m101", b: "m102", losers: true },
  { round: "F", id: "m104", a: "m101", b: "m102" },
];

// --- i18n UI strings ---
WC.I18N = {
  en: {
    title: "FIFA World Cup 26 Predictor",
    subtitle: "Fill in scores · standings & bracket update live",
    groupStage: "Group Stage",
    group: "Group",
    bracket: "Knockout Bracket",
    thirdRanking: "Best Third-Placed Teams",
    reset: "Reset all",
    resetConfirm: "Clear all predictions?",
    pos: "#", team: "Team", pld: "P", w: "W", d: "D", l: "L", gf: "GF", ga: "GA", gd: "GD", pts: "Pts",
    matchday: "Matchday",
    qualified: "Qualified", possibleThird: "Possible 3rd", eliminated: "Eliminated",
    advances: "advances", drawNeedsPens: "Draw — pick a penalty winner",
    pens: "pens", winsOnPens: "wins on penalties",
    roundOf32: "Round of 32", roundOf16: "Round of 16", quarter: "Quarter-finals",
    semi: "Semi-finals", thirdPlace: "Third place", final: "Final", champion: "Champion",
    bestThirdOf: "Best 3rd of", fillGroups: "complete all group scores to lock in 3rd-place seeding.",
    groupsDone: "groups complete", winner: "Winner", tbd: "TBD",
    rankNote: "Top 8 from all groups qualify. Ranked by: points → goal difference → goals scored → fair play conduct → latest FIFA ranking.",
  },
  pt: {
    title: "Bolão Copa do Mundo 26",
    subtitle: "Preencha os placares · classificação e chaveamento ao vivo",
    groupStage: "Fase de Grupos",
    group: "Grupo",
    bracket: "Mata-mata",
    thirdRanking: "Melhores Terceiros Colocados",
    reset: "Limpar tudo",
    resetConfirm: "Apagar todas as previsões?",
    pos: "#", team: "Seleção", pld: "J", w: "V", d: "E", l: "D", gf: "GP", ga: "GC", gd: "SG", pts: "P",
    matchday: "Rodada",
    qualified: "Classificado", possibleThird: "Possível 3º", eliminated: "Eliminado",
    advances: "avança", drawNeedsPens: "Empate — escolha o vencedor nos pênaltis",
    pens: "pên", winsOnPens: "vence nos pênaltis",
    roundOf32: "Oitavas (32)", roundOf16: "Oitavas de final", quarter: "Quartas de final",
    semi: "Semifinais", thirdPlace: "Disputa de 3º", final: "Final", champion: "Campeão",
    bestThirdOf: "Melhor 3º de", fillGroups: "preencha todos os placares para definir os terceiros colocados.",
    groupsDone: "grupos completos", winner: "Vencedor", tbd: "A definir",
    rankNote: "Os 8 melhores terceiros avançam. Critérios: pontos → saldo de gols → gols marcados → fair play → ranking FIFA mais recente.",
  },
};
