const config = require("../config");
const db = require("../utils/db");
const {
  errorEmbed,
  warnEmbed,
  successEmbed,
  neutralEmbed,
} = require("../utils/embeds");

const VALID_CHOICES = ["yazı", "tura"];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * !p <miktar> <yazı/tura>
 */
async function handleGamble(message, args) {
  const rawAmount = args[0];
  const rawChoice = (args[1] || "").toLocaleLowerCase("tr-TR");

  const amount = parseInt(rawAmount, 10);

  if (!rawAmount || Number.isNaN(amount) || amount <= 0) {
    return message.channel.send({
      embeds: [
        errorEmbed(
          "❌ Kullanım Hatası",
          "Doğru kullanım: `!p <miktar> <yazı/tura>`\nÖrnek: `!p 50 yazı`"
        ),
      ],
    });
  }

  if (!VALID_CHOICES.includes(rawChoice)) {
    return message.channel.send({
      embeds: [
        errorEmbed(
          "❌ Geçersiz Seçim",
          "Sadece `yazı` veya `tura` seçebilirsin.\nÖrnek: `!p 50 tura`"
        ),
      ],
    });
  }

  if (amount > config.gamble.maxBet) {
    return message.channel.send({
      embeds: [
        errorEmbed(
          "❌ Bahis Çok Yüksek",
          `Maksimum bahis miktarı **${config.gamble.maxBet} ${config.currencyEmoji} ${config.currencyName}**'dir.`
        ),
      ],
    });
  }

  const userData = db.getUser(message.author.id);

  if (userData.points < amount) {
    return message.channel.send({
      embeds: [
        errorEmbed(
          "💸 Yetersiz Khaosy Coin",
          `Bu bahsi yapabilmek için **${amount} ${config.currencyEmoji}** gerekiyor.\nMevcut bakiyen: **${userData.points} ${config.currencyEmoji}**`
        ),
      ],
    });
  }

  const suspenseMsg = await message.channel.send({
    embeds: [
      neutralEmbed(
        "🎲 Kader Çarkı Dönüyor...",
        `${message.author} **${amount} ${config.currencyEmoji}** bahis yaptı!\nPara havada dönüyor... ⏳`
      ),
    ],
  });

  await sleep(config.gamble.suspenseMs);

  const win = Math.random() < config.gamble.winChance;
  const result = win
    ? rawChoice
    : rawChoice === "yazı"
    ? "tura"
    : "yazı";

  const resultEmoji = result === "yazı" ? "🪙" : "👑";

  let newBalance;
  if (win) {
    newBalance = db.addPoints(message.author.id, amount);
  } else {
    newBalance = db.addPoints(message.author.id, -amount);
  }

  const resultEmbed = win
    ? successEmbed(
        "🎉 Kazandın!",
        `Sonuç: ${resultEmoji} **${result.toUpperCase()}**\n\n${message.author} **+${amount} ${config.currencyEmoji}** kazandı!\nGüncel bakiye: **${newBalance} ${config.currencyEmoji}**`
      )
    : warnEmbed(
        "😢 Kaybettin!",
        `Sonuç: ${resultEmoji} **${result.toUpperCase()}**\n\n${message.author} **-${amount} ${config.currencyEmoji}** kaybetti.\nGüncel bakiye: **${newBalance} ${config.currencyEmoji}**`
      ).setColor(0xed4245);

  return suspenseMsg.edit({ embeds: [resultEmbed] });
}

module.exports = { handleGamble };
