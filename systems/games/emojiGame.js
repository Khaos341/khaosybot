const config = require("../../config");
const db = require("../../utils/db");
const { neutralEmbed, goldEmbed } = require("../../utils/embeds");
const { randInt, shuffle, deleteAfter } = require("./gameUtils");

function pickThreeEmojis() {
  return shuffle(config.minigame.emoji.pool).slice(0, 3);
}

async function runEmojiGame(channel) {
  const settings = config.minigame.emoji;
  const emojis = pickThreeEmojis();
  const correctIndex = randInt(0, emojis.length - 1);
  const correctEmoji = emojis[correctIndex];

  const gameEmbed = neutralEmbed(
    "🎮 Khaosy Minigame - Emoji Tahmin!",
    `Doğru emojiye ilk tepki veren ödül kazanır!\n\n${emojis.join("   ")}\n\nSüre: **${
      settings.durationMs / 1000
    } saniye**\n⚠️ Sadece ilk tepkin sayılır, birden fazla tepki vermenin bir faydası yok.`
  ).setColor(0x2f3136);

  let gameMsg;
  try {
    gameMsg = await channel.send({ embeds: [gameEmbed] });
  } catch (err) {
    console.error("[MINIGAME-EMOJI] Mesaj gönderilemedi:", err);
    return;
  }

  for (const emoji of emojis) {
    try {
      await gameMsg.react(emoji);
    } catch (err) {
      console.error("[MINIGAME-EMOJI] Emoji eklenemedi:", err);
    }
  }

  const answered = new Map(); // userId -> emoji

  const filter = (reaction, user) => !user.bot && emojis.includes(reaction.emoji.name);

  const collector = gameMsg.createReactionCollector({
    filter,
    time: settings.durationMs,
  });

  collector.on("collect", async (reaction, user) => {
    if (answered.has(user.id)) {
      try {
        await reaction.users.remove(user.id);
      } catch (err) {
        // yetki yoksa sessizce geç
      }
      return;
    }
    answered.set(user.id, reaction.emoji.name);
  });

  collector.on("end", async () => {
    const winnerLines = [];
    const loserLines = [];

    for (const [userId, emojiName] of answered.entries()) {
      if (emojiName === correctEmoji) {
        const reward = randInt(config.minigame.rewardMin, config.minigame.rewardMax);
        db.addPoints(userId, reward);
        winnerLines.push(`<@${userId}> **+${reward} ${config.currencyEmoji}**`);
      } else {
        const penalty = randInt(config.minigame.penaltyMin, config.minigame.penaltyMax);
        db.addPoints(userId, -penalty);
        loserLines.push(`<@${userId}> **-${penalty} ${config.currencyEmoji}**`);
      }
    }

    const resultEmbed = goldEmbed(
      "🎮 Minigame Sonuçları",
      `Doğru emoji: ${correctEmoji}`
    ).addFields(
      {
        name: "✅ Kazananlar",
        value: winnerLines.length ? winnerLines.join("\n") : "Kimse doğru bilemedi.",
        inline: true,
      },
      {
        name: "❌ Kaybedenler",
        value: loserLines.length ? loserLines.join("\n") : "Kimse yanlış bilmedi.",
        inline: true,
      }
    );

    try {
      await gameMsg.edit({ embeds: [resultEmbed] });
    } catch (err) {
      console.error("[MINIGAME-EMOJI] Sonuç mesajı düzenlenemedi:", err);
    }

    deleteAfter(gameMsg, 8000);
  });
}

module.exports = { runEmojiGame };
