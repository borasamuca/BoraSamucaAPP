/**
 * CONTEÚDO DEMONSTRATIVO
 * ─────────────────────────────────────────────────────────────────────
 * Todos os registros abaixo têm `demo: true` e aparecem no app com o selo
 * "Demonstração". Eles existem para mostrar como a plataforma funciona.
 *
 * Regras seguidas:
 *  - Nenhum preço, horário, distância, endereço ou condição de estrada foi
 *    inventado. Esses campos ficam vazios até o administrador cadastrar
 *    informações verificadas.
 *  - Coordenadas são APROXIMADAS (região/município) e servem apenas para
 *    posicionar o pin no mapa de demonstração.
 *  - Não há fotografias: o app gera capas ilustradas por categoria até
 *    que o administrador envie fotos reais.
 */
import type { Artigo, Categoria, Configuracoes, Destino, Rota } from '../types'

const NOW = '2026-12-01T12:00:00.000Z'

export const seedCategorias: Categoria[] = [
  { id: 'cat-cachoeiras', nome: 'Cachoeiras', slug: 'cachoeiras', descricao: 'Quedas d’água, poços e banhos de rio.', icone: 'cachoeira', ordem: 1, status: 'publicado', tipo: 'destino' },
  { id: 'cat-praias', nome: 'Praias', slug: 'praias', descricao: 'Litoral, dunas e beira-mar.', icone: 'praia', ordem: 2, status: 'publicado', tipo: 'destino' },
  { id: 'cat-montanhas', nome: 'Montanhas', slug: 'montanhas', descricao: 'Serras, chapadas e morros.', icone: 'montanha', ordem: 3, status: 'publicado', tipo: 'destino' },
  { id: 'cat-mirantes', nome: 'Mirantes', slug: 'mirantes', descricao: 'Pontos altos com vista panorâmica.', icone: 'mirante', ordem: 4, status: 'publicado', tipo: 'destino' },
  { id: 'cat-estradas', nome: 'Estradas', slug: 'estradas', descricao: 'Trechos que valem a viagem por si só.', icone: 'estrada', ordem: 5, status: 'publicado', tipo: 'destino' },
  { id: 'cat-parques', nome: 'Parques naturais', slug: 'parques', descricao: 'Parques nacionais, estaduais e áreas protegidas.', icone: 'parque', ordem: 6, status: 'publicado', tipo: 'destino' },
  { id: 'cat-cidades', nome: 'Cidades históricas', slug: 'cidades', descricao: 'Centros históricos, arquitetura e cultura.', icone: 'cidade', ordem: 7, status: 'publicado', tipo: 'destino' },
  { id: 'cat-gastronomia', nome: 'Gastronomia', slug: 'gastronomia', descricao: 'Mercados, comidas típicas e sabores locais.', icone: 'gastronomia', ordem: 8, status: 'publicado', tipo: 'destino' },
  { id: 'cat-aventura', nome: 'Aventura', slug: 'aventura', descricao: 'Trilhas, passeios e experiências ao ar livre.', icone: 'aventura', ordem: 9, status: 'publicado', tipo: 'destino' },

  { id: 'art-motociclistas', nome: 'Dicas para motociclistas', slug: 'motociclistas', descricao: null, icone: 'moto', ordem: 1, status: 'publicado', tipo: 'artigo' },
  { id: 'art-planejamento', nome: 'Planejamento de viagens', slug: 'planejamento', descricao: null, icone: 'mapa', ordem: 2, status: 'publicado', tipo: 'artigo' },
  { id: 'art-seguranca', nome: 'Segurança na estrada', slug: 'seguranca', descricao: null, icone: 'escudo', ordem: 3, status: 'publicado', tipo: 'artigo' },
  { id: 'art-equipamentos', nome: 'Equipamentos', slug: 'equipamentos', descricao: null, icone: 'capacete', ordem: 4, status: 'publicado', tipo: 'artigo' },
  { id: 'art-manutencao', nome: 'Manutenção preventiva', slug: 'manutencao', descricao: null, icone: 'ferramenta', ordem: 5, status: 'publicado', tipo: 'artigo' },
  { id: 'art-economia', nome: 'Viagens econômicas', slug: 'viagens-economicas', descricao: null, icone: 'moeda', ordem: 6, status: 'publicado', tipo: 'artigo' },
  { id: 'art-chuva', nome: 'Cuidados em dias de chuva', slug: 'chuva', descricao: null, icone: 'chuva', ordem: 7, status: 'publicado', tipo: 'artigo' },
  { id: 'art-bagagem', nome: 'Organização de bagagem', slug: 'bagagem', descricao: null, icone: 'mochila', ordem: 8, status: 'publicado', tipo: 'artigo' },
  { id: 'art-turismo', nome: 'Turismo e destinos', slug: 'turismo', descricao: null, icone: 'pin', ordem: 9, status: 'publicado', tipo: 'artigo' },
  { id: 'art-curiosidades', nome: 'Curiosidades sobre estradas', slug: 'curiosidades', descricao: null, icone: 'placa', ordem: 10, status: 'publicado', tipo: 'artigo' },
]

const DEMO_NOTE =
  '\n\nEste é um conteúdo de demonstração. As informações práticas deste destino (acesso, horários, valores e estrutura) ainda não foram verificadas e serão publicadas pelo administrador.'

function destino(d: Partial<Destino> & Pick<Destino, 'id' | 'nome' | 'slug' | 'cidade' | 'estado' | 'categoria_id' | 'resumo' | 'descricao'>): Destino {
  return {
    pais: 'Brasil',
    latitude: null,
    longitude: null,
    endereco: null,
    experiencias: [],
    imagem_principal: null,
    galeria: [],
    informacoes_uteis: {},
    destaque: false,
    destaque_ordem: 0,
    demo: true,
    status: 'publicado',
    data_criacao: NOW,
    data_atualizacao: NOW,
    info_verificada_em: null,
    ...d,
    descricao: d.descricao + DEMO_NOTE,
  }
}

export const seedDestinos: Destino[] = [
  destino({
    id: 'd-lencois', nome: 'Parque Nacional dos Lençóis Maranhenses', slug: 'lencois-maranhenses',
    cidade: 'Barreirinhas', estado: 'MA', categoria_id: 'cat-parques', latitude: -2.53, longitude: -43.1,
    experiencias: ['natureza', 'aventura', 'fotografia'], destaque: true, destaque_ordem: 1,
    resumo: 'Campo de dunas brancas entremeadas por lagoas de água da chuva, no litoral leste do Maranhão.',
    descricao: 'Os Lençóis Maranhenses formam uma das paisagens mais conhecidas do Brasil: um grande campo de dunas de areia branca onde, na época das chuvas, se formam lagoas de água doce entre os montes de areia. O parque nacional é uma unidade de conservação federal e o acesso às áreas de dunas costuma ser feito em veículos 4x4 ou por trilhas.',
  }),
  destino({
    id: 'd-saoluis', nome: 'Centro Histórico de São Luís', slug: 'centro-historico-sao-luis',
    cidade: 'São Luís', estado: 'MA', categoria_id: 'cat-cidades', latitude: -2.5297, longitude: -44.3028,
    experiencias: ['cultura', 'história', 'gastronomia'], destaque: true, destaque_ordem: 2,
    resumo: 'Casarões coloniais revestidos de azulejos portugueses no coração da capital maranhense.',
    descricao: 'O Centro Histórico de São Luís reúne um grande conjunto de casarões dos séculos XVIII e XIX, muitos com fachadas de azulejos. O conjunto é reconhecido como Patrimônio Mundial pela UNESCO e é um bom ponto de partida para conhecer a cultura maranhense, do bumba-meu-boi à culinária local.',
  }),
  destino({
    id: 'd-chapada', nome: 'Parque Nacional da Chapada das Mesas', slug: 'chapada-das-mesas',
    cidade: 'Carolina', estado: 'MA', categoria_id: 'cat-montanhas', latitude: -7.1, longitude: -47.3,
    experiencias: ['natureza', 'cachoeiras', 'trilhas'], destaque: true, destaque_ordem: 3,
    resumo: 'Morros de topo plano, cerrado e rios de água clara no sul do Maranhão.',
    descricao: 'A Chapada das Mesas recebe esse nome por causa dos morros de topo achatado que marcam a paisagem do cerrado no sul do Maranhão. A região, com base na cidade de Carolina, é conhecida pelas cachoeiras, poços e mirantes naturais.',
  }),
  destino({
    id: 'd-atins', nome: 'Atins', slug: 'atins',
    cidade: 'Barreirinhas', estado: 'MA', categoria_id: 'cat-praias', latitude: -2.57, longitude: -42.74,
    experiencias: ['praia', 'natureza', 'kitesurf'], destaque: true, destaque_ordem: 4,
    resumo: 'Vilarejo na foz do Rio Preguiças, entre o mar e as dunas dos Lençóis.',
    descricao: 'Atins é um povoado do município de Barreirinhas, localizado no encontro do Rio Preguiças com o mar e próximo ao campo de dunas dos Lençóis Maranhenses. É conhecido pela atmosfera tranquila e pelos ventos, que atraem praticantes de kitesurf.',
  }),
  destino({
    id: 'd-alcantara', nome: 'Centro Histórico de Alcântara', slug: 'alcantara',
    cidade: 'Alcântara', estado: 'MA', categoria_id: 'cat-cidades', latitude: -2.405, longitude: -44.415,
    experiencias: ['história', 'cultura'],
    resumo: 'Cidade colonial com ruínas e casarões, do outro lado da Baía de São Marcos.',
    descricao: 'Alcântara guarda ruínas, igrejas e casarões do período colonial e fica em frente a São Luís, do outro lado da Baía de São Marcos. O centro histórico é tombado pelo patrimônio nacional.',
  }),
  destino({
    id: 'd-carolina-cachoeiras', nome: 'Cachoeiras de Carolina', slug: 'cachoeiras-de-carolina',
    cidade: 'Carolina', estado: 'MA', categoria_id: 'cat-cachoeiras', latitude: -7.33, longitude: -47.47,
    experiencias: ['cachoeiras', 'banho de rio', 'natureza'],
    resumo: 'O entorno de Carolina concentra quedas d’água e poços para banho.',
    descricao: 'O município de Carolina é a principal base para visitar as cachoeiras da região da Chapada das Mesas. As quedas ficam espalhadas pelo cerrado e muitas estão em propriedades particulares, com regras próprias de visitação.',
  }),
  destino({
    id: 'd-mandacaru', nome: 'Farol de Mandacaru', slug: 'farol-de-mandacaru',
    cidade: 'Barreirinhas', estado: 'MA', categoria_id: 'cat-mirantes', latitude: -2.59, longitude: -42.72,
    experiencias: ['mirante', 'fotografia'],
    resumo: 'Farol no povoado de Mandacaru, à beira do Rio Preguiças.',
    descricao: 'O Farol de Mandacaru fica no povoado de mesmo nome, às margens do Rio Preguiças, e costuma fazer parte dos passeios de barco que descem o rio a partir de Barreirinhas.',
  }),
  destino({
    id: 'd-delta', nome: 'Delta do Parnaíba (lado maranhense)', slug: 'delta-do-parnaiba-maranhao',
    cidade: 'Tutóia', estado: 'MA', categoria_id: 'cat-aventura', latitude: -2.76, longitude: -42.27,
    experiencias: ['aventura', 'passeio de barco', 'natureza'],
    resumo: 'Labirinto de ilhas, canais e manguezais na divisa entre Maranhão e Piauí.',
    descricao: 'O Delta do Parnaíba é um delta em mar aberto formado pelo Rio Parnaíba, com dezenas de ilhas, igarapés e manguezais. Do lado maranhense, cidades como Tutóia e Araioses dão acesso à região.',
  }),
  destino({
    id: 'd-mercado', nome: 'Mercado Central de São Luís', slug: 'mercado-central-sao-luis',
    cidade: 'São Luís', estado: 'MA', categoria_id: 'cat-gastronomia', latitude: -2.531, longitude: -44.298,
    experiencias: ['gastronomia', 'cultura'],
    resumo: 'Mercado tradicional para conhecer ingredientes e sabores do Maranhão.',
    descricao: 'O Mercado Central é um dos mercados tradicionais de São Luís, com bancas de peixes, mariscos, temperos, frutas regionais e produtos típicos, como a farinha d’água e os ingredientes do arroz de cuxá.',
  }),
  destino({
    id: 'd-mangue-seco-calhau', nome: 'Praia do Calhau', slug: 'praia-do-calhau',
    cidade: 'São Luís', estado: 'MA', categoria_id: 'cat-praias', latitude: -2.483, longitude: -44.245,
    experiencias: ['praia', 'pôr do sol'],
    resumo: 'Praia urbana de São Luís, de faixa de areia larga na maré baixa.',
    descricao: 'A Praia do Calhau é uma das praias urbanas de São Luís. Como em todo o litoral maranhense, a variação das marés é grande e muda bastante a paisagem ao longo do dia.',
  }),
]

function rota(r: Partial<Rota> & Pick<Rota, 'id' | 'nome' | 'slug' | 'origem' | 'destino' | 'estado' | 'descricao'>): Rota {
  return {
    origem_coord: null, destino_coord: null, distancia_km: null, duracao_estimada: null,
    regiao: null, tipo_de_percurso: null, experiencia: null, condicoes_estrada: null,
    condicoes_atualizadas_em: null, recomendacoes: null, pontos_de_parada: [], imagem: null,
    coordenadas: [], destaque: false, demo: true, status: 'publicado', data_criacao: NOW, data_atualizacao: NOW,
    ...r,
  }
}

export const seedRotas: Rota[] = [
  rota({
    id: 'r-slz-barreirinhas', nome: 'Da capital aos Lençóis', slug: 'sao-luis-barreirinhas',
    origem: 'São Luís, MA', destino: 'Barreirinhas, MA', estado: 'MA', regiao: 'Norte maranhense',
    origem_coord: { lat: -2.5297, lng: -44.3028 }, destino_coord: { lat: -2.7547, lng: -42.8264 },
    experiencia: 'Litoral e dunas', destaque: true,
    descricao: 'Trajeto de demonstração ligando a capital maranhense a Barreirinhas, principal porta de entrada dos Lençóis Maranhenses. Distância, tempo, tipo de pavimento e condições da estrada serão publicados após verificação.',
    pontos_de_parada: [{ nome: 'Barreirinhas', tipo: 'interesse', descricao: 'Base para os passeios nos Lençóis e no Rio Preguiças.', latitude: -2.7547, longitude: -42.8264 }],
  }),
  rota({
    id: 'r-imperatriz-carolina', nome: 'Rumo à Chapada das Mesas', slug: 'imperatriz-carolina',
    origem: 'Imperatriz, MA', destino: 'Carolina, MA', estado: 'MA', regiao: 'Sul maranhense',
    origem_coord: { lat: -5.5264, lng: -47.4919 }, destino_coord: { lat: -7.3356, lng: -47.4697 },
    experiencia: 'Cerrado e chapadas', destaque: true,
    descricao: 'Trajeto de demonstração entre Imperatriz e Carolina, cidade-base da Chapada das Mesas. Distância, tempo e condições da estrada serão publicados após verificação.',
  }),
  rota({
    id: 'r-barreirinhas-atins', nome: 'Barreirinhas a Atins', slug: 'barreirinhas-atins',
    origem: 'Barreirinhas, MA', destino: 'Atins, MA', estado: 'MA', regiao: 'Norte maranhense',
    origem_coord: { lat: -2.7547, lng: -42.8264 }, destino_coord: { lat: -2.57, lng: -42.74 },
    experiencia: 'Litoral e dunas', destaque: true,
    descricao: 'Trajeto de demonstração entre Barreirinhas e o povoado de Atins. O acesso à região envolve trechos de areia e travessias; o tipo de veículo adequado e as condições do caminho serão informados após verificação.',
  }),
]

const art = (a: Partial<Artigo> & Pick<Artigo, 'id' | 'titulo' | 'slug' | 'resumo' | 'conteudo' | 'categoria_id'>): Artigo => ({
  subtitulo: null, imagem_de_capa: null, autor: 'Equipe BoraSamuca', destaque: false, demo: true,
  status: 'publicado', data_publicacao: NOW, data_atualizacao: NOW, ...a,
})

const AVISO = '<hr><p><em>Conteúdo de demonstração do BoraSamuca. As recomendações são gerais e não substituem as orientações do fabricante do seu veículo nem as regras de trânsito.</em></p>'

export const seedArtigos: Artigo[] = [
  art({
    id: 'a-checklist', titulo: 'Checklist antes de pegar a estrada', slug: 'checklist-antes-de-pegar-a-estrada',
    subtitulo: 'Dez minutos de conferência que evitam horas de dor de cabeça', categoria_id: 'art-planejamento', destaque: true,
    data_publicacao: '2026-11-28T12:00:00.000Z',
    resumo: 'Uma lista prática para revisar veículo, documentos e roteiro antes de sair de casa.',
    conteudo: `<p>A melhor parte de uma viagem começa antes da partida. Uma conferência rápida no veículo, nos documentos e no roteiro reduz imprevistos e deixa a cabeça livre para aproveitar o caminho.</p>
<h2>Veículo</h2><ul><li>Calibragem dos pneus (inclusive o estepe, no caso de carros), conforme o manual.</li><li>Nível de óleo, fluido de freio e água do radiador.</li><li>Luzes: farol, lanternas, setas e luz de freio.</li><li>Na moto: folga e lubrificação da corrente.</li></ul>
<h2>Documentos</h2><ul><li>Habilitação e documento do veículo (físico ou digital).</li><li>Documento pessoal com foto.</li><li>Contatos de emergência anotados também fora do celular.</li></ul>
<h2>Roteiro</h2><ul><li>Defina onde abastecer, principalmente em trechos com poucas cidades.</li><li>Baixe mapas da região para usar sem sinal de internet.</li><li>Avise alguém sobre o trajeto e o horário previsto de chegada.</li></ul>
<blockquote>Saia descansado. Cansaço ao volante ou no guidão é um risco tão sério quanto um pneu careca.</blockquote>${AVISO}`,
  }),
  art({
    id: 'a-chuva-moto', titulo: 'Pilotando na chuva: o que muda', slug: 'pilotando-na-chuva',
    subtitulo: 'Visibilidade, aderência e distância: os três cuidados principais', categoria_id: 'art-chuva', destaque: true,
    data_publicacao: '2026-11-20T12:00:00.000Z',
    resumo: 'Como adaptar a pilotagem e a condução quando o tempo vira no meio do caminho.',
    conteudo: `<p>Chuva não precisa significar fim de viagem, mas exige outra postura. O asfalto fica escorregadio, a visibilidade cai e os outros motoristas também enxergam menos.</p>
<h2>Seja visto</h2><p>Use roupas ou capa de chuva com cores claras e faixas refletivas. Mantenha o farol aceso.</p>
<h2>Aumente a distância</h2><p>A frenagem fica mais longa no piso molhado. Dobre a distância do veículo à frente e evite frear de forma brusca.</p>
<h2>Cuidado com as faixas pintadas</h2><p>Faixas de pedestre, tampas de bueiro e trilhos ficam muito escorregadios. Passe por elas com a moto em pé, sem acelerar ou frear em cima.</p>
<h2>Saiba a hora de parar</h2><p>Se a chuva estiver forte a ponto de você não enxergar bem, procure um local seguro, fora da pista, e espere. Acostamento não é lugar de abrigo.</p>${AVISO}`,
  }),
  art({
    id: 'a-bagagem-moto', titulo: 'Como organizar a bagagem na moto', slug: 'como-organizar-bagagem-na-moto',
    subtitulo: 'Peso baixo, centralizado e bem preso', categoria_id: 'art-bagagem',
    data_publicacao: '2026-11-12T12:00:00.000Z',
    resumo: 'Princípios simples para levar o necessário sem comprometer a estabilidade da moto.',
    conteudo: `<p>Bagagem mal distribuída muda o comportamento da moto. A regra geral é: o mais pesado, o mais baixo e o mais perto do centro possível.</p>
<h2>Distribuição</h2><ul><li>Itens pesados nos alforjes laterais, equilibrando os dois lados.</li><li>Bauleto com itens leves e de uso frequente.</li><li>Respeite a capacidade de carga informada pelo fabricante.</li></ul>
<h2>Fixação</h2><p>Use cintas ou redes elásticas próprias e confira o aperto a cada parada. Nada pode encostar no escapamento ou na roda.</p>
<h2>Na mochila do piloto, só o leve</h2><p>Documentos, carteira e celular. Peso nas costas cansa e atrapalha em caso de queda.</p>${AVISO}`,
  }),
  art({
    id: 'a-manutencao', titulo: 'Manutenção preventiva para viagens longas', slug: 'manutencao-preventiva-viagens-longas',
    subtitulo: 'O que revisar com antecedência, e não na véspera', categoria_id: 'art-manutencao',
    data_publicacao: '2026-11-05T12:00:00.000Z',
    resumo: 'Os itens que merecem atenção uma ou duas semanas antes de uma viagem longa.',
    conteudo: `<p>Fazer a revisão com alguns dias de antecedência dá tempo de trocar peças e testar o veículo antes de cair na estrada.</p>
<h2>Itens a verificar</h2><ul><li><strong>Pneus:</strong> profundidade dos sulcos, rachaduras e data de fabricação.</li><li><strong>Freios:</strong> pastilhas, discos e fluido.</li><li><strong>Transmissão:</strong> corrente, coroa e pinhão na moto; correias no carro.</li><li><strong>Bateria:</strong> terminais limpos e carga adequada.</li><li><strong>Óleo e filtros:</strong> conforme o plano do fabricante.</li></ul>
<p>Depois da revisão, rode alguns quilômetros na cidade para conferir se está tudo certo.</p>${AVISO}`,
  }),
  art({
    id: 'a-economia', titulo: 'Viajar gastando menos', slug: 'viajar-gastando-menos',
    subtitulo: 'Planejamento é o que mais pesa no orçamento', categoria_id: 'art-economia',
    data_publicacao: '2026-10-30T12:00:00.000Z',
    resumo: 'Ideias práticas para economizar em combustível, hospedagem e alimentação.',
    conteudo: `<p>Uma viagem econômica começa no planejamento. Saber onde parar e quanto vai rodar ajuda a evitar gastos de última hora.</p>
<h2>Combustível</h2><p>Manter a calibragem correta e uma velocidade constante ajuda no consumo. Peso extra desnecessário também pesa no tanque.</p>
<h2>Hospedagem</h2><p>Fora da alta temporada e em dias de semana, os preços costumam ser mais baixos. Pousadas familiares e campings são boas alternativas.</p>
<h2>Alimentação</h2><p>Leve água e lanches para os trechos longos e prefira comer onde os moradores comem.</p>${AVISO}`,
  }),
  art({
    id: 'a-equipamentos', titulo: 'Equipamentos essenciais para viajar de moto', slug: 'equipamentos-essenciais-moto',
    subtitulo: 'Proteção vem antes de conforto, mas os dois podem andar juntos', categoria_id: 'art-equipamentos',
    data_publicacao: '2026-10-22T12:00:00.000Z',
    resumo: 'Capacete, jaqueta, luvas, calça e bota: o básico de proteção para a estrada.',
    conteudo: `<p>Na estrada, o equipamento é a sua carroceria. Vale investir no que protege de verdade.</p>
<h2>O básico</h2><ul><li><strong>Capacete</strong> com certificação do Inmetro e do tamanho certo.</li><li><strong>Jaqueta e calça</strong> com proteções em ombros, cotovelos, joelhos e quadril.</li><li><strong>Luvas</strong> com reforço na palma.</li><li><strong>Botas</strong> que cubram o tornozelo.</li></ul>
<h2>Para o clima</h2><p>Em regiões quentes, prefira peças ventiladas. Tenha sempre uma capa de chuva na bagagem.</p>${AVISO}`,
  }),
]

export const seedConfiguracoes: Configuracoes = {
  id: 'config',
  nome_do_projeto: 'BoraSamuca',
  descricao: 'Um lugar para descobrir destinos, conhecer caminhos e encontrar informações para sua próxima aventura.',
  slogan: 'Bora descobrir onde essa estrada vai dar.',
  sobre: 'O BoraSamuca é um guia digital gratuito para quem gosta de viajar, explorar destinos, conhecer estradas e descobrir novos lugares. Aqui você encontra destinos, rotas e dicas organizados para ajudar a planejar a próxima saída, sem precisar criar conta.',
  objetivo: 'Reunir, em um só lugar, informações úteis e verificadas sobre destinos e caminhos do Brasil, começando pelo Maranhão, para que mais gente se sinta segura e animada para pegar a estrada.',
  logo: null,
  redes_sociais: { instagram: 'https://instagram.com/', youtube: 'https://youtube.com/', tiktok: 'https://tiktok.com/' },
  informacoes_de_contato: { whatsapp: '+55 98 90000-0000' },
  politica_privacidade: `<p>O BoraSamuca não exige cadastro e não coleta dados pessoais dos visitantes.</p>
<h2>Dados guardados no seu aparelho</h2><p>Seus <strong>favoritos</strong> e <strong>pesquisas recentes</strong> ficam salvos apenas no armazenamento local do seu navegador. Eles não são enviados para nossos servidores e podem ser apagados a qualquer momento pela página de favoritos, pela busca ou limpando os dados do navegador.</p>
<h2>Localização</h2><p>A sua localização só é usada quando você permite, para centralizar o mapa e mostrar destinos próximos. Ela não é armazenada nem enviada para nós.</p>
<h2>Serviços de terceiros</h2><p>O mapa é exibido por um provedor de mapas, e o botão “Como chegar” abre um serviço externo de navegação. Esses serviços têm políticas de privacidade próprias.</p>`,
  termos_de_uso: `<p>O BoraSamuca é um guia de consulta gratuito. Ao usar o aplicativo, você concorda com estes termos.</p>
<h2>Sobre as informações</h2><p>Trabalhamos para publicar informações corretas e indicamos a data da última atualização sempre que possível. Mesmo assim, condições de estradas, horários, preços e acessos mudam. Confirme as informações com fontes oficiais e com os responsáveis pelos locais antes de viajar.</p>
<h2>Responsabilidade na estrada</h2><p>O planejamento e a condução da viagem são de responsabilidade de cada viajante. Respeite as leis de trânsito, as regras das áreas protegidas e as orientações locais.</p>
<h2>Conteúdo</h2><p>Textos e imagens do BoraSamuca não podem ser reproduzidos para fins comerciais sem autorização.</p>`,
  creditos: 'Projeto BoraSamuca. Mapas © colaboradores do OpenStreetMap (ou Mapbox, quando configurado). Ícones e ilustrações próprios do projeto.',
  home_artigos: ['a-checklist', 'a-chuva-moto'],
  home_rotas: ['r-slz-barreirinhas', 'r-imperatriz-carolina', 'r-barreirinhas-atins'],
}
