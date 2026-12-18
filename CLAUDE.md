# E-Ticaret Simülatörü: çalışma kuralları

Bilsem Proje Grubu'nun TÜBİTAK 2204-A (lise) projesi. PDF: "E-ticaret simülatörü: Claude Code görev metni".

## Değişmez kurallar
- Oyun kullanıcıya karışmaz: varsayılanda ipucu, uyarı, açılır pencere, puan, başarım yok.
- Gerçek para, hesap, veri toplama yok. Para "sanal TL". Kapatılamayan uyarı metni `config/onayarlar.json` içindeki `uyari_metni`.
- Gerçek marka adı yok.
- Motor (`engine/`) React'ten bağımsız ve belirlenimcidir: `Math.random`, `Date.now`, `Math.exp/log/pow` yasak; her şey `engine/rng.ts` üzerinden.
- Para tamsayı kuruş.
- Ayarlanabilir sayılar motor koduna yazılmaz, `config/*.json` içinde durur (kaynak, tarih, güven, kontrol_et alanlarıyla). `tests/motor.test.ts` bunu tarar.
- PDF'te olmayan bir kural sayısı uydurma: PDF değerini kullan ya da `kontrol_et: true` yap ve `SORULAR.md`'ye yaz.
- Tasarım sorularında karar ver, kural sorularında `SORULAR.md`'ye yaz.

## Komutlar
- `npm test` (Vitest), `npm run typecheck`, `npm run build`, `npm run dev`.
- Vitest'e `--trace` verilmez (Playwright'a verilir).

## Düzen
`engine/` motor · `config/` sayılar · `ui/` React · `content/` metinler · `tests/` · `docs/` · `scripts/`
Etmen kayıt defteri: `engine/etmenler.ts`. Günlük sıra: `engine/gun.ts`.

## Git
Geliştirme dalı `claude/gallant-archimedes-nd4xd2` (aynı zamanda varsayılan dal). Bu dalda push yapınca Pages iş akışı çalışır. İstenmedikçe PR açılmaz.
