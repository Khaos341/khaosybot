require("dotenv").config();
const {
  Client,
  GatewayIntentBits,
  Partials,
} = require("discord.js");

const config = require("./config");
const db = require("./utils/db");
const { errorEmbed } = require("./utils/embeds");

const economy = require("./systems/economy");
const gamble = require("./systems/gamble");
const market = require("./systems/market");
const admin = require("./systems/admin");
const { handleHelp } = require("./systems/help");
const { startMinigameLoop } = require("./systems/minigame");

// Veritabanının varlığından emin ol (yoksa otomatik oluşturulur)
db.readDB();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildMembers,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction, Partials.User],
});

client.once("ready", () => {
  console.log(`[KHAOSY BOT] ${client.user.tag} olarak giriş yapıldı!`);
  client.user.setActivity("!market | Khaosy Coin", { type: 3 }); // 3 = WATCHING
  startMinigameLoop(client);
});

client.on("messageCreate", async (message) => {
  try {
    if (message.author.bot) return;
    if (!message.guild) return;
    if (!message.content) return;

    const content = message.content.trim();
    if (!content.startsWith("+") && !content.startsWith("!")) return;

    const args = content.split(/\s+/);
    const cmd = args[0].toLocaleLowerCase("tr-TR");

    switch (cmd) {
      case "+p":
        await economy.handleGive(message);
        break;

      case "!coin":
        await economy.handleBalance(message);
        break;

      case "!top":
        await economy.handleTop(message, client);
        break;

      case "!günlük":
      case "!gunluk": // aksan işaretsiz yazanlar için de çalışsın
        await economy.handleDaily(message);
        break;

      case "!p":
        await gamble.handleGamble(message, args.slice(1));
        break;

      case "!market":
        await market.handleMarket(message);
        break;

      case "!satınal":
      case "!satinal": // aksan işaretsiz yazanlar için de çalışsın
        await market.handleBuy(message, args.slice(1));
        break;

      case "!yardım":
      case "!yardim": // aksan işaretsiz yazanlar için de çalışsın
      case "!help":
        await handleHelp(message, admin.isAdmin(message.member));
        break;

      case "!puanver":
        await admin.handleGivePoints(message, args.slice(1));
        break;

      case "!puansil":
        await admin.handleRemovePoints(message, args.slice(1));
        break;

      case "!reset":
        await admin.handleResetUser(message);
        break;

      case "!resetall":
        await admin.handleResetAll(message);
        break;

      default:
        break;
    }
  } catch (err) {
    console.error("[KHAOSY BOT] Komut işlenirken hata oluştu:", err);
    try {
      await message.channel.send({
        embeds: [
          errorEmbed(
            "⚠️ Bir Hata Oluştu",
            "Komut çalıştırılırken beklenmedik bir sorun oluştu. Lütfen tekrar dene."
          ),
        ],
      });
    } catch (sendErr) {
      console.error("[KHAOSY BOT] Hata mesajı gönderilemedi:", sendErr);
    }
  }
});

client.on("error", (err) => {
  console.error("[KHAOSY BOT] Client hatası:", err);
});

process.on("unhandledRejection", (err) => {
  console.error("[KHAOSY BOT] Yakalanmamış Promise hatası:", err);
});

if (!process.env.DISCORD_TOKEN) {
  console.error(
    "[KHAOSY BOT] HATA: .env dosyasında DISCORD_TOKEN bulunamadı. Lütfen .env.example dosyasını .env olarak kopyalayıp token'ını gir."
  );
  process.exit(1);
}

client.login(process.env.DISCORD_TOKEN);
