// ATENÇÃO: imóveis de DEMONSTRAÇÃO. Ruas, bairros e coordenadas são reais
// (OpenStreetMap), mas os números, preços, descrições e fotos são fictícios.
import { BAIRROS, PONTOS, type CategoriaPoi } from "./cidade";
import { distanciaMetros, formatarDistancia } from "@/lib/formato";

export type Finalidade = "venda" | "aluguel";
export type TipoImovel = "Casa" | "Apartamento" | "Cobertura" | "Sobrado" | "Chácara";

export const TIPOS: TipoImovel[] = ["Casa", "Apartamento", "Cobertura", "Sobrado", "Chácara"];

export interface Imovel {
  id: string;
  codigo: string;
  titulo: string;
  tipo: TipoImovel;
  finalidade: Finalidade;
  preco: number;
  condominio?: number;
  iptu: number;
  rua: string;
  numero: number;
  bairro: string;
  coord: [number, number];
  quartos: number;
  suites: number;
  banheiros: number;
  vagas: number;
  area: number;
  areaTerreno?: number;
  ano: number;
  publicadoEm: string; // AAAA-MM-DD
  fotos: string[];
  descricao: string;
  diferenciais: string[];
  proximidades: { nome: string; categoria: CategoriaPoi; distancia: string }[];
  destaque?: boolean;
}

// Fotos (Unsplash — licença livre)
const F = {
  casa: [
    "photo-1721815693498-cc28507c0ba2", "photo-1783125127199-860da9744dcc", "photo-1580587771525-78b9dba3b914",
    "photo-1758448756207-54505680d130", "photo-1613490493576-7fde63acd811", "photo-1670589953882-b94c9cb380f5",
    "photo-1531971589569-0d9370cbe1e5", "photo-1748063578185-3d68121b11ff", "photo-1600596542815-ffad4c1539a9",
    "photo-1628012209120-d9db7abf7eab", "photo-1706808849780-7a04fbac83ef", "photo-1627141234469-24711efb373c",
    "photo-1771366260867-7e07094579d7", "photo-1757524492552-d47a66a2b63e", "photo-1783125127341-81112b795c23",
    "photo-1613977257363-707ba9348227", "photo-1628744448840-55bdb2497bd4", "photo-1786051385612-5fac26efaf88",
    "photo-1613977257365-aaae5a9817ff", "photo-1781795414968-8ece31826420", "photo-1564013799919-ab600027ffc6",
    "photo-1536745511564-a5fa6e596e7b", "photo-1762811054950-b74e0a055c80", "photo-1760067537640-6ffab10b27d2",
    "photo-1613977257592-4871e5fcd7c4", "photo-1505843513577-22bb7d21e455", "photo-1512917774080-9991f1c4c750",
    "photo-1756435292384-1bf32eff7baf", "photo-1723110994499-df46435aa4b3", "photo-1628744448839-a475cc0e90c3",
    "photo-1685514823717-7e1ff6ee0563", "photo-1781264896328-c7ce738762fc", "photo-1605297507265-a46432d9c44d",
    "photo-1781264896316-f47aef24272d",
  ],
  predio: [
    "photo-1580216643062-cf460548a66a", "photo-1580041065738-e72023775cdc", "photo-1594484208280-efa00f96fc21",
    "photo-1460317442991-0ec209397118", "photo-1674821770946-4f774b1907d7",
  ],
  sala: [
    "photo-1724582586529-62622e50c0b3", "photo-1682184805271-11671b7ecf4c", "photo-1600494448850-6013c64ba722",
    "photo-1729086046027-09979ade13fd", "photo-1738168246881-40f35f8aba0a", "photo-1628744876497-eb30460be9f6",
    "photo-1634822929277-0c51ca0e8846", "photo-1724582586458-a51791349977", "photo-1678762200388-51e11225d4de",
    "photo-1634045924031-98026a4557c4", "photo-1618221469555-7f3ad97540d6", "photo-1503174971373-b1f69850bded",
    "photo-1630699144035-c0f6311ec482", "photo-1673563932832-a0c9e0ed26f8", "photo-1608235376176-c11df9952002",
    "photo-1583847268964-b28dc8f51f92", "photo-1774199496664-a9690967be5a", "photo-1618221195710-dd6b41faaea6",
    "photo-1786051376076-9ff627bcdcba", "photo-1631679706909-1844bbd07221", "photo-1618220179428-22790b461013",
    "photo-1784790601988-7915393bc5a1", "photo-1616047006789-b7af5afb8c20", "photo-1758565811176-ccd94357a844",
    "photo-1780427670049-43aa7921e3f0", "photo-1774311237295-a65a4c1ff38a", "photo-1612419299101-6c294dc2901d",
    "photo-1629042306558-7d1e15cc02fa", "photo-1630699294897-723e02620662", "photo-1600493505873-cddd69453072",
  ],
  cozinha: [
    "photo-1600489000022-c2086d79f9d4", "photo-1786053538161-501fbdd89629", "photo-1556911220-bff31c812dba",
    "photo-1785535573585-8f962fa3cda5", "photo-1617228069096-4638a7ffc906", "photo-1484154218962-a197022b5858",
    "photo-1778731660397-6a66493be391", "photo-1771372125074-5c7c4332095f", "photo-1565538810643-b5bdb714032a",
    "photo-1769326541248-5e09a8ace25b", "photo-1588854337221-4cf9fa96059c", "photo-1507089947368-19c1da9775ae",
    "photo-1696986681606-b156ccd761c5", "photo-1628745277862-bc0b2d68c50c", "photo-1611095210561-67f0832b1ca3",
    "photo-1785535573676-5dafa00b3c8b", "photo-1783841193339-9a2ec13b4118", "photo-1683629357963-adf2b1fa9ad9",
    "photo-1686023858216-4f54c853acf2", "photo-1686056040167-1e3dead46d9a", "photo-1638886043487-72d203fa66b6",
  ],
  quarto: [
    "photo-1616594039964-ae9021a400a0", "photo-1765862835260-47843a7bba45", "photo-1560185893-a55cbc8c57e8",
    "photo-1784653549288-07343300a44f", "photo-1578683010236-d716f9a3f461", "photo-1505693416388-ac5ce068fe85",
    "photo-1778731525620-ae459167c176", "photo-1562438668-bcf0ca6578f0", "photo-1765862835319-18fb6f8caff6",
    "photo-1566665797739-1674de7a421a", "photo-1618221118493-9cfa1a1c00da", "photo-1598928636135-d146006ff4be",
    "photo-1617098900591-3f90928e8c54", "photo-1586105251261-72a756497a11",
  ],
  banheiro: [
    "photo-1584622650111-993a426fbf0a", "photo-1771681278369-e2a5480b8c29", "photo-1631889993959-41b4e9c6e3c5",
    "photo-1763485956310-55f3c0e822d5", "photo-1661107259637-4e1c55462428", "photo-1629079447777-1e605162dc8d",
    "photo-1763485956292-7b9bed7b3c10", "photo-1733426107854-ee00a25d72a7", "photo-1781344334947-60c704bafd51",
    "photo-1507652313519-d4e9174996dd", "photo-1763485956235-0f9a1217f58c", "photo-1576698483491-8c43f0862543",
    "photo-1643949719317-4342d8d4031e", "photo-1696987007764-7f8b85dd3033", "photo-1603825491103-bd638b1873b0",
  ],
};

export const urlFoto = (id: string, largura = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${largura}&q=72`;

interface Base {
  titulo: string;
  tipo: TipoImovel;
  finalidade: Finalidade;
  preco: number;
  rua: string;
  coord: [number, number];
  q: number; // quartos
  s: number; // suítes
  b: number; // banheiros
  v: number; // vagas
  area: number;
  terreno?: number;
  ano: number;
  dif: string[];
  destaque?: boolean;
}

const BASE: Base[] = [
  // ---------------- VENDA ----------------
  { titulo: "Casa contemporânea com piscina", tipo: "Casa", finalidade: "venda", preco: 1_450_000, rua: "Rua Otávio Zanotelli", coord: [-19.00158, -40.53657], q: 4, s: 3, b: 4, v: 3, area: 320, terreno: 600, ano: 2021, dif: ["Piscina aquecida", "Espaço gourmet", "Automação residencial", "Energia solar", "Pé-direito duplo"], destaque: true },
  { titulo: "Apartamento com varanda gourmet", tipo: "Apartamento", finalidade: "venda", preco: 520_000, rua: "Avenida Graciano das Neves", coord: [-19.01889, -40.53627], q: 3, s: 1, b: 2, v: 2, area: 112, ano: 2019, dif: ["Varanda gourmet", "Elevador", "Portaria eletrônica", "Armários planejados"] },
  { titulo: "Cobertura duplex com vista panorâmica", tipo: "Cobertura", finalidade: "venda", preco: 890_000, rua: "Rua Padre Simão Civallero", coord: [-19.01831, -40.53583], q: 3, s: 3, b: 4, v: 2, area: 210, ano: 2020, dif: ["Terraço com churrasqueira", "Vista para a cidade", "Banheira de hidromassagem", "Elevador"], destaque: true },
  { titulo: "Sobrado familiar no Glória", tipo: "Sobrado", finalidade: "venda", preco: 610_000, rua: "Rua Bertolo Malacarne", coord: [-19.02111, -40.53295], q: 3, s: 1, b: 3, v: 2, area: 180, terreno: 300, ano: 2016, dif: ["Quintal gramado", "Lavanderia coberta", "Varanda no pavimento superior"] },
  { titulo: "Casa térrea com quintal amplo", tipo: "Casa", finalidade: "venda", preco: 395_000, rua: "Rua Sete de Setembro", coord: [-19.00942, -40.53986], q: 3, s: 1, b: 2, v: 2, area: 150, terreno: 360, ano: 2012, dif: ["Quintal com árvores frutíferas", "Churrasqueira", "Portão eletrônico"] },
  { titulo: "Residência de alto padrão com piscina", tipo: "Casa", finalidade: "venda", preco: 1_680_000, rua: "Rua Dom Pedro Segundo", coord: [-19.01272, -40.53849], q: 4, s: 4, b: 5, v: 4, area: 360, terreno: 720, ano: 2022, dif: ["Piscina com borda infinita", "Home office", "Adega climatizada", "Energia solar", "Jardim paisagístico"], destaque: true },
  { titulo: "Apartamento compacto perto de tudo", tipo: "Apartamento", finalidade: "venda", preco: 265_000, rua: "Rua Henrique Dias", coord: [-19.01737, -40.5351], q: 2, s: 0, b: 1, v: 1, area: 68, ano: 2014, dif: ["Próximo ao comércio", "Sacada", "Interfone"] },
  { titulo: "Casa moderna no Jardim Vitória", tipo: "Casa", finalidade: "venda", preco: 420_000, rua: "Rua Valdir Boni", coord: [-19.01216, -40.54636], q: 3, s: 1, b: 2, v: 2, area: 140, terreno: 280, ano: 2023, dif: ["Construção nova", "Cozinha americana", "Área de serviço"] },
  { titulo: "Sobrado com área gourmet", tipo: "Sobrado", finalidade: "venda", preco: 680_000, rua: "Rua João Lima", coord: [-19.01013, -40.54311], q: 4, s: 2, b: 3, v: 2, area: 210, terreno: 330, ano: 2018, dif: ["Área gourmet com forno de pizza", "Closet", "Varanda", "Portão eletrônico"] },
  { titulo: "Casa com piscina no Santa Rita", tipo: "Casa", finalidade: "venda", preco: 790_000, rua: "Rua Caetano Cavatti", coord: [-19.01258, -40.54208], q: 3, s: 2, b: 3, v: 3, area: 230, terreno: 450, ano: 2017, dif: ["Piscina", "Churrasqueira", "Edícula", "Câmeras de segurança"] },
  { titulo: "Apartamento garden com quintal privativo", tipo: "Apartamento", finalidade: "venda", preco: 560_000, rua: "Avenida Presidente Castelo Branco", coord: [-19.01547, -40.53842], q: 3, s: 1, b: 2, v: 2, area: 128, ano: 2020, dif: ["Quintal privativo", "Churrasqueira", "Armários planejados"] },
  { titulo: "Casa aconchegante no Populares", tipo: "Casa", finalidade: "venda", preco: 245_000, rua: "Rua Egisto Daros", coord: [-19.01503, -40.54031], q: 2, s: 0, b: 1, v: 1, area: 92, terreno: 200, ano: 2010, dif: ["Garagem coberta", "Quintal", "Ótimo para o primeiro imóvel"] },
  { titulo: "Casa contemporânea com varanda", tipo: "Casa", finalidade: "venda", preco: 465_000, rua: "Rua João Mendes", coord: [-19.02594, -40.53527], q: 3, s: 1, b: 2, v: 2, area: 165, terreno: 300, ano: 2019, dif: ["Fachada moderna", "Varanda", "Cozinha planejada"] },
  { titulo: "Casa em condomínio fechado", tipo: "Casa", finalidade: "venda", preco: 720_000, rua: "Avenida Bromélia", coord: [-19.00652, -40.53682], q: 3, s: 3, b: 3, v: 2, area: 190, terreno: 360, ano: 2021, dif: ["Condomínio com portaria", "Área de lazer completa", "Espaço gourmet"] },
  { titulo: "Sobrado no Santa Cecília", tipo: "Sobrado", finalidade: "venda", preco: 498_000, rua: "Rua Avelino Barles", coord: [-19.02094, -40.53817], q: 3, s: 1, b: 2, v: 2, area: 160, terreno: 250, ano: 2015, dif: ["Sacada", "Lavabo", "Quintal"] },
  { titulo: "Apartamento de alto padrão no Centro", tipo: "Apartamento", finalidade: "venda", preco: 740_000, rua: "Rua João Dias", coord: [-19.01906, -40.53533], q: 3, s: 3, b: 4, v: 2, area: 145, ano: 2022, dif: ["Três suítes", "Varanda gourmet", "Academia no prédio", "Elevador"], destaque: true },
  { titulo: "Casa com edícula no São Sebastião", tipo: "Casa", finalidade: "venda", preco: 430_000, rua: "Rua Gabriel da Silva", coord: [-19.01975, -40.54109], q: 3, s: 1, b: 2, v: 2, area: 175, terreno: 360, ano: 2013, dif: ["Edícula independente", "Churrasqueira", "Quintal amplo"] },
  { titulo: "Casa charmosa na Vila Comboni", tipo: "Casa", finalidade: "venda", preco: 310_000, rua: "Rua Silvino Marchesi", coord: [-19.02664, -40.53111], q: 2, s: 1, b: 2, v: 1, area: 105, terreno: 220, ano: 2016, dif: ["Suíte", "Varanda frontal", "Rua tranquila"] },
  { titulo: "Casa espaçosa no Santa Terezinha", tipo: "Casa", finalidade: "venda", preco: 385_000, rua: "Rua São Geraldo", coord: [-19.03162, -40.53961], q: 3, s: 1, b: 2, v: 2, area: 160, terreno: 330, ano: 2011, dif: ["Quintal", "Área de serviço coberta", "Portão eletrônico"] },
  { titulo: "Casa com vista para o vale", tipo: "Casa", finalidade: "venda", preco: 450_000, rua: "Rua Florencio Schiffler", coord: [-19.04394, -40.53909], q: 3, s: 1, b: 2, v: 2, area: 200, terreno: 500, ano: 2018, dif: ["Vista para as montanhas", "Varanda ampla", "Pomar"] },
  { titulo: "Chácara com casa sede e pomar", tipo: "Chácara", finalidade: "venda", preco: 980_000, rua: "Rua São Francisco", coord: [-19.02973, -40.55056], q: 4, s: 2, b: 3, v: 4, area: 260, terreno: 2800, ano: 2009, dif: ["Pomar formado", "Piscina", "Lago", "Área de churrasco", "Poço artesiano"], destaque: true },
  { titulo: "Cobertura com terraço e piscina", tipo: "Cobertura", finalidade: "venda", preco: 1_150_000, rua: "Rua Duque de Caxias", coord: [-19.01687, -40.53609], q: 4, s: 3, b: 4, v: 3, area: 260, ano: 2023, dif: ["Piscina privativa", "Terraço gourmet", "Vista panorâmica", "Elevador privativo"], destaque: true },
  { titulo: "Casa nova com cozinha planejada", tipo: "Casa", finalidade: "venda", preco: 410_000, rua: "Rua da Pedreira", coord: [-18.99762, -40.53657], q: 3, s: 1, b: 2, v: 2, area: 150, terreno: 300, ano: 2020, dif: ["Construção recente", "Quintal", "Cozinha planejada"] },
  { titulo: "Casa no Residencial Pôr do Sol", tipo: "Casa", finalidade: "venda", preco: 560_000, rua: "Rua Augusto Bussulor", coord: [-18.99866, -40.53752], q: 3, s: 2, b: 3, v: 2, area: 185, terreno: 360, ano: 2022, dif: ["Espaço gourmet", "Energia solar", "Jardim"] },

  // ---------------- ALUGUEL ----------------
  { titulo: "Apartamento mobiliado no Centro", tipo: "Apartamento", finalidade: "aluguel", preco: 1_800, rua: "Avenida João XXIII", coord: [-19.01809, -40.5372], q: 2, s: 1, b: 2, v: 1, area: 78, ano: 2018, dif: ["Mobiliado", "Ar-condicionado", "Próximo à praça"] },
  { titulo: "Casa para locação no Glória", tipo: "Casa", finalidade: "aluguel", preco: 2_300, rua: "Rua Quatorze de Maio", coord: [-19.02043, -40.53292], q: 3, s: 1, b: 2, v: 2, area: 140, terreno: 280, ano: 2014, dif: ["Quintal", "Churrasqueira", "Aceita animais"] },
  { titulo: "Estúdio prático para morar sozinho", tipo: "Apartamento", finalidade: "aluguel", preco: 850, rua: "Rua Manoel da Silva", coord: [-19.01946, -40.53874], q: 1, s: 0, b: 1, v: 0, area: 38, ano: 2017, dif: ["Contas de água inclusas", "Perto do comércio", "Internet disponível"] },
  { titulo: "Casa com quintal no Boa Vista", tipo: "Casa", finalidade: "aluguel", preco: 1_350, rua: "Rua José Gomes", coord: [-19.00993, -40.53943], q: 2, s: 0, b: 1, v: 1, area: 90, terreno: 220, ano: 2011, dif: ["Quintal", "Garagem", "Ao lado de escola"] },
  { titulo: "Sobrado para alugar no Paraíso", tipo: "Sobrado", finalidade: "aluguel", preco: 2_900, rua: "Rua Alberto Antônio da Silva", coord: [-19.01679, -40.53404], q: 3, s: 3, b: 3, v: 2, area: 170, terreno: 260, ano: 2019, dif: ["Três suítes", "Varanda", "Armários planejados"] },
  { titulo: "Cobertura para alugar com terraço", tipo: "Cobertura", finalidade: "aluguel", preco: 4_200, rua: "Rua Padre Francisco Sokul", coord: [-19.01966, -40.534], q: 3, s: 2, b: 3, v: 2, area: 190, ano: 2021, dif: ["Terraço com churrasqueira", "Semimobiliada", "Elevador"], destaque: true },
  { titulo: "Apartamento claro com sol da manhã", tipo: "Apartamento", finalidade: "aluguel", preco: 1_500, rua: "Rua Eurico Salles", coord: [-19.01502, -40.53914], q: 2, s: 0, b: 1, v: 1, area: 72, ano: 2015, dif: ["Sol da manhã", "Sacada", "Prédio tranquilo"] },
  { titulo: "Casa de alto padrão para locação", tipo: "Casa", finalidade: "aluguel", preco: 5_500, rua: "Rua José Piumbini", coord: [-19.00243, -40.53704], q: 4, s: 4, b: 5, v: 3, area: 300, terreno: 540, ano: 2022, dif: ["Piscina", "Espaço gourmet", "Mobiliada", "Automação residencial"], destaque: true },
  { titulo: "Casa econômica com quintal", tipo: "Casa", finalidade: "aluguel", preco: 1_200, rua: "Rua Ana Groner Gude", coord: [-19.0106, -40.54134], q: 2, s: 0, b: 1, v: 1, area: 85, terreno: 200, ano: 2008, dif: ["Quintal", "Rua calma"] },
  { titulo: "Apartamento com sacada no Populares", tipo: "Apartamento", finalidade: "aluguel", preco: 1_900, rua: "Rua Pedro Lenzi", coord: [-19.01568, -40.54001], q: 3, s: 1, b: 2, v: 1, area: 95, ano: 2020, dif: ["Sacada", "Armários planejados", "Portão eletrônico"] },
  { titulo: "Casa no Jardim de Infância", tipo: "Casa", finalidade: "aluguel", preco: 2_100, rua: "Rua Nossa Senhora da Penha", coord: [-19.01326, -40.53734], q: 3, s: 1, b: 2, v: 2, area: 130, terreno: 260, ano: 2013, dif: ["Varanda", "Quintal", "Perto de escolas"] },
  { titulo: "Casa simples na Vila Comboni", tipo: "Casa", finalidade: "aluguel", preco: 1_100, rua: "Rua Daniel Comboni", coord: [-19.02668, -40.53101], q: 2, s: 0, b: 1, v: 1, area: 88, terreno: 200, ano: 2007, dif: ["Garagem", "Área de serviço"] },
];

function bairroMaisProximo(coord: [number, number]) {
  let melhor = BAIRROS[0];
  let menor = Infinity;
  for (const b of BAIRROS) {
    const d = distanciaMetros(coord, b.coord);
    if (d < menor) {
      menor = d;
      melhor = b;
    }
  }
  return melhor.nome;
}

function proximidades(coord: [number, number]) {
  const porCategoria = (cat: CategoriaPoi) =>
    PONTOS.filter((p) => p.categoria === cat)
      .map((p) => ({ ...p, d: distanciaMetros(coord, p.coord) }))
      .sort((a, b) => a.d - b.d)[0];
  return (["escola", "saude", "lazer", "transporte"] as CategoriaPoi[])
    .map(porCategoria)
    .filter(Boolean)
    .map((p) => ({ nome: p.nome, categoria: p.categoria, distancia: formatarDistancia(p.d) }));
}

function descrever(b: Base, bairro: string, prox: Imovel["proximidades"]) {
  const escola = prox.find((p) => p.categoria === "escola");
  const saude = prox.find((p) => p.categoria === "saude");
  const lazer = prox.find((p) => p.categoria === "lazer");
  const suites = b.s > 0 ? `, sendo ${b.s === 1 ? "uma suíte" : `${b.s} suítes`}` : "";
  const abre: Record<TipoImovel, string> = {
    Casa: `Casa de ${b.area} m² no bairro ${bairro}, com ${b.q} ${b.q === 1 ? "quarto" : "quartos"}${suites}.`,
    Apartamento: `Apartamento de ${b.area} m² no bairro ${bairro}, com ${b.q} ${b.q === 1 ? "quarto" : "quartos"}${suites}.`,
    Cobertura: `Cobertura de ${b.area} m² no bairro ${bairro}, com ${b.q} quartos${suites} e vista privilegiada da cidade.`,
    Sobrado: `Sobrado de dois pavimentos e ${b.area} m² no bairro ${bairro}, com ${b.q} quartos${suites}.`,
    Chácara: `Chácara com ${b.terreno?.toLocaleString("pt-BR")} m² de terreno e casa sede de ${b.area} m², a poucos minutos do centro de São Gabriel da Palha.`,
  };
  const meio = `Ambientes bem iluminados, acabamento cuidadoso e ${b.v === 0 ? "localização que dispensa carro" : `${b.v} ${b.v === 1 ? "vaga de garagem" : "vagas de garagem"}`}. Destaques: ${b.dif.slice(0, 3).join(", ").toLowerCase()}.`;
  const art = (nome = "") => (/^(Praça|Associação|Creche|Rodoviária|EE|EM)/.test(nome) ? "da" : "do");
  const fim = `Fica a ${lazer?.distancia} ${art(lazer?.nome)} ${lazer?.nome}, a ${escola?.distancia} ${art(escola?.nome)} ${escola?.nome} e a ${saude?.distancia} do ${saude?.nome}.`;
  const finalidade =
    b.finalidade === "aluguel"
      ? "Disponível para locação com contrato de 30 meses."
      : "Aceita financiamento bancário e uso do FGTS.";
  return `${abre[b.tipo]} ${meio} ${fim} ${finalidade}`;
}

function datasPublicacao(i: number) {
  // Datas entre 01/09/2026 e 30/11/2026, espalhadas de forma determinística
  const inicio = new Date("2026-09-01T12:00:00");
  const dias = (i * 37 + 11) % 91;
  const d = new Date(inicio.getTime() + dias * 86400000);
  return d.toISOString().slice(0, 10);
}

let iCasa = 0;
let iPredio = 0;

export const IMOVEIS: Imovel[] = BASE.map((b, i) => {
  const bairro = bairroMaisProximo(b.coord);
  const prox = proximidades(b.coord);
  const vertical = b.tipo === "Apartamento" || b.tipo === "Cobertura";
  let capa: string;
  if (vertical) {
    capa = iPredio < F.predio.length && i % 2 === 1 ? F.predio[iPredio++] : F.sala[(i * 7) % F.sala.length];
  } else {
    capa = F.casa[iCasa++ % F.casa.length];
  }
  const fotos = [
    capa,
    F.sala[(i * 3) % F.sala.length],
    F.cozinha[i % F.cozinha.length],
    F.quarto[i % F.quarto.length],
    F.banheiro[i % F.banheiro.length],
    F.sala[(i * 3 + 13) % F.sala.length],
    vertical ? F.quarto[(i + 5) % F.quarto.length] : F.casa[(i + 17) % F.casa.length],
  ].filter((v, idx, arr) => arr.indexOf(v) === idx);

  const numero = 40 + ((i * 97) % 860);
  return {
    id: `zi-${String(i + 1).padStart(3, "0")}`,
    codigo: `ZI-${(1040 + i * 7).toString()}`,
    titulo: b.titulo,
    tipo: b.tipo,
    finalidade: b.finalidade,
    preco: b.preco,
    condominio: vertical ? (b.finalidade === "venda" ? Math.round(b.area * 3.2) : Math.round(b.area * 2.6)) : undefined,
    iptu: Math.round(b.area * (b.finalidade === "venda" ? 6.5 : 4.5)),
    rua: b.rua,
    numero,
    bairro,
    coord: b.coord,
    quartos: b.q,
    suites: b.s,
    banheiros: b.b,
    vagas: b.v,
    area: b.area,
    areaTerreno: b.terreno,
    ano: b.ano,
    publicadoEm: datasPublicacao(i),
    fotos,
    descricao: descrever(b, bairro, prox),
    diferenciais: b.dif,
    proximidades: prox,
    destaque: b.destaque,
  };
});

export const imovelPorId = (id: string) => IMOVEIS.find((i) => i.id === id);
