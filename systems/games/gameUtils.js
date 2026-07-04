const { PermissionsBitField } = require("discord.js");
const config = require("../../config");

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function randomChoice(array) {
  return array[randInt(0, array.length - 1)];
}

/**
 * Etkinliklerin gönderileceği kanalı bulur.
 * Öncelik: verilen preferredChannelId -> .env MINIGAME_CHANNEL_ID -> ilk uygun kanal
 */
function getTargetChannel(guild, preferredChannelId) {
  const configuredId = preferredChannelId || process.env.MINIGAME_CHANNEL_ID;

  if (configuredId) {
    const channel = guild.channels.cache.get(configuredId);
    if (channel && channel.isTextBased()) return channel;
  }

  const me = guild.members.me;
  if (!me) return null;

  return (
    guild.channels.cache.find(
      (c) =>
        c.isTextBased() &&
        !c.isThread() &&
        c.permissionsFor(me)?.has([
          PermissionsBitField.Flags.SendMessages,
          PermissionsBitField.Flags.ViewChannel,
          PermissionsBitField.Flags.AddReactions,
        ])
    ) || null
  );
}

/**
 * Bir bot mesajını belirli bir süre sonra sessizce siler.
 */
function deleteAfter(message, ms) {
  setTimeout(async () => {
    try {
      await message.delete();
    } catch (err) {
      // mesaj zaten silinmiş olabilir, sessizce geç
    }
  }, ms);
}

module.exports = {
  randInt,
  shuffle,
  randomChoice,
  getTargetChannel,
  deleteAfter,
};
