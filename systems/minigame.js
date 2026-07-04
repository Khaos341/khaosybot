const config = require("../config");
const { getTargetChannel, randomChoice } = require("./games/gameUtils");
const { runEmojiGame } = require("./games/emojiGame");
const { runTypingRace } = require("./games/typingRace");
const { runRPS } = require("./games/rps");

const SECONDARY_RUNNERS = {
  typingRace: runTypingRace,
  rps: runRPS,
};

/**
 * ANA MINIGAME: Emoji tahmin oyunu.
 * Her sunucuda (guild) config.minigame.emoji.intervalMs'de bir çalışır.
 */
function startEmojiLoop(client) {
  const settings = config.minigame.emoji;

  setInterval(() => {
    client.guilds.cache.forEach((guild) => {
      const channel = getTargetChannel(guild, settings.channelId);
      if (!channel) return;

      runEmojiGame(channel).catch((err) =>
        console.error(`[MINIGAME-EMOJI] ${guild.name} sunucusunda hata:`, err)
      );
    });
  }, settings.intervalMs);

  console.log(
    `[MINIGAME] Emoji tahmin oyunu başlatıldı (her ${settings.intervalMs / 60000} dakikada bir).`
  );
}

/**
 * İKİNCİL MINIGAME'LER: Hızlı Yazma Yarışı + Taş-Kağıt-Makas.
 * Sabit bir kanalda (config.minigame.secondary.channelId), çok daha
 * sık aralıkla çalışır ve her seferinde rastgele biri seçilir.
 */
async function runSecondaryMinigame(client) {
  const settings = config.minigame.secondary;
  const channelId = settings.channelId;

  if (!channelId) return;

  let channel = client.channels.cache.get(channelId);

  if (!channel) {
    try {
      channel = await client.channels.fetch(channelId);
    } catch (err) {
      console.error(`[MINIGAME] Kanal bulunamadı (ID: ${channelId}):`, err.message);
      return;
    }
  }

  if (!channel || !channel.isTextBased()) {
    console.error(`[MINIGAME] Kanal metin tabanlı değil veya erişilemiyor (ID: ${channelId})`);
    return;
  }

  const availableGames = settings.games.filter((key) => SECONDARY_RUNNERS[key]);
  if (availableGames.length === 0) return;

  const gameKey = randomChoice(availableGames);
  const runner = SECONDARY_RUNNERS[gameKey];

  await runner(channel);
}

function startSecondaryLoop(client) {
  const settings = config.minigame.secondary;

  if (!settings.channelId) {
    console.log("[MINIGAME] İkincil oyunlar için kanal ID'si ayarlanmadı, bu döngü başlatılmadı.");
    return;
  }

  setInterval(() => {
    runSecondaryMinigame(client).catch((err) =>
      console.error("[MINIGAME] İkincil oyun çalıştırılırken hata:", err)
    );
  }, settings.intervalMs);

  console.log(
    `[MINIGAME] İkincil oyunlar (${settings.games.join(
      ", "
    )}) başlatıldı (her ${settings.intervalMs / 60000} dakikada bir, kanal: ${settings.channelId}).`
  );
}

function startMinigameLoop(client) {
  startEmojiLoop(client);
  startSecondaryLoop(client);
}

module.exports = { startMinigameLoop, runSecondaryMinigame };
