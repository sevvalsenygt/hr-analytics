# HR Analytics Kullanıcı Özellikleri

Bu doküman, HR Analytics uygulamasındaki farklı kullanıcı rollerinin (Admin, Firma Direktörü ve Aday) sahip olduğu tüm özellikleri açıklamaktadır.

## İçindekiler

1. [Admin Özellikleri](#admin-özellikleri)
2. [Firma Direktörü Özellikleri](#firma-direktörü-özellikleri)
3. [Aday Özellikleri](#aday-özellikleri)
4. [Meeting Modülü](#meeting-modülü)

## Admin Özellikleri

Admin rolü, sistem genelinde tam yönetim yetkilerine sahiptir ve tüm kullanıcıları, mülakatları ve sistem ayarlarını yönetebilir.

### Kullanıcı Yönetimi

- **Kullanıcıları Listeleme ve Arama**: Sistemdeki tüm kullanıcıları görüntüleme ve filtreleme
- **Kullanıcı Ekleme**: Yeni kullanıcı hesapları oluşturma (Admin, Firma Direktörü veya Aday rollerinde)
- **Kullanıcı Düzenleme**: Mevcut kullanıcı hesaplarını düzenleme
  - Kullanıcı bilgilerini güncelleyebilme
  - Şifre değiştirme (isteğe bağlı)
  - Kullanıcı rollerini değiştirebilme
  - Firma Direktörlerini farklı firmalara atayabilme
- **Kullanıcı Silme**: Kullanıcı hesaplarını sistemden kaldırma (onay dialogu ile)

### Mülakat Yönetimi

- **Mülakatları Listeleme ve Arama**: Sistemdeki tüm mülakatları görüntüleme ve filtreleme
- **Mülakat Detaylarını Görüntüleme**: Mülakat bilgilerini, tarih, saat ve durum gibi detayları görüntüleme
- **Mülakata Katılma**: Herhangi bir mülakata gözlemci olarak katılabilme
- **Mülakat Analizlerini Görüntüleme**: Tamamlanan mülakatların duygu analizi sonuçlarını görüntüleme

### Diğer Özellikler

- **Dashboard Görüntüleme**: Sistem geneli özet istatistiklerini görüntüleme
- **Firma Bilgilerini Görüntüleme**: Tüm firmaların bilgilerini görüntüleme
- **İlan Yönetimi**: Tüm iş ilanlarını görüntüleme ve yönetme

## Firma Direktörü Özellikleri

Firma Direktörü rolü, kendi şirketlerinin iş ilanlarını ve adaylarını yönetme yetkilerine sahiptir.

### Dashboard

- **Özet İstatistikleri Görüntüleme**: Firma için özet verileri görüntüleme
  - Aktif iş ilanı sayısı
  - Toplam başvuru sayısı
  - Mülakat bekleyen aday sayısı
- **Başvuru Durumu Grafiği**: Başvuruların durum dağılımını gösteren pasta grafiği
- **Son İlanları Görüntüleme**: En son oluşturulan iş ilanlarını listesi
- **Hızlı Erişim Butonları**: İlanları görüntüleme, başvuruları görüntüleme ve mülakatları planlama için hızlı erişim butonları

### Firma Yönetimi

- **Firma Bilgilerini Görüntüleme**: Kendi firmasının detaylı bilgilerini görüntüleme
- **Firma Bilgilerini Düzenleme**: Firma bilgilerini güncelleme
  - Firma adı, sektör, açıklama
  - Lokasyon ve iletişim bilgileri
  - Çalışan sayısı, kuruluş yılı gibi ek bilgiler

### İlan Yönetimi

- **İlanları Listeleme ve Arama**: Firmanın tüm iş ilanlarını görüntüleme ve filtreleme
- **Yeni İlan Oluşturma**: Yeni iş ilanları oluşturma
  - Pozisyon bilgilerini tanımlama
  - İş tanımı ve gereksinimlerini belirtme
  - Lokasyon ve ücret bilgilerini ekleme
- **İlan Düzenleme**: Mevcut ilanların bilgilerini güncelleme
- **İlan Durumunu Değiştirme**: İlanları aktifleştirme veya pasifleştirme
- **İlan Silme**: İlanları sistemden kaldırma (onay dialogu ile)

### Başvuru Yönetimi

- **İlana Yapılan Başvuruları Görüntüleme**: Belirli bir ilana yapılan tüm başvuruları listeleme
- **Başvuru Detaylarını Görüntüleme**: Bir başvurunun tüm detaylarını inceleme
  - Aday bilgileri
  - Başvuru detayları
  - Mülakat bilgileri

### Mülakat Yönetimi

- **Mülakat Planlama**: Adaylar için mülakat tarihi ve saati belirleme
- **Mülakat Başlatma**: Planlanan mülakata katılma
- **Mülakat Soruları Yönetimi**: Mülakat sırasında soruları görüntüleme ve kontrol etme
- **Mülakat Analizleri**: Tamamlanan mülakatların analiz sonuçlarını görüntüleme
  - Duygu analizi grafiği
  - 7 farklı duygu için zaman/ağırlık grafiği
  - Duyguları ayrı ayrı veya birlikte görüntüleme seçeneği
- **Mülakat Değerlendirmesi**: Adayın performansını değerlendirme

## Aday Özellikleri

Aday rolü, kullanıcıların başvurularını yönetme ve mülakata katılma imkanı sağlar.

### Başvuru Yönetimi

- **Başvuruları Listeleme**: Kendi başvurularını görüntüleme
- **Başvuru Durumlarını Takip Etme**: Başvuruların güncel durumlarını kontrol etme
- **Başvuru Detaylarını Görüntüleme**: Bir başvurunun tüm detaylarını inceleme
  - İlan bilgileri
  - Başvuru detayları
  - Mülakat bilgileri (eğer varsa)

### Mülakat Katılımı

- **Mülakat Bilgilerini Görüntüleme**: Planlanan mülakatların detaylarını görüntüleme
- **Mülakata Katılma**: Planlanan mülakata belirlenen zamanda katılma
- **Mülakat Soruları Görüntüleme**: Mülakat sırasında soruları görüntüleme
- **Video Konferans Özellikleri**: Mikrofon ve kamera kontrolü

### Profil Yönetimi

- **Profil Bilgilerini Görüntüleme**: Kişisel profil bilgilerini inceleme
- **Özgeçmiş Bilgilerini Görüntüleme**: Sisteme yüklenen özgeçmiş ve belgeleri kontrol etme

## Meeting Modülü

Meeting modülü, tüm kullanıcı türlerinin mülakat görüşmelerine katılmasını sağlayan ortak bir platformdur.

### Giriş Ekranı

- **Toplantı Kodunu Girme**: Katılmak istenen toplantı için kod girişi
- **İsim Girme**: Toplantıya katılırken kullanılacak isim girişi
- **Otomatik Doldurma**: URL parametresi ile toplantı kodu ve kullanıcı adını otomatik doldurma
- **Çeşitli Erişim Yöntemleri**:
  - Direkt URL ile (`/meeting/{meetingId}`)
  - URL parametresi ile (`/meeting?meetingId={meetingId}`)
  - Admin panelindeki mülakatlar listesinden erişim
  - Firma Direktörü başvuru detay sayfasından erişim
  - Aday başvuru detay sayfasından erişim

### Toplantı Odası

- **Video Konferans Özellikleri**:
  - İki kamera alanı (görüşmeci ve aday için)
  - Mikrofon açma/kapama
  - Kamera açma/kapama
  - Ekran paylaşımı
  - Toplantıdan ayrılma
- **Mülakat Soruları Paneli**:
  - Mülakat sorularını görüntüleme
  - Aktif soruyu değiştirme
  - Soruları sırayla takip etme
- **Toplantı Kontrolü**:
  - Toplantı ID'sini görüntüleme
  - Katılımcı bilgilerini görüntüleme
  - Toplantı süresini takip etme

### Analiz Ekranı

- **Duygu Analizi Grafiği**:
  - 7 farklı duygu için zaman/ağırlık grafiği (mutluluk, güven, ilgi, stres, korku, şaşkınlık, öfke, tiksinti)
  - Her duygu için ayrı renkli çizgiler
  - Duyguları aktifleştirme/deaktifleştirme seçeneği
  - Zaman bazlı duygu yoğunluğu analizi
- **Mülakat Özeti**:
  - Sorulan soruların listesi
  - Toplantı süresi ve katılımcı bilgileri özeti
  - Toplantı performansına dair genel notlar

### Entegrasyon

- Mülakatlar ve başvurular arası doğrudan bağlantı
- Kullanıcı rollerine göre uyarlanmış erişim imkanları
- Analiz sonuçlarının başvuru sürecine entegrasyonu
