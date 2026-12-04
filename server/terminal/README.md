# Rosa terminal: admin panelinden sunucuya terminal

mifarosa.com/admin içindeki **Terminal** sekmesi bu küçük servise bağlanır. Servis senin VPS'inde çalışır ve tarayıcıdan gelen bağlantıyı sunucudaki kabuğa (bash) aktarır. **Durum** sekmesi de sunucu bilgilerini buradan alır.

## Güvenlik

Admin sayfasının kodu herkese açık, bu yüzden bütün kontroller sunucuda yapılır. Kabuk açılması için dört şartın hepsi gerekir:

1. Bağlantı `https://mifarosa.com` sayfasından gelmeli. Başka sitelerden gelen bağlantılar reddedilir.
2. Admin'e girdiğin GitHub hesabı `mifarosa` olmalı. Bu, admin worker'ıyla aynı kural.
3. Telefonundaki doğrulama uygulamasından (Google Authenticator, Authy, 1Password…) alınmış güncel 6 haneli kod girilmeli. Bir kod iki kez kullanılamaz.
4. Aynı IP'den 5 hatalı deneme gelirse o IP 15 dakika kilitlenir.

Bunlara ek olarak:

- Servis yalnızca `127.0.0.1`'i dinler. Dışarıya Caddy üzerinden ve sadece HTTPS ile açılır.
- Kabuk senin kullanıcınla çalışır, root ile değil. `sudo` yine şifre sorar.
- En fazla 2 oturum açılabilir. 30 dakika işlem yapılmazsa bağlantı kapanır.
- Her giriş denemesi kaydedilir. Görmek için: `journalctl -u rosa-terminal`.

## Kurulum (bir kez, ~10 dakika)

### 1. DNS (Squarespace)

1. Squarespace'te **Domains → mifarosa.com → DNS → Custom records**'a git.
2. Şu kaydı ekle:
   - Type: **A**
   - Host: **term**
   - Data: **VPS'inin IP adresi**
3. Yayılması birkaç dakika ile bir saat sürebilir. Kontrol etmek için: `ping term.mifarosa.com`.

### 2. Sunucuda kurulum

```bash
# VPS'e normal kullanıcınla gir, sonra:
git clone --depth 1 --filter=blob:none --sparse https://github.com/mifarosa/mifarosa.github.io.git ~/rosa-site
cd ~/rosa-site && git sparse-checkout set server/terminal
cd server/terminal
sudo ./install.sh "$USER"
```

Script şunları yapar:

- Node.js, Caddy ve derleme araçlarını kurar.
- HTTPS sertifikasını otomatik alır.
- Ayar dosyasını (`/etc/rosa-terminal.env`) yeni bir gizli anahtarla oluşturur.
- Servisi başlatır.

### 3. Doğrulama uygulaması

Script en sonda bir anahtar yazdırır (`JBSW...` gibi). Doğrulama uygulamanda **"Kurulum anahtarı gir"** seç ve anahtarı yapıştır:

- Hesap adı: `mifarosa terminal`
- Tür: zamana dayalı

Bu anahtarı kimseyle paylaşma ve bir yere yazma. Kaybedersen aşağıdaki "Anahtarı yenile" adımı yeterli.

### 4. Dene

1. Tarayıcıda `https://term.mifarosa.com/health` adresi `{"ok":true}` göstermeli.
2. mifarosa.com/admin → **Terminal** sekmesini aç, uygulamadaki kodu yaz ve **Bağlan**'a bas.

## Sık kullanılanlar

| Ne | Komut |
|---|---|
| Durum sekmesinde servisleri göster | `/etc/rosa-terminal.env` → `SERVICES=nginx,bildirim-sunucusu` |
| Ayarı uygula | `sudo systemctl restart rosa-terminal` |
| Kayıtlar | `journalctl -u rosa-terminal -f` |
| Anahtarı yenile (telefon kaybolursa) | `node index.js --new-secret` → çıkan değeri env dosyasına yaz, servisi yeniden başlat |
| Terminali tamamen kapat | `sudo systemctl disable --now rosa-terminal` |
| Güncelle | `cd ~/rosa-site && git pull && cd server/terminal && sudo ./install.sh "$USER"` |

## Geliştirme

```bash
npm install
npm test   # TOTP test vectors + end-to-end checks against a stub GitHub API
```
