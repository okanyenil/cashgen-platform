# Cash Generation proje takip platformu

Şirketin Cash Generation programı için salt okunur yönetim paneli (GitHub Pages).
Veriler `data.enc.json` içinde AES-256-GCM ile şifrelidir; sayfa açılınca şifre sorar ve tarayıcıda çözer.

## Güncelleme
Grupların Excel dosyaları proje sohbetine gönderilir; Claude dosyayı okur (`tools/parse.js`, `tools/ingest.js`),
inisiyatifleri sınıflandırır, veriyi yeniden şifreler (`tools/encrypt.js`) ve bu repoya gönderir.
Şifresiz veri ve şifre bu repoya konmaz.
