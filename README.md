# TARS Takım Portalı v3

Statik site (`index.html`, `style.css`, `app.js`). `main` dalına gönderilen her değişiklik Vercel'e otomatik yansır.

Yerel çalıştırma: `python -m http.server 4173` ve tarayıcıdan `http://localhost:4173`.

## Neler değişti
- Gerçek ekip: 3 departman, 9 kişi, roller (`app.js` içinde `TEAM`).
- Görevler kişiye veya ekibe atanıyor; kart tıklayınca düzenleniyor, sürükle-bırak veya oklarla taşınıyor.
- Filtreler: arama, departman, kişi, öncelik, "sadece benimkiler". Geciken görevler kırmızı.
- Ekip sekmesi: kişi başı açık/geciken görev; kişiye tıklayınca görevleri açılıyor.
- Takvim bugünün tarihine göre kendini güncelliyor (`PHASES`). Tarihler tahmini, resmi takvim gelince düzenle.
- Doküman ekleme artık bağlantı (Drive/GitHub/Onshape). Eski sürüm dosyayı aslında hiçbir yere yüklemiyordu.
- Duyurulara toplantı tarihi/yeri eklenebiliyor, genel bakışta en yakın toplantı görünüyor.
- Herkese açık şifre (tars2027) ve giriş ekranı kaldırıldı; portal sadece kaptan (Eray) için. Erişimi kısıtlamak için Vercel > Security > Deployment Protection > All Deployments açılmalı.
- Sağ üstteki indir/yükle butonlarıyla veriler JSON olarak yedeklenip başka tarayıcıya taşınabiliyor.
- Eski portalda tarayıcıda kalmış görev/doküman/duyuru varsa ilk açılışta otomatik taşınıyor.

## Bilinmesi gerekenler
- Veriler sadece açılan tarayıcıda durur.
- Site linkini bilen herkes açabilir. Gizli bilgi koyma.
