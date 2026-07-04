const config = require("../config");
const db = require("../utils/db");
const {
  infoEmbed,
  successEmbed,
  errorEmbed,
  warnEmbed,
} = require("../utils/embeds");

const PREV_EMOJI = "◀️";
const NEXT_EMOJI = "▶️";
const PAGE_TIMEOUT_MS = 2 * 60 * 1000; // 2 dakika

function findItemById(itemId) {
  for (const category of config.market.categories) {
    const item = category.items.find(
      (i) => i.id.toLowerCase() === itemId.toLowerCase()
    );
    if (item) return { item, category };
  }
  return null;
}

function isRoleConfigured(item) {
  return (
    item.roleId &&
    item.roleId !== "SET_BY_USER" &&
    item.roleId.trim().length > 0
  );
}

/**
 * Tüm ürünleri kategori bilgisiyle birlikte tek bir listeye çevirir,
 * sonra config.market.itemsPerPage'e göre sayfalara böler.
 */
function buildPages() {
  const flatItems = [];

  for (const category of config.market.categories) {
    for (const item of category.items) {
      flatItems.push({ ...item, categoryName: category.name });
    }
  }

  const perPage = config.market.itemsPerPage || 8;
  const pages = [];

  for (let i = 0; i < flatItems.length; i += perPage) {
    pages.push(flatItems.slice(i, i + perPage));
  }

  return pages.length > 0 ? pages : [[]];
}

function buildPageEmbed(pageItems, pageIndex, totalPages) {
  const embed = infoEmbed(
    "🛒 Khaosy Market",
    "Bir ürünü satın almak için `!satınal <id>` komutunu kullan.\nÖrnek: `!satınal vip`"
  );

  let currentCategory = null;
  let block = [];

  for (const item of pageItems) {
    if (item.categoryName !== currentCategory) {
      if (block.length > 0) {
        embed.addFields({ name: currentCategory, value: block.join("\n\n") });
      }
      currentCategory = item.categoryName;
      block = [];
    }
    const status = isRoleConfigured(item) ? "" : " *(yakında)*";
    block.push(
      `**${item.name}**${status}\n> ID: \`${item.id}\` — Fiyat: **${item.price} ${config.currencyEmoji}**`
    );
  }

  if (block.length > 0) {
    embed.addFields({ name: currentCategory, value: block.join("\n\n") });
  }

  embed.setFooter({
    text: `Khaosy Bot 🌀  •  Sayfa ${pageIndex + 1}/${totalPages}`,
  });

  return embed;
}

/**
 * !market -> sayfalı ürün listesi (◀️ ▶️ ile gezinilir)
 */
async function handleMarket(message) {
  const pages = buildPages();
  let currentPage = 0;

  const marketMsg = await message.channel.send({
    embeds: [buildPageEmbed(pages[currentPage], currentPage, pages.length)],
  });

  if (pages.length <= 1) return; // sayfalamaya gerek yok

  try {
    await marketMsg.react(PREV_EMOJI);
    await marketMsg.react(NEXT_EMOJI);
  } catch (err) {
    console.error("[MARKET] Sayfalama emojileri eklenemedi:", err);
    return;
  }

  const filter = (reaction, user) =>
    [PREV_EMOJI, NEXT_EMOJI].includes(reaction.emoji.name) &&
    user.id === message.author.id;

  const collector = marketMsg.createReactionCollector({
    filter,
    time: PAGE_TIMEOUT_MS,
  });

  collector.on("collect", async (reaction, user) => {
    if (reaction.emoji.name === NEXT_EMOJI) {
      currentPage = (currentPage + 1) % pages.length;
    } else if (reaction.emoji.name === PREV_EMOJI) {
      currentPage = (currentPage - 1 + pages.length) % pages.length;
    }

    try {
      await marketMsg.edit({
        embeds: [buildPageEmbed(pages[currentPage], currentPage, pages.length)],
      });
      await reaction.users.remove(user.id);
    } catch (err) {
      // izin yoksa veya mesaj silinmişse sessizce geç
    }
  });

  collector.on("end", async () => {
    try {
      await marketMsg.reactions.removeAll();
    } catch (err) {
      // yetki yoksa sessizce geç
    }
  });
}

/**
 * !satınal <item_id>
 */
async function handleBuy(message, args) {
  const itemId = args[0];

  if (!itemId) {
    return message.channel.send({
      embeds: [
        errorEmbed(
          "❌ Kullanım Hatası",
          "Doğru kullanım: `!satınal <ürün_id>`\nÜrünleri görmek için `!market` yazabilirsin."
        ),
      ],
    });
  }

  const found = findItemById(itemId);

  if (!found) {
    return message.channel.send({
      embeds: [
        errorEmbed(
          "❌ Ürün Bulunamadı",
          `\`${itemId}\` isimli bir ürün yok. Ürünleri görmek için \`!market\` yazabilirsin.`
        ),
      ],
    });
  }

  const { item } = found;

  if (!isRoleConfigured(item)) {
    return message.channel.send({
      embeds: [
        warnEmbed(
          "⚠️ Ürün Henüz Hazır Değil",
          `**${item.name}** şu anda yapılandırılmamış. Lütfen bir yetkiliyle iletişime geç.`
        ),
      ],
    });
  }

  const userData = db.getUser(message.author.id);

  if (userData.points < item.price) {
    return message.channel.send({
      embeds: [
        errorEmbed(
          "💸 Yetersiz Khaosy Coin",
          `**${item.name}** almak için **${item.price} ${config.currencyEmoji}** gerekiyor.\nMevcut bakiyen: **${userData.points} ${config.currencyEmoji}**`
        ),
      ],
    });
  }

  const member = message.member;

  if (member.roles.cache.has(item.roleId)) {
    return message.channel.send({
      embeds: [
        warnEmbed(
          "⚠️ Zaten Sahipsin",
          `**${item.name}** rolüne zaten sahipsin, tekrar satın alamazsın.`
        ),
      ],
    });
  }

  const role = message.guild.roles.cache.get(item.roleId);

  if (!role) {
    return message.channel.send({
      embeds: [
        errorEmbed(
          "⚠️ Rol Bulunamadı",
          `**${item.name}** için tanımlı rol bu sunucuda bulunamadı. Lütfen bir yetkiliyle iletişime geç.`
        ),
      ],
    });
  }

  try {
    await member.roles.add(role);
  } catch (err) {
    console.error("[MARKET] Rol verilirken hata:", err);
    return message.channel.send({
      embeds: [
        errorEmbed(
          "⚠️ Rol Verilemedi",
          "Rolü verirken bir sorun oluştu. Botun rol hiyerarşisini ve izinlerini kontrol edin."
        ),
      ],
    });
  }

  db.addPoints(message.author.id, -item.price);

  return message.channel.send({
    embeds: [
      successEmbed(
        "✅ Satın Alma Başarılı!",
        `${message.author} **${item.name}** satın aldı ve **${role}** rolünü kazandı!\n-${item.price} ${config.currencyEmoji} ${config.currencyName}`
      ),
    ],
  });
}

module.exports = { handleMarket, handleBuy };
