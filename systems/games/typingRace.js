const config = require("../../config");
const db = require("../../utils/db");
const { neutralEmbed, goldEmbed } = require("../../utils/embeds");
const { randInt, randomChoice, deleteAfter } = require("./gameUtils");

function normalize(text) {
  return text.trim().toLocaleLowerCase("tr-TR");
}

async function runTypingRace(channel) {
  const settings = config.minigame.typingRace;
  const phrase = randomChoice(settings.phrases);

  const gameEmbed = neutralEmbed(
    "⌨️ Khaosy Minigame - Hızlı Yazma Yarışı!",
    `Aşağıdaki kelimeyi/cümleyi **ilk doğru yazan** ödül kazanır!\n\n\`\`\`${phrase}\`\`\`\n\nSüre: **${
      settings.durationMs / 1000
    } saniye**\n⚠️ Büyük/küçük harf önemli değil, sadece birebir aynı yazman yeterli.`
  ).setColor(0x2f3136);

  let gameMsg;
  try {
    gameMsg = await channel.send({ embeds: [gameEmbed] });
  } catch (err) {
    console.error("[MINIGAME-TYPING] Mesaj gönderilemedi:", err);
    return;
  }

  const target = normalize(phrase);
  let winnerId = null;

  const filter = (msg) => !msg.author.bot && normalize(msg.content) === target;

  const collector = channel.createMessageCollector({
    filter,
    time: settings.durationMs,
    max: 1,
  });

  collector.on("collect", (msg) => {
    winnerId = msg.author.id;
    // Kullanıcının cevap mesajını silmeye çalış (temiz kanal için), izin yoksa sessizce geç
    msg.delete().catch(() => {});
  });

  collector.on("end", async () => {
    let resultEmbed;

    if (winnerId) {
      const reward = randInt(config.minigame.rewardMin, config.minigame.rewardMax);
      db.addPoints(winnerId, reward);
      resultEmbed = goldEmbed(
        "⌨️ Yazma Yarışı Sonuçlandı!",
        `Doğru cevap: \`${phrase}\`\n\n🏆 Kazanan: <@${winnerId}>\nÖdül: **+${reward} ${config.currencyEmoji}**`
      );
    } else {
      resultEmbed = goldEmbed(
        "⌨️ Yazma Yarışı Sonuçlandı!",
        `Doğru cevap: \`${phrase}\`\n\nKimse süresi içinde doğru yazamadı. 😢`
      );
    }

    try {
      await gameMsg.edit({ embeds: [resultEmbed] });
    } catch (err) {
      console.error("[MINIGAME-TYPING] Sonuç mesajı düzenlenemedi:", err);
    }

    deleteAfter(gameMsg, 8000);
  });
}

module.exports = { runTypingRace };
