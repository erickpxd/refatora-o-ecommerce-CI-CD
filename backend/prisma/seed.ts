import { Category, Prisma, PrismaClient, Role } from '@prisma/client';
import { randomBytes } from 'node:crypto';
import * as argon2 from 'argon2';

type Listing = [name: string, description: string, price: number, stock: number, originalPrice?: number];

const collections: { folder: string; seller: string; category: Category; listings: Listing[] }[] = [
  {
    folder: 'tech', seller: 'Circuito Digital', category: Category.ELECTRONICS, listings: [
      ['Smartphone Atlas 5G 256 GB', 'Tela OLED de 6,4 polegadas, câmera tripla e bateria de 5.000 mAh.', 2299.90, 14, 2699.90],
      ['Notebook Norte 14', 'Notebook de alumínio com 16 GB de memória, SSD de 512 GB e tela Full HD de 14”.', 3699.90, 8],
      ['Teclado mecânico Duna 75', 'Layout compacto, teclas em PBT e switches táteis substituíveis.', 279.90, 21, 349.90],
      ['Mouse sem fio Traço', 'Sensor ajustável até 3.200 DPI e conexão por receptor USB ou Bluetooth.', 119.90, 25],
      ['Fone sem fio Brisa ANC', 'Cancelamento ativo de ruído, almofadas macias e até 35 horas de autonomia.', 389.90, 19, 459.90],
      ['Monitor Horizonte Ultrawide 29”', 'Painel IPS de 29 polegadas, formato 21:9 e duas entradas HDMI.', 1149.90, 9],
      ['Caixa Bluetooth Trilha', 'Modelo portátil com resistência IPX5 e até 12 horas por carga.', 189.90, 24],
      ['Pulseira Fit Uno', 'Monitore passos, sono e frequência cardíaca com tela de 1,5 polegada.', 129.90, 32],
      ['Fones Aurora Mini', 'Par intra-auricular sem fio com estojo USB-C e três tamanhos de ponteira.', 149.90, 27, 189.90],
      ['Hub USB-C Ponte 6 em 1', 'Adaptador com HDMI 4K, USB-A, leitor SD e passagem de energia.', 149.90, 16],
      ['Webcam Estúdio Full HD', 'Vídeo 1080p a 30 quadros por segundo, microfone integrado e clipe articulado.', 179.90, 13],
      ['Mouse pad Maré XL', 'Superfície têxtil de 80 × 30 cm com base antiderrapante e borda costurada.', 69.90, 38],
    ],
  },
  {
    folder: 'style', seller: 'Rua Onze', category: Category.CLOTHING, listings: [
      ['Camiseta Essencial de algodão', 'Malha encorpada de algodão na cor off-white, modelagem reta, tamanho M.', 79.90, 42],
      ['Tênis de lona Costa', 'Tênis casual off-white com solado de borracha vulcanizada, tamanho 39.', 179.90, 18, 219.90],
      ['Mochila Urbana Terra 20 L', 'Náilon verde-oliva com bolso frontal e compartimento para notebook de 15”.', 189.90, 14, 249.90],
      ['Boné Areia de sarja', 'Sarja de algodão com aba curva e ajuste traseiro por fivela.', 64.90, 33],
      ['Jaqueta corta-vento Serra', 'Jaqueta leve com capuz, acabamento repelente à água e bolsos laterais.', 249.90, 22],
      ['Óculos polarizados Litoral', 'Armação marrom em acetato, lentes UV400 e estojo incluso.', 139.90, 20],
      ['Bolsa transversal Noite', 'Bolsa compacta marinho com zíper e alça regulável de 75 a 125 cm.', 119.90, 15, 149.90],
      ['Guarda-chuva compacto Nimbo', 'Abertura automática, armação reforçada e capa de transporte.', 84.90, 28],
      ['Garrafa térmica Vinho 500 ml', 'Aço inox de parede dupla, tampa estanque e pintura fosca.', 99.90, 22],
      ['Carteira Vale em couro', 'Carteira marrom com seis divisórias para cartões e bolso para cédulas.', 89.90, 17],
      ['Meias Caneladas Brancas, 3 pares', 'Algodão com elastano, punho canelado e calcanhar reforçado, 37–43.', 39.90, 48],
      ['Relógio Linha Clara', 'Mostrador branco de 39 mm, movimento a quartzo e pulseira preta.', 259.90, 9, 319.90],
    ],
  },
  {
    folder: 'home', seller: 'Casa do Dia', category: Category.FOOD, listings: [
      ['Café Serra em grãos 250 g', 'Café arábica de torra média com notas de chocolate e castanha.', 36.90, 34, 42.90],
      ['Mel silvestre 350 g', 'Mel de floradas silvestres em pote de vidro com tampa de rosca.', 29.90, 31],
      ['Granola da Manhã 350 g', 'Aveia assada com sementes, castanha de caju e toque de canela.', 26.90, 36],
      ['Chocolate intenso 70% 90 g', 'Tablete de cacau intenso, com notas naturalmente frutadas.', 18.90, 49],
      ['Chá verde Folha 50 g', 'Folhas soltas de chá verde em lata reutilizável para infusão.', 32.90, 25],
      ['Pasta de amendoim crocante 300 g', 'Amendoim torrado e moído com pedaços crocantes, sem açúcar adicionado.', 23.90, 28, 27.90],
      ['Caneca de cerâmica Sálvia 350 ml', 'Caneca torneada com esmalte acetinado, própria para micro-ondas.', 49.90, 15],
      ['Luminária de mesa Halo', 'Cúpula arredondada em acabamento marfim e interruptor no cabo.', 199.90, 12, 249.90],
      ['Cestos organizadores Trama, 2 peças', 'Cestos retangulares de fibra natural em dois tamanhos, com alças integradas.', 129.90, 14],
      ['Capas de almofada Botânica, par', 'Capas verde-sálvia de 45 × 45 cm, tecido misto de linho e zíper oculto.', 94.90, 19],
      ['Vaso cerâmico Névoa 17 cm', 'Vaso bege fosco de boca estreita, ideal para ramos secos.', 67.90, 11],
      ['Prensa francesa Inox 600 ml', 'Cafeteira manual com filtro metálico reutilizável e corpo de aço inox.', 149.90, 16, 174.90],
    ],
  },
];

async function main() {
  if (process.env.QATU_DEMO_SEED !== 'true' || process.env.NODE_ENV === 'production') {
    throw new Error('Use QATU_DEMO_SEED=true em um banco de desenvolvimento ou demonstração.');
  }

  const prisma = new PrismaClient();
  try {
    const total = await prisma.$transaction(async (db) => {
      let created = 0;
      for (const { folder, seller, category, listings } of collections) {
        const email = `catalogo-${folder}@qatu.example`;
        const owner = await db.user.findFirst({ where: { email } }) ?? await db.user.create({
          data: { email, username: seller, role: Role.seller, password: await argon2.hash(randomBytes(32).toString('hex')) },
        });

        for (const [index, [name, description, price, amount, originalPrice]] of listings.entries()) {
          const image = `/market/${folder}-${String(index + 1).padStart(2, '0')}.webp`;
          const exists = await db.product.findFirst({ where: { user_id_user: owner.id_user, image_url: image } });
          if (exists) continue;

          const data: Prisma.ProductUncheckedCreateInput = {
            name, description, amount,
            category: folder === 'home' && index >= 6 ? Category.OTHER : category,
            price: Math.round(price * 100),
            original_price: originalPrice === undefined ? null : Math.round(originalPrice * 100),
            image_url: image,
            user_id_user: owner.id_user,
          };
          await db.product.create({ data });
          created++;
        }
      }
      return created;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 30_000 });
    console.log(`${total} produtos de demonstração adicionados.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : 'Falha ao carregar o catálogo de demonstração.');
  process.exitCode = 1;
});
