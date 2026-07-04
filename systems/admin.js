const { PermissionsBitField } = require("discord.js");
const config = require("../config");
const db = require("../utils/db");
const { successEmbed, errorEmbed, warnEmbed } = require("../utils/embeds");

function isAdmin(member) {
  return member?.permissions?.has(PermissionsBitField.Flags.Administrator) ?? false;
}

async function requireAdmin(message) {
  if (!isAdmin(message.member)) {
    await message.channel.send({
      embeds: [
        errorEmbed(
          "🚫 Yetkisiz İşlem",
          "Bu komutu sadece **yöneticiler** kullanabilir."
        ),
      ],
    });
    return false;
  }
  return true;
}

function parseAmount(raw) {
  const amount = parseInt(raw, 10);
  if (Number.isNaN(amount) || amount <= 0) return null;
  return amount;
}

/**
 * !puanver @kullanıcı <miktar>
 */
async function handleGivePoints(message, args) {
  if (!(await requireAdmin(message))) return;

  const target = message.mentions.users.first();
  const amount = parseAmount(args[1]);

  if (!target || amount === null) {
    return message.channel.send({
      embeds: [
        errorEmbed(
          "❌ Kullanım Hatası",
          "Doğru kullanım: `!puanver @kullanıcı <miktar>`\nÖrnek: `!puanver @Ahmet 50`"
        ),
      ],
    });
  }

  const newBalance = db.addPoints(target.id, amount);

  return message.channel.send({
    embeds: [
      successEmbed(
        "✅ Coin Eklendi",
        `${target} kullanıcısına **+${amount} ${config.currencyEmoji}** eklendi.\nYeni bakiye: **${newBalance} ${config.currencyEmoji}**`
      ),
    ],
  });
}

/**
 * !puansil @kullanıcı <miktar>
 */
async function handleRemovePoints(message, args) {
  if (!(await requireAdmin(message))) return;

  const target = message.mentions.users.first();
  const amount = parseAmount(args[1]);

  if (!target || amount === null) {
    return message.channel.send({
      embeds: [
        errorEmbed(
          "❌ Kullanım Hatası",
          "Doğru kullanım: `!puansil @kullanıcı <miktar>`\nÖrnek: `!puansil @Ahmet 50`"
        ),
      ],
    });
  }

  const newBalance = db.addPoints(target.id, -amount);

  return message.channel.send({
    embeds: [
      successEmbed(
        "✅ Coin Silindi",
        `${target} kullanıcısından **-${amount} ${config.currencyEmoji}** silindi.\nYeni bakiye: **${newBalance} ${config.currencyEmoji}**`
      ),
    ],
  });
}

/**
 * !reset @kullanıcı -> tek kullanıcının bakiyesini sıfırlar
 */
async function handleResetUser(message) {
  if (!(await requireAdmin(message))) return;

  const target = message.mentions.users.first();

  if (!target) {
    return message.channel.send({
      embeds: [
        errorEmbed(
          "❌ Kullanım Hatası",
          "Doğru kullanım: `!reset @kullanıcı`"
        ),
      ],
    });
  }

  db.updateUser(target.id, { points: 0 });

  return message.channel.send({
    embeds: [
      warnEmbed(
        "♻️ Bakiye Sıfırlandı",
        `${target} kullanıcısının **${config.currencyName}** bakiyesi **0** olarak sıfırlandı.`
      ),
    ],
  });
}

/**
 * !resetall -> TÜM kullanıcıların verilerini sıfırlar
 */
async function handleResetAll(message) {
  if (!(await requireAdmin(message))) return;

  db.writeDB({ users: {} });

  return message.channel.send({
    embeds: [
      warnEmbed(
        "♻️ Veritabanı Sıfırlandı",
        "Tüm kullanıcıların Khaosy Coin verileri sıfırlandı."
      ),
    ],
  });
}

module.exports = {
  isAdmin,
  handleGivePoints,
  handleRemovePoints,
  handleResetUser,
  handleResetAll,
};
