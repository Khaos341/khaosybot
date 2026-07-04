const config = require("../config");
const db = require("../utils/db");
const {
  successEmbed,
  errorEmbed,
  infoEmbed,
  goldEmbed,
  formatDuration,
} = require("../utils/embeds");

/**
 * +p @kullanıcı  -> 1 Khaosy Coin verir (24 saat cooldown)
 */
async function handleGive(message) {
  const target = message.mentions.users.first();

  if (!target) {
    return message.channel.send({
      embeds: [
        errorEmbed(
          "❌ Kullanım Hatası",
          "Doğru kullanım: `+p @kullanıcı`\nBir kullanıcıyı etiketlemelisin."
        ),
      ],
    });
  }

  if (target.id === message.author.id) {
    return message.channel.send({
      embeds: [errorEmbed("❌ Olmaz!", "Kendine Khaosy Coin veremezsin.")],
    });
  }

  if (target.bot) {
    return message.channel.send({
      embeds: [errorEmbed("❌ Olmaz!", "Botlara Khaosy Coin veremezsin.")],
    });
  }

  const author = db.getUser(message.author.id);
  const now = Date.now();
  const cooldown = config.cooldowns.give;
  const remaining = cooldown - (now - (author.lastGive || 0));

  if (remaining > 0) {
    return message.channel.send({
      embeds: [
        errorEmbed(
          "⏳ Bekleme Süresi",
          `Tekrar coin verebilmek için **${formatDuration(remaining)}** beklemelisin.`
        ),
      ],
    });
  }

  db.addPoints(target.id, config.give.amount);
  db.updateUser(message.author.id, { lastGive: now });

  return message.channel.send({
    embeds: [
      successEmbed(
        "✅ Khaosy Coin Verildi!",
        `${message.author} → ${target} kullanıcısına **${config.give.amount} ${config.currencyEmoji} ${config.currencyName}** hediye etti!`
      ),
    ],
  });
}

/**
 * !coin / !coin @kullanıcı -> bakiye gösterir
 */
async function handleBalance(message) {
  const target = message.mentions.users.first() || message.author;
  const userData = db.getUser(target.id);

  return message.channel.send({
    embeds: [
      infoEmbed(
        `${config.currencyEmoji} ${target.username} - Bakiye`,
        `**${userData.points} ${config.currencyName}**'e sahip.`
      ).setThumbnail(target.displayAvatarURL({ dynamic: true })),
    ],
  });
}

/**
 * !top -> en zengin 10 kullanıcı
 */
async function handleTop(message, client) {
  const users = db.getAllUsers();
  const sorted = Object.entries(users)
    .filter(([, data]) => data.points > 0)
    .sort((a, b) => b[1].points - a[1].points)
    .slice(0, 10);

  if (sorted.length === 0) {
    return message.channel.send({
      embeds: [infoEmbed("🏆 Khaosy Coin Sıralaması", "Henüz kimsenin coini yok.")],
    });
  }

  const medals = ["🥇", "🥈", "🥉"];
  const lines = [];

  for (let i = 0; i < sorted.length; i++) {
    const [userId, data] = sorted[i];
    let username = `Kullanıcı (${userId})`;
    try {
      const user = await client.users.fetch(userId);
      username = user.username;
    } catch (err) {
      // kullanıcı artık ulaşılamıyor olabilir, ID ile devam et
    }
    const prefix = medals[i] || `**${i + 1}.**`;
    lines.push(`${prefix} ${username} — **${data.points} ${config.currencyEmoji}**`);
  }

  return message.channel.send({
    embeds: [
      goldEmbed("🏆 Khaosy Coin Sıralaması - İlk 10", lines.join("\n")),
    ],
  });
}

/**
 * !günlük -> 10 Khaosy Coin (24 saat cooldown)
 */
async function handleDaily(message) {
  const userData = db.getUser(message.author.id);
  const now = Date.now();
  const cooldown = config.cooldowns.daily;
  const remaining = cooldown - (now - (userData.lastDaily || 0));

  if (remaining > 0) {
    return message.channel.send({
      embeds: [
        errorEmbed(
          "⏳ Günlük Ödül Beklemede",
          `Günlük ödülünü tekrar alabilmek için **${formatDuration(remaining)}** beklemelisin.`
        ),
      ],
    });
  }

  db.addPoints(message.author.id, config.daily.amount);
  db.updateUser(message.author.id, { lastDaily: now });

  return message.channel.send({
    embeds: [
      successEmbed(
        "🎁 Günlük Ödül Alındı!",
        `${message.author} **${config.daily.amount} ${config.currencyEmoji} ${config.currencyName}** kazandı!\nYarın tekrar gelmeyi unutma.`
      ),
    ],
  });
}

module.exports = { handleGive, handleBalance, handleTop, handleDaily };
