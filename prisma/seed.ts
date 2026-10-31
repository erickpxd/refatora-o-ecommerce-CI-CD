import { Category, PrismaClient, Role } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const ensureUser = async (
    email: string,
    username: string,
    role: Role,
    password: string,
    forcePasswordUpdate = false
  ) => {
    const passwordHash = await argon2.hash(password);
    const existing = await prisma.user.findFirst({ where: { email } });
    if (existing) {
      if (forcePasswordUpdate) {
        return prisma.user.update({
          where: { id_user: existing.id_user },
          data: { password: passwordHash, role },
        });
      }
      return existing;
    }
    return prisma.user.create({
      data: {
        username,
        email,
        password: passwordHash,
        role,
      },
    });
  };

  const admin = await ensureUser('admin@qatu.com', 'Admin', Role.admin, 'password123');
  const seller = await ensureUser('seller@qatu.com', 'Loja Oficial', Role.seller, 'password123');
  const buyer = await ensureUser('buyer@qatu.com', 'Primeiro Cliente', Role.user, 'password123');
  await ensureUser('testeprod@gmail.com', 'Tester Seller', Role.seller, 'teste123', true);

  const sampleProducts = [
    {
      name: 'iPhone 16 Pro Max',
      description: 'Último lançamento da Apple com câmera tripla e chip A18.',
      category: Category.ELECTRONICS,
      avaliation: 4.9,
      amount: 12,
      price: 7599.9,
      imageUrl: 'https://images.unsplash.com/photo-1505751179163-1f9635ce213a?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Headset Gamer Pro',
      description: 'Headset com cancelamento de ruído e áudio 7.1.',
      category: Category.ELECTRONICS,
      avaliation: 4.6,
      amount: 30,
      price: 599.9,
      imageUrl: 'https://images.unsplash.com/photo-1511376777868-611b54f68947?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Jaqueta Urban Explorer',
      description: 'Jaqueta impermeável ideal para viagens e aventuras urbanas.',
      category: Category.CLOTHING,
      avaliation: 4.3,
      amount: 18,
      price: 389.9,
      imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Kit Fitness Energia',
      description: 'Suplementos e snacks saudáveis para sua rotina de treinos.',
      category: Category.FOOD,
      avaliation: 4.8,
      amount: 40,
      price: 249.9,
      imageUrl: 'https://images.unsplash.com/photo-1506086679524-493c64fdfaa6?auto=format&fit=crop&w=800&q=80',
    },
    {
      name: 'Kit Organizador de Mesa',
      description: 'Organize seu home office com acessórios minimalistas e duráveis.',
      category: Category.OTHER,
      avaliation: 4.5,
      amount: 25,
      price: 199.9,
      imageUrl: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=800&q=80',
    },
  ];

  for (const product of sampleProducts) {
    const exists = await prisma.product.findFirst({
      where: { name: product.name },
    });

    if (!exists) {
      await prisma.product.create({
        data: {
          name: product.name,
          description: product.description,
          category: product.category,
          avaliation: product.avaliation,
          amount: product.amount,
          price: Math.round(product.price * 100),
          image_url: product.imageUrl,
          user_id_user: seller.id_user,
        },
      });
    } else if (!exists.image_url) {
      await prisma.product.update({
        where: { id: exists.id },
        data: { image_url: product.imageUrl },
      });
    }
  }

  const firstProduct = await prisma.product.findFirst({
    where: { user_id_user: seller.id_user },
  });

  if (firstProduct) {
    const commentExists = await prisma.comment.findFirst({
      where: {
        products_id: firstProduct.id,
        user_id_user: buyer.id_user,
      },
    });

    if (!commentExists) {
      await prisma.comment.create({
        data: {
          comment: 'Produto chegou muito rápido e super bem embalado! Recomendo.',
          products_id: firstProduct.id,
          user_id_user: buyer.id_user,
        },
      });
    }
  }

  console.log('✅ Seed executado com sucesso.');
}

main()
  .catch((error) => {
    console.error('Erro ao executar seed', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
