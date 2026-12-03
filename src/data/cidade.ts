// Dados geográficos reais de São Gabriel da Palha (ES), extraídos do OpenStreetMap
// (© colaboradores do OpenStreetMap, licença ODbL).

export const CENTRO_CIDADE: [number, number] = [-19.0175, -40.5375];

export interface Bairro {
  nome: string;
  coord: [number, number];
}

export const BAIRROS: Bairro[] = [
  { nome: "Centro", coord: [-19.01814, -40.53627] },
  { nome: "Aimorés", coord: [-19.00769, -40.5379] },
  { nome: "Aparecida", coord: [-19.02612, -40.5376] },
  { nome: "Asa Branca", coord: [-19.02966, -40.53082] },
  { nome: "Boa Vista", coord: [-19.00786, -40.53908] },
  { nome: "Cachoeira da Onça", coord: [-19.04146, -40.54161] },
  { nome: "Colina", coord: [-19.01306, -40.54048] },
  { nome: "Glória", coord: [-19.02071, -40.53235] },
  { nome: "Gustavo Boone", coord: [-19.02754, -40.53354] },
  { nome: "Gustavo Milbratz", coord: [-18.9933, -40.53202] },
  { nome: "Jardim Passamani", coord: [-18.99895, -40.53254] },
  { nome: "Jardim Vitória", coord: [-19.01302, -40.54675] },
  { nome: "Jardim das Oliveiras", coord: [-19.00534, -40.53458] },
  { nome: "Jardim de Infância", coord: [-19.01302, -40.5389] },
  { nome: "Jovelino de Souza Valentin", coord: [-19.01788, -40.54525] },
  { nome: "João Colombi", coord: [-19.03072, -40.5345] },
  { nome: "Mirante", coord: [-19.0109, -40.5359] },
  { nome: "Nova Comboni", coord: [-19.02623, -40.53434] },
  { nome: "Paraíso", coord: [-19.01646, -40.53329] },
  { nome: "Populares", coord: [-19.01614, -40.54091] },
  { nome: "Progresso", coord: [-19.00815, -40.54457] },
  { nome: "Residencial Morar Bem", coord: [-19.0077, -40.52837] },
  { nome: "Residencial Pôr do Sol", coord: [-18.99892, -40.53867] },
  { nome: "Santa Cecília", coord: [-19.02057, -40.53831] },
  { nome: "Santa Helena", coord: [-19.00084, -40.53781] },
  { nome: "Santa Rita", coord: [-19.01334, -40.5430] },
  { nome: "Santa Terezinha", coord: [-19.03227, -40.54029] },
  { nome: "São Sebastião", coord: [-19.0209, -40.5425] },
  { nome: "São Vicente", coord: [-19.01485, -40.536] },
  { nome: "Vila Comboni", coord: [-19.02775, -40.52982] },
];

export type CategoriaPoi = "escola" | "saude" | "lazer" | "transporte";

export interface PontoInteresse {
  nome: string;
  categoria: CategoriaPoi;
  coord: [number, number];
}

export const PONTOS: PontoInteresse[] = [
  // Saúde
  { nome: "Hospital Doutor Fernando Serra", categoria: "saude", coord: [-19.02047, -40.53337] },
  { nome: "Hospital Santa Rita", categoria: "saude", coord: [-19.01314, -40.54342] },
  // Escolas
  { nome: "CE Adventista de São Gabriel da Palha", categoria: "escola", coord: [-19.02022, -40.5361] },
  { nome: "EEB Coopesg Robusta", categoria: "escola", coord: [-19.01598, -40.54274] },
  { nome: "EEEF Bairro Boa Vista", categoria: "escola", coord: [-19.00684, -40.53972] },
  { nome: "EEEF Professor Carlos Dias Miranda Cunha", categoria: "escola", coord: [-19.0153, -40.54087] },
  { nome: "EEEFM São Gabriel da Palha", categoria: "escola", coord: [-19.01178, -40.53517] },
  { nome: "EMEF Ilda Ferreira da Fonseca Martins", categoria: "escola", coord: [-19.01031, -40.53949] },
  { nome: "EMEF Irmã Adelaide Bertocchi", categoria: "escola", coord: [-19.02206, -40.53541] },
  { nome: "EMEF Professora Maria Celeste Torezzani Storch", categoria: "escola", coord: [-19.0214, -40.53705] },
  { nome: "EMEIEF Bem Viver", categoria: "escola", coord: [-19.0305, -40.52964] },
  { nome: "EMEIEF João Gabriel", categoria: "escola", coord: [-19.03357, -40.54087] },
  { nome: "EMEF Bertolo Malacarne", categoria: "escola", coord: [-19.04095, -40.54192] },
  { nome: "Centro de Formação Dom José Dalvit", categoria: "escola", coord: [-19.01733, -40.53608] },
  { nome: "Creche Chapeuzinho Vermelho", categoria: "escola", coord: [-19.01775, -40.53613] },
  // Praças, parques e esporte
  { nome: "Praça Barão do Rio Branco", categoria: "lazer", coord: [-19.02017, -40.53467] },
  { nome: "Praça Vicente Glazar", categoria: "lazer", coord: [-19.02072, -40.53299] },
  { nome: "Praça Aurelio Bastianelo", categoria: "lazer", coord: [-19.01694, -40.53763] },
  { nome: "Praça da Bíblia", categoria: "lazer", coord: [-19.02074, -40.53718] },
  { nome: "Praça Antônio Augusto Genelhu", categoria: "lazer", coord: [-19.01812, -40.53728] },
  { nome: "Praça Bairro Populares", categoria: "lazer", coord: [-19.01606, -40.54108] },
  { nome: "Praça Cachoeira da Onça", categoria: "lazer", coord: [-19.04377, -40.54032] },
  { nome: "Ginásio Anastácio Cassar", categoria: "lazer", coord: [-19.01572, -40.53734] },
  { nome: "Estádio Bairro São Sebastião", categoria: "lazer", coord: [-19.01917, -40.54356] },
  { nome: "Associação Esportiva CTVE", categoria: "lazer", coord: [-19.01497, -40.53868] },
  // Transporte
  { nome: "Rodoviária de São Gabriel da Palha", categoria: "transporte", coord: [-19.01864, -40.535] },
];

export const CATEGORIAS_POI: Record<CategoriaPoi, { rotulo: string; cor: string; singular: string }> = {
  transporte: { rotulo: "Rodoviária", singular: "Rodoviária", cor: "#7fb3e6" },
  lazer: { rotulo: "Praças e esporte", singular: "Praça", cor: "#79c08f" },
  escola: { rotulo: "Escolas", singular: "Escola", cor: "#e2b65f" },
  saude: { rotulo: "Hospitais", singular: "Hospital", cor: "#e27d6f" },
};
