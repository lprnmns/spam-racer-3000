# 🚀 Remix ile Contract Deploy Etme Rehberi

## Adım 1: Remix IDE'yi Aç
https://remix.ethereum.org/

## Adım 2: Yeni Dosya Oluştur
1. Sol panelde "contracts" klasörüne sağ tıkla
2. "New File" seç
3. İsim: `SpamRacer.sol`

## Adım 3: Contract Kodunu Yapıştır
`contracts/SpamRacer.sol` dosyasının tüm içeriğini Remix'e yapıştır.

## Adım 4: Compile Et
1. Sol panelde "Solidity Compiler" ikonuna tıkla (S ikonu)
2. Compiler versiyonu: `0.8.20` seç
3. "Compile SpamRacer.sol" butonuna tıkla
4. ✅ Yeşil tik işareti görmeli sin

## Adım 5: MetaMask'ı Monad Testnet'e Bağla

### MetaMask'a Monad Testnet Ekle:
1. MetaMask'ı aç
2. Üstteki network dropdown'a tıkla
3. "Add Network" > "Add a network manually"
4. Şu bilgileri gir:

```
Network Name: Monad Testnet
RPC URL: https://testnet-rpc.monad.xyz
Chain ID: 10143
Currency Symbol: MON
Block Explorer URL: https://testnet-explorer.monad.xyz
```

### Testnet MON Al (Faucet):
**Private Key'in Adresi:** `0xa09D92a073aDC786A3E7Cf09ac608644D30f1b9c`

1. Monad Discord'a katıl veya faucet sitesini kullan
2. Adresini gir ve MON token iste
3. Bakiyenin gelmesini bekle (birkaç dakika)

## Adım 6: Deploy Et (Remix ile)

1. Sol panelde "Deploy & Run Transactions" ikonuna tıkla
2. **ENVIRONMENT:** "Injected Provider - MetaMask" seç
3. MetaMask açılacak, Monad Testnet'e bağlı olduğundan emin ol
4. **CONTRACT:** "SpamRacer" seç
5. **DEPLOY** butonuna tıkla
6. MetaMask'ta transaction'ı onayla
7. ✅ Deployed Contracts altında contract adresini göreceksin

## Adım 7: Contract Adresini Kopyala

Deploy edildikten sonra:
1. "Deployed Contracts" altında contract adresini kopyala
2. `.env` dosyasını aç
3. Şunu güncelle:
```
NEXT_PUBLIC_CONTRACT_ADDRESS=0xYourContractAddress
```

## Adım 8: WalletConnect Project ID Al

1. https://cloud.walletconnect.com/ git
2. "Create New Project" tıkla
3. Proje adı: "Spam Racer 3000"
4. Project ID'yi kopyala
5. `.env` dosyasına ekle:
```
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id_here
```

## Adım 9: Uygulamayı Başlat

```bash
npm run dev
```

http://localhost:3000 aç ve oyna! 🎮

---

## 📝 Notlar

- **Adresin:** `0xa09D92a073aDC786A3E7Cf09ac608644D30f1b9c`
- En az ~1 MON gas fee için yeterli (deploy için)
- Contract deploy ettikten sonra adresini mutlaka .env'ye ekle!
- Her yarış 5 MON entry fee gerektirir

## 🆘 Sorun Giderme

### "Insufficient funds" hatası:
- Faucet'ten daha fazla MON al
- En az 1-2 MON gas fee için gerekli

### MetaMask bağlanmıyor:
- Network ayarlarını tekrar kontrol et
- Chain ID: 10143 olmalı
- RPC URL: https://testnet-rpc.monad.xyz olmalı

### Contract deploy olmuyor:
- Compiler version 0.8.20 olmalı
- MetaMask Monad Testnet'e bağlı olmalı
- Gas fee için yeterli MON olmalı

## ✅ Deploy Sonrası Checklist

- [ ] Contract başarıyla deploy edildi
- [ ] Contract adresi .env'ye eklendi
- [ ] WalletConnect Project ID alındı ve .env'ye eklendi
- [ ] `npm run dev` ile uygulama çalışıyor
- [ ] MetaMask ile wallet bağlanıyor
- [ ] Bet yerleştirebiliyorum
- [ ] Chat çalışıyor
- [ ] Yarış başlatılabiliyor

Hepsi tamam ise oyun oynamaya hazırsın! 🏎️💨
