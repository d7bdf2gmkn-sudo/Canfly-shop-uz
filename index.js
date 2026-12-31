require('dotenv').config();
const { Telegraf, Markup } = require('telegraf');

const token = process.env.BOT_TOKEN;
if (!token) {
  console.error('BOT_TOKEN is missing. Copy .env.example to .env and add your bot token.');
  process.exit(1);
}

const bot = new Telegraf(token);
const shopName = process.env.SHOP_NAME || 'CanFly Shop';

const products = [
  { id: 1, name: 'Basic футболка', price: 59000, description: 'Qulay va kundalik futbolka.' },
  { id: 2, name: 'Oversize футболка', price: 79000, description: 'Erkin bichimdagi futbolka.' },
  { id: 3, name: 'Hudi', price: 149000, description: 'Yumshoq va issiq hudi.' }
];

const money = n => `${n.toLocaleString('ru-RU')} so'm`;

bot.start(ctx => {
  ctx.reply(
    `Assalomu alaykum, ${ctx.from.first_name}! 👋\n\n${shopName} botiga xush kelibsiz.\nMahsulotlarni ko'rish yoki buyurtma berish uchun menyudan foydalaning.`,
    Markup.keyboard([
      ['🛍 Mahsulotlar', '🛒 Buyurtma berish'],
      ['ℹ️ Biz haqimizda', '☎️ Aloqa']
    ]).resize()
  );
});

bot.hears('🛍 Mahsulotlar', ctx => {
  const buttons = products.map(p => [Markup.button.callback(`${p.name} — ${money(p.price)}`, `product_${p.id}`)]);
  ctx.reply('Mahsulotlardan birini tanlang:', Markup.inlineKeyboard(buttons));
});

products.forEach(product => {
  bot.action(`product_${product.id}`, async ctx => {
    await ctx.answerCbQuery();
    await ctx.reply(
      `📦 ${product.name}\n💰 Narxi: ${money(product.price)}\n\n${product.description}`,
      Markup.inlineKeyboard([
        Markup.button.callback('🛒 Buyurtma berish', `order_${product.id}`)
      ])
    );
  });

  bot.action(`order_${product.id}`, async ctx => {
    await ctx.answerCbQuery();
    ctx.session = ctx.session || {};
    ctx.reply(
      `Buyurtma uchun quyidagi ma'lumotlarni bitta xabarda yuboring:\n\n` +
      `Ism: ...\nTelefon: ...\nManzil: ...\nMahsulot: ${product.name}\n\n` +
      `Admin buyurtmangizni tasdiqlash uchun siz bilan bog'lanadi.`
    );
  });
});

bot.hears('🛒 Buyurtma berish', ctx =>
  ctx.reply('Avval 🛍 Mahsulotlar bo‘limidan mahsulot tanlang.')
);

bot.hears('ℹ️ Biz haqimizda', ctx =>
  ctx.reply(`${shopName} — onlayn do'kon. Buyurtmalar bo'yicha bizga yozing.`)
);

bot.hears('☎️ Aloqa', ctx =>
  ctx.reply('Savollar uchun do‘kon administratoriga murojaat qiling.')
);

bot.on('text', async ctx => {
  const adminId = process.env.ADMIN_ID;
  if (adminId) {
    try {
      await bot.telegram.sendMessage(
        adminId,
        `🆕 Yangi xabar / buyurtma\nMijoz: ${ctx.from.first_name} (@${ctx.from.username || 'username yo‘q'})\nID: ${ctx.from.id}\n\n${ctx.message.text}`
      );
    } catch (err) {
      console.error('Admin notification failed:', err.message);
    }
  }
  await ctx.reply('Xabaringiz qabul qilindi. Tez orada siz bilan bog‘lanamiz. ✅');
});

bot.launch();
console.log(`${shopName} bot ishga tushdi.`);

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
