# Aslıhan Akın portfolyo

## İçeriği değiştirmek

En kolayı düzenleme paneli: [app.pagescms.org](https://app.pagescms.org) adresine GitHub hesabınla gir ve bu depoyu seç. Kaydettiğin her değişiklik birkaç dakika içinde sitede görünür.

İstersen dosyaları doğrudan GitHub'da da düzenleyebilirsin:

| Ne | Nerede |
| --- | --- |
| Proje metinleri, görseller, videolar | `src/projects/` (her proje bir dosya) |
| About | `src/about.md` |
| Artistic Practice | `src/practice.md` |
| E-posta, Instagram, şehir | `src/_data/site.json` |
| Görseller | `src/images/` |
| Renkler ve yazı tipleri | `src/assets/style.css` (en üst) |
| Haritadaki yerler ve çizgiler | `src/_data/map.json` |
| Hover efektinin gücü | `src/assets/hover.js` (en üst) |

Harita, Index, CV, proje numaraları ve önceki/sonraki bağlantıları projelerden kendiliğinden oluşur.

### Yeni proje

`src/projects/` içine `proje-adi.md` ekle. En azı şu kadar:

```
---
title: Proje adı
order: 15
subtitle: Kısa tanım
period: '2027'
role: Rolün
lead:
- image: /images/proje-01.jpg
  caption: Görsel açıklaması
---

Metin buraya.
```

Video için ilgili görselin altına `video: https://vimeo.com/...` yaz. YouTube, Vimeo ve Google Drive bağlantıları sayfanın içinde açılır.

## İlk yayın

1. GitHub'da yeni bir **public** depo aç ve bu klasörün içindekilerin hepsini `main` dalına yükle. `.github` klasörü ve `.pages.yml` de gelmeli, bilgisayarda gizli görünebilirler.
2. **Settings > Pages > Source** için **GitHub Actions** seç.
3. **Actions** sekmesinde "Siteyi yayınla" yeşil olunca adres Pages sayfasında görünür.

## Domain

**Settings > Pages > Custom domain** alanına domaini yaz, GitHub'ın gösterdiği DNS kayıtlarını domaini aldığın yere ekle ve **Enforce HTTPS** kutusunu işaretle. Sonra **Actions > Siteyi yayınla > Run workflow** ile bir kez yeniden yayınla. Site yeni adrese kendiliğinden uyar.

## Bilgisayarında açmak

Node.js 22 kuruluyken: `npm install`, sonra `npm start`.

Yazı tipleri: Newsreader ve IBM Plex Mono (SIL Open Font License).
