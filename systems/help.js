const config = require("../config");
const { infoEmbed } = require("../utils/embeds");

/**
 * !yardım -> tüm komutları listeleyen embed
 */
async function handleHelp(message, isAdmin) {
  const embed = infoEmbed(
    "📖 Khaosy Bot - Komut Listesi",
    `Aşağıda kullanabileceğin tüm komutlar listelenmiştir.\nPara birimi: **${config.currencyEmoji} ${config.currencyName}**`
  );

  embed.addFields(
    {
      name: "💰 Ekonomi",
      value: [
        "`+p @kullanıcı` — Etiketlediğin kişiye 1 Khaosy Coin verir (24 saat cooldown)",
        "`!coin` — Kendi bakiyeni gösterir",
        "`!coin @kullanıcı` — Belirtilen kişinin bakiyesini gösterir",
        "`!top` — En zengin 10 kullanıcıyı listeler",
        "`!günlük` — Günlük 10 Khaosy Coin ödülü alırsın (24 saat cooldown)",
      ].join("\n"),
    },
    {
      name: "🎰 Kumar",
      value: [
        `\`!p <miktar> <yazı/tura>\` — Bahis oynarsın (maks. ${config.gamble.maxBet} ${config.currencyEmoji}, kazanma şansı %${Math.round(config.gamble.winChance * 100)})`,
      ].join("\n"),
    },
    {
      name: "🛒 Market",
      value: [
        "`!market` — Satın alınabilir ürünleri listeler (◀️ ▶️ ile sayfa değiştir)",
        "`!satınal <ürün_id>` — Belirtilen ürünü satın alır",
      ].join("\n"),
    },
    {
      name: "🎮 Minigame",
      value: "🎮 **Emoji Tahmin** — her 15 dakikada bir bu sunucuda otomatik başlar.\n⌨️ **Hızlı Yazma Yarışı** / ✊ **Taş-Kağıt-Makas** — her 1 dakikada bir, belirlenen özel kanalda rastgele biri otomatik başlar.",
    }
  );

  if (isAdmin) {
    embed.addFields({
      name: "🛡️ Moderatör Komutları (Sadece Yöneticiler)",
      value: [
        "`!puanver @kullanıcı <miktar>` — Kullanıcıya coin ekler",
        "`!puansil @kullanıcı <miktar>` — Kullanıcıdan coin siler",
        "`!reset @kullanıcı` — Kullanıcının bakiyesini sıfırlar",
        "`!resetall` — TÜM kullanıcıların verilerini sıfırlar",
      ].join("\n"),
    });
  }

  return message.channel.send({ embeds: [embed] });
}

module.exports = { handleHelp };
