# Khaosy Bot

## Kurulum
```bash
npm install
cp .env.example .env
# .env içine DISCORD_TOKEN'ını yaz
npm start
```

## Ayarları Düzenleme
Tüm fiyatlar, rol ID'leri, cooldown süreleri ve minigame ayarları **`config.js`** dosyasında.

- `config.market.categories[].items[].roleId` → Discord sunucundaki gerçek rol ID'si ile değiştir (şu an `"SET_BY_USER"`).
- `config.minigame.emoji.channelId` (veya `.env` içindeki `MINIGAME_CHANNEL_ID`) → **emoji tahmin oyununun** gönderileceği kanal, boş bırakılırsa bot otomatik uygun bir kanal bulur. Çalışma sıklığı: `config.minigame.emoji.intervalMs` (varsayılan 15 dakika).
- `config.minigame.secondary.channelId` → **Hızlı Yazma Yarışı** ve **Taş-Kağıt-Makas**'ın oynanacağı sabit kanal ID'si. Çalışma sıklığı: `config.minigame.secondary.intervalMs` (varsayılan 1 dakika), her seferinde `config.minigame.secondary.games` listesinden rastgele biri seçilir.
- Diğer tüm sayılar (ödül, ceza, bahis limiti, cooldown) yine `config.js` içinde.

## Dosya Yapısı
```
index.js                    → Bot giriş noktası, komut yönlendirme
config.js                    → Tüm ayarlar (kolay düzenleme)
utils/db.js                   → JSON tabanlı veritabanı (data/database.json otomatik oluşur)
utils/embeds.js                → Ortak embed şablonları
systems/economy.js              → +p, !coin, !top, !günlük
systems/gamble.js               → !p <miktar> <yazı/tura>
systems/market.js               → !market (sayfalı), !satınal
systems/admin.js                → !puanver, !puansil, !reset, !resetall (sadece yöneticiler)
systems/help.js                 → !yardım
systems/minigame.js              → Otomatik minigame döngüsü (15 dk, rastgele oyun seçer)
systems/games/gameUtils.js         → Ortak minigame yardımcıları
systems/games/emojiGame.js          → Emoji tahmin oyunu
systems/games/typingRace.js          → Hızlı yazma yarışı
systems/games/rps.js               → Taş-Kağıt-Makas (bota karşı)
```

## Yeni Minigame Eklemek
1. `systems/games/` içine yeni bir dosya oluştur (örnek dosyalardan birini baz alabilirsin).
2. `systems/minigame.js` içindeki `GAME_RUNNERS` objesine ekle.
3. `config.js` → `minigame.enabledGames` listesine yeni oyunun anahtarını ekle.
