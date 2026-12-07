# B11.22 — araç depo kartı bağlantı güvenliği

## B11.22 — araç depo kartı bağlantı güvenliği
- B11.21 CI 47832461366: 360/360 yerel test; lint, build, HTTP PASS.
- Araç ana veri kaydında depo değişikliği: eski depo bakiyesi veya açık manifesto varsa engellenir; bakiyeli depo araç deposuna atanamaz; etkin ana depo ve benzersiz araç bağlantısı zorunlu. Regresyon testi eklendi.
- Yeni CI NOT_RUN. Araçtan satış, doğrudan stok işlemleri, iade/kapanış ve Panorama görsel kabulü açık. Main ve canlı sistem değişmedi.
