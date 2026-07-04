const config = require("../../config");
const db = require("../../utils/db");
const { neutralEmbed, goldEmbed } = require("../../utils/embeds");
const { randInt, randomChoice, deleteAfter } = require("./gameUtils");

// Hangi seçim hangisini yener: key kazanır, value kaybeder
const BEATS = {
  rock: "scissors",
  paper: "rock",
  scissors: "paper",
};

async function runRPS(channel) {
  const settings = config.minigame.rps;
  const choiceKeys = Object.keys(settings.choices); // ["rock", "paper", "scissors"]
  const emojiToKey = {};
  for (const key of choiceKeys) emojiToKey[settings.choices[key].emoji] = key;

  const botChoiceKey = randomChoice(choiceKeys);

  const optionsText = choiceKeys
    .map((key) => `${settings.choices[key].emoji} ${settings.choices[key].name}`)
    .join("   ");

  const gameEmbed = neutralEmbed(
    "✊ Khaosy Minigame - Taş Kağıt Makas!",
    `Khaosy Bot'a karşı oyna! Bir seçim yap, botu yenersen ödül kazanırsın.\n\n${optionsText}\n\nSüre: **${
      settings.durationMs / 1000
    } saniye**\n⚠️ Sadece ilk tepkin sayılır.`
  ).setColor(0x2f3136);

  let gameMsg;
  try {
    gameMsg = await channel.send({ embeds: [gameEmbed] });
  } catch (err) {
    console.error("[MINIGAME-RPS] Mesaj gönderilemedi:", err);
    return;
  }

  for (const key of choiceKeys) {
    try {
      await gameMsg.react(settings.choices[key].emoji);
    } catch (err) {
      console.error("[MINIGAME-RPS] Emoji eklenemedi:", err);
    }
  }

  const answered = new Map(); // userId -> choiceKey

  const filter = (reaction, user) => !user.bot && emojiToKey[reaction.emoji.name];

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
    answered.set(user.id, emojiToKey[reaction.emoji.name]);
  });

  collector.on("end", async () => {
    const winnerLines = [];
    const loserLines = [];
    const drawLines = [];

    for (const [userId, choiceKey] of answered.entries()) {
      if (choiceKey === botChoiceKey) {
        drawLines.push(`<@${userId}>`);
      } else if (BEATS[choiceKey] === botChoiceKey) {
        const reward = randInt(config.minigame.rewardMin, config.minigame.rewardMax);
        db.addPoints(userId, reward);
        winnerLines.push(`<@${userId}> **+${reward} ${config.currencyEmoji}**`);
      } else {
        const penalty = randInt(config.minigame.penaltyMin, config.minigame.penaltyMax);
        db.addPoints(userId, -penalty);
        loserLines.push(`<@${userId}> **-${penalty} ${config.currencyEmoji}**`);
      }
    }

    const botChoice = settings.choices[botChoiceKey];

    const resultEmbed = goldEmbed(
      "✊ Taş Kağıt Makas Sonuçları",
      `Khaosy Bot'un seçimi: ${botChoice.emoji} **${botChoice.name}**`
    ).addFields(
      {
        name: "✅ Kazananlar",
        value: winnerLines.length ? winnerLines.join("\n") : "Kimse botu yenemedi.",
        inline: true,
      },
      {
        name: "❌ Kaybedenler",
        value: loserLines.length ? loserLines.join("\n") : "Kimse kaybetmedi.",
        inline: true,
      },
      {
        name: "🤝 Berabere",
        value: drawLines.length ? drawLines.join("\n") : "Berabere kalan olmadı.",
        inline: true,
      }
    );

    try {
      await gameMsg.edit({ embeds: [resultEmbed] });
    } catch (err) {
      console.error("[MINIGAME-RPS] Sonuç mesajı düzenlenemedi:", err);
    }

    deleteAfter(gameMsg, 8000);
  });
}

module.exports = { runRPS };
