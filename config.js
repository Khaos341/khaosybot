/**
 * =========================================================
 *  KHAOSY BOT - MERKEZİ AYAR DOSYASI
 * =========================================================
 *  Bu dosyadaki değerleri değiştirerek botun tüm ekonomi,
 *  market ve minigame ayarlarını kolayca özelleştirebilirsin.
 *  Kod tarafına dokunmana GEREK YOK.
 * =========================================================
 */

module.exports = {
  // Para birimi ismi (embed'lerde kullanılır)
  currencyName: "Khaosy Coin",
  currencyEmoji: "🪙",

  // ---------------------------------------------------
  // +p KOMUTU (coin verme)
  // ---------------------------------------------------
  give: {
    amount: 1, // +p ile verilecek miktar
  },

  // ---------------------------------------------------
  // !günlük KOMUTU
  // ---------------------------------------------------
  daily: {
    amount: 10, // günlük ödül miktarı
  },

  // ---------------------------------------------------
  // COOLDOWN SÜRELERİ (milisaniye cinsinden)
  // ---------------------------------------------------
  cooldowns: {
    give: 24 * 60 * 60 * 1000,  // 24 saat
    daily: 24 * 60 * 60 * 1000, // 24 saat
  },

  // ---------------------------------------------------
  // !p <miktar> <yazı/tura> KUMAR SİSTEMİ
  // ---------------------------------------------------
  gamble: {
    maxBet: 100,       // maksimum bahis miktarı
    winChance: 0.4,    // kazanma ihtimali (%40)
    suspenseMs: 3000,  // gerilim animasyonu süresi
  },

  // ---------------------------------------------------
  // MINIGAME (OTOMATİK OYUN) SİSTEMİ
  // ---------------------------------------------------
  minigame: {
    rewardMin: 5,   // doğru bilenler için min ödül
    rewardMax: 14,  // doğru bilenler için max ödül
    penaltyMin: 3,  // yanlış bilenler için min ceza
    penaltyMax: 8,  // yanlış bilenler için max ceza

    // ---- 🍎 Emoji Tahmin Oyunu (ANA MINIGAME) ----
    // Her 15 dakikada bir çalışır.
    emoji: {
      // Boş bırakılırsa .env dosyasındaki MINIGAME_CHANNEL_ID kullanılır,
      // o da boşsa bot otomatik olarak uygun bir kanal bulur.
      channelId: "",
      intervalMs: 15 * 60 * 1000, // her 15 dakikada bir
      durationMs: 15 * 1000,      // oyunun açık kalma süresi
      // Emoji havuzu - her oyunda buradan rastgele 3 tanesi seçilir
      pool: ["🍎", "🍌", "🍇", "🍒", "🍉", "🍋", "🍍", "🥝", "🍑", "🥥"],
    },

    // ---- ⚡ İKİNCİL OYUNLAR (Hızlı Yazma Yarışı + Taş-Kağıt-Makas) ----
    // Bu ikisi sabit bir kanalda, çok daha sık aralıkla, rastgele seçilerek çalışır.
    secondary: {
      channelId: "1522740533661925466", // sabit kanal ID'si
      intervalMs: 1 * 60 * 1000,        // her 1 dakikada bir
      games: ["typingRace", "rps"],     // bu ikisinden rastgele biri seçilir
    },

    // ---- ⌨️ Hızlı Yazma Yarışı ayarları ----
    typingRace: {
      durationMs: 20 * 1000, // yazma süresi
      // Buraya istediğin kadar kelime/cümle ekleyebilirsin
      phrases: [
        "kaos",
        "khaosy bot",
        "efsane",
        "pixel",
        "gölge avcısı",
        "yıldız tozu",
        "gece yarısı",
        "kristal küre",
        "sonsuzluk taşı",
        "gizli hazine",
        "ejderha ateşi",
        "buz krallığı",
        "rüzgar gülü",
        "zaman yolcusu",
        "kutup yıldızı",
      ],
    },

    // ---- ✊ Taş-Kağıt-Makas ayarları (bota karşı) ----
    rps: {
      durationMs: 15 * 1000, // katılım süresi
      choices: {
        rock: { emoji: "🪨", name: "Taş" },
        paper: { emoji: "📄", name: "Kağıt" },
        scissors: { emoji: "✂️", name: "Makas" },
      },
    },
  },

  // ---------------------------------------------------
  // 🛒 MARKET SİSTEMİ
  // ---------------------------------------------------
  // roleId alanlarını Discord sunucundaki gerçek rol ID'leri ile
  // değiştirmen yeterli. "SET_BY_USER" olarak bıraktığın ürünler
  // bot tarafından otomatik olarak devre dışı sayılır (satın alınamaz)
  // ve satın alınmaya çalışılırsa kullanıcıya güvenli bir hata mesajı gösterilir.
  market: {
    // Bir sayfada gösterilecek maksimum ürün sayısı (sığmazsa otomatik sayfalanır)
    itemsPerPage: 8,

    categories: [
      {
        id: "renk",
        name: "🎨 Renk Rolleri",
        items: [
          { id: "red", name: "🔴 Kırmızı", price: 100, roleId: "SET_BY_USER" },
          { id: "blue", name: "🔵 Mavi", price: 100, roleId: "SET_BY_USER" },
          { id: "green", name: "🟢 Yeşil", price: 100, roleId: "SET_BY_USER" },
          { id: "yellow", name: "🟡 Sarı", price: 100, roleId: "SET_BY_USER" },
          { id: "orange", name: "🟠 Turuncu", price: 100, roleId: "SET_BY_USER" },
          { id: "purple", name: "🟣 Mor", price: 100, roleId: "SET_BY_USER" },
          { id: "pink", name: "🌸 Pembe", price: 100, roleId: "SET_BY_USER" },
          { id: "brown", name: "🟤 Kahverengi", price: 100, roleId: "SET_BY_USER" },
          { id: "black", name: "⚫ Siyah", price: 100, roleId: "SET_BY_USER" },
          { id: "white", name: "⚪ Beyaz", price: 100, roleId: "SET_BY_USER" },
          { id: "gray", name: "🩶 Gri", price: 100, roleId: "SET_BY_USER" },
          { id: "navy", name: "🔷 Lacivert", price: 100, roleId: "SET_BY_USER" },
          { id: "maroon", name: "🟥 Bordo", price: 100, roleId: "SET_BY_USER" },
          { id: "beige", name: "🟨 Bej", price: 100, roleId: "SET_BY_USER" },
          { id: "turquoise", name: "🩵 Turkuaz", price: 100, roleId: "SET_BY_USER" },
          { id: "camgobegi", name: "💠 Camgöbeği", price: 100, roleId: "SET_BY_USER" },
          { id: "emerald", name: "💚 Zümrüt Yeşili", price: 100, roleId: "SET_BY_USER" },
          { id: "gold", name: "🟡 Altın Sarısı", price: 120, roleId: "SET_BY_USER" },
          { id: "silver", name: "⚙️ Gümüş", price: 120, roleId: "SET_BY_USER" },
          { id: "fuchsia", name: "🎀 Fuşya", price: 100, roleId: "SET_BY_USER" },
          { id: "lilac", name: "💜 Eflatun", price: 100, roleId: "SET_BY_USER" },
          { id: "mustard", name: "🌕 Hardal Sarısı", price: 100, roleId: "SET_BY_USER" },
          { id: "mint", name: "🍃 Mint Yeşili", price: 100, roleId: "SET_BY_USER" },
          { id: "salmon", name: "🐟 Somon", price: 100, roleId: "SET_BY_USER" },
          { id: "indigo", name: "🌌 İndigo", price: 100, roleId: "SET_BY_USER" },
          { id: "olive", name: "🫒 Zeytin Yeşili", price: 100, roleId: "SET_BY_USER" },
        ],
      },
      {
        id: "yetki",
        name: "👑 Yetki Paketleri",
        items: [
          { id: "vip", name: "👑 VIP Rolü", price: 500, roleId: "SET_BY_USER" },
          { id: "elite", name: "💎 Elite Rolü", price: 1000, roleId: "SET_BY_USER" },
        ],
      },
    ],
  },
};
