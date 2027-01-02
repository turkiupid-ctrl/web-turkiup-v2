-- Seed data awal banyak universitas populer di Türkiye beserta relasi kotanya
with seed_data (slug, title, city_name, type, founded, website, description) as (
  values
    ('istanbul-university', 'İstanbul University', 'İstanbul', 'Negeri', '1453', 'https://www.istanbul.edu.tr', 'Salah satu universitas tertua dan terbesar di Türkiye yang berlokasi di pusat kota İstanbul.'),
    ('istanbul-technical-university', 'İstanbul Technical University (İTÜ)', 'İstanbul', 'Negeri', '1773', 'https://www.itu.edu.tr', 'Universitas teknik terkemuka di Türkiye yang unggul di bidang rekayasa, arsitektur, dan sains.'),
    ('bogazici-university', 'Boğaziçi University', 'İstanbul', 'Negeri', '1863', 'https://www.boun.edu.tr', 'Universitas riset negeri berbahasa pengantar Inggris yang berlokasi di tepi Selat Bosphorus, İstanbul.'),
    ('marmara-university', 'Marmara University', 'İstanbul', 'Negeri', '1883', 'https://www.marmara.edu.tr', 'Universitas negeri multidisiplin di İstanbul dengan program studi dalam berbagai bahasa pengantar.'),
    ('yildiz-technical-university', 'Yıldız Technical University', 'İstanbul', 'Negeri', '1911', 'https://www.yildiz.edu.tr', 'Universitas negeri unggulan di İstanbul yang berfokus pada teknik, arsitektur, dan ilmu terapan.'),
    ('istanbul-university-cerrahpasa', 'İstanbul University-Cerrahpaşa', 'İstanbul', 'Negeri', '2018', 'https://www.iuc.edu.tr', 'Universitas negeri di İstanbul yang dikenal kuat di bidang kedokteran, teknik, dan ilmu kesehatan.'),
    ('ankara-university', 'Ankara University', 'Ankara', 'Negeri', '1946', 'https://www.ankara.edu.tr', 'Universitas negeri pertama yang didirikan di era Republik Türkiye, unggul dalam kedokteran, hukum, dan ilmu sosial.'),
    ('middle-east-technical-university', 'Middle East Technical University (METU / ODTÜ)', 'Ankara', 'Negeri', '1956', 'https://www.metu.edu.tr', 'Universitas riset teknik internasional terkemuka di Ankara dengan bahasa pengantar Inggris.'),
    ('gazi-university', 'Gazi University', 'Ankara', 'Negeri', '1926', 'https://gazi.edu.tr', 'Universitas riset negeri besar di Ankara dengan kekuatan di pendidikan, teknik, dan kedokteran.'),
    ('ankara-yildirim-beyazit-university', 'Ankara Yıldırım Beyazıt University', 'Ankara', 'Negeri', '2010', 'https://aybu.edu.tr', 'Universitas negeri modern di Ankara yang banyak diminati mahasiswa internasional.'),
    ('ege-university', 'Ege University', 'İzmir', 'Negeri', '1955', 'https://www.ege.edu.tr', 'Universitas negeri besar di İzmir yang unggul dalam kedokteran, sains, pertanian, dan teknik.'),
    ('dokuz-eylul-university', 'Dokuz Eylül University', 'İzmir', 'Negeri', '1982', 'https://www.deu.edu.tr', 'Universitas negeri di İzmir dengan cakupan fakultas lengkap mulai dari hukum hingga maritim dan teknik.'),
    ('izmir-institute-of-technology', 'İzmir Institute of Technology (İYTE)', 'İzmir', 'Negeri', '1992', 'https://iyte.edu.tr', 'Institut teknologi riset negeri di İzmir dengan pengantar penuh Bahasa Inggris.'),
    ('sakarya-university', 'Sakarya University', 'Sakarya', 'Negeri', '1970', 'https://www.sakarya.edu.tr', 'Universitas negeri ramah mahasiswa internasional di Sakarya dengan biaya hidup terjangkau.'),
    ('kocaeli-university', 'Kocaeli University', 'Kocaeli', 'Negeri', '1992', 'https://www.kocaeli.edu.tr', 'Universitas negeri di kawasan industri Kocaeli dekat İstanbul yang kuat di bidang teknik dan kedokteran.'),
    ('bursa-uludag-university', 'Bursa Uludağ University', 'Bursa', 'Negeri', '1975', 'https://www.uludag.edu.tr', 'Universitas negeri terbesar di Bursa yang terkenal di bidang kedokteran, ekonomi, dan keislaman.'),
    ('anadolu-university', 'Anadolu University', 'Eskişehir', 'Negeri', '1958', 'https://www.anadolu.edu.tr', 'Universitas negeri di kota pelajar Eskişehir yang terkenal di bidang komunikasi, seni, dan ekonomi.'),
    ('eskisehir-osmangazi-university', 'Eskişehir Osmangazi University', 'Eskişehir', 'Negeri', '1970', 'https://www.ogu.edu.tr', 'Universitas riset negeri di Eskişehir yang unggul dalam kedokteran, teknik, dan sains.'),
    ('selcuk-university', 'Selçuk University', 'Konya', 'Negeri', '1975', 'https://www.selcuk.edu.tr', 'Universitas negeri besar di Konya dengan biaya hidup hemat dan pilihan jurusan yang luas.'),
    ('necmettin-erbakan-university', 'Necmettin Erbakan University', 'Konya', 'Negeri', '2010', 'https://www.erbakan.edu.tr', 'Universitas negeri di Konya yang kuat di bidang ilmu sosial, keislaman, kedokteran, dan teknik.'),
    ('akdeniz-university', 'Akdeniz University', 'Antalya', 'Negeri', '1982', 'https://www.akdeniz.edu.tr', 'Universitas negeri di kota pesisir Antalya yang unggul di bidang pariwisata, kedokteran, dan pertanian.'),
    ('cukurova-university', 'Çukurova University', 'Adana', 'Negeri', '1973', 'https://www.cu.edu.tr', 'Universitas riset negeri di Adana yang populer di bidang kedokteran, teknik, dan pertanian.'),
    ('ondokuz-mayis-university', 'Ondokuz Mayıs University', 'Samsun', 'Negeri', '1975', 'https://www.omu.edu.tr', 'Universitas negeri di pesisir Laut Hitam (Samsun) dengan kuota mahasiswa internasional yang besar.'),
    ('karadeniz-technical-university', 'Karadeniz Technical University', 'Trabzon', 'Negeri', '1955', 'https://www.ktu.edu.tr', 'Universitas teknik negeri bersejarah di Trabzon, kawasan Laut Hitam.'),
    ('ataturk-university', 'Atatürk University', 'Erzurum', 'Negeri', '1957', 'https://atauni.edu.tr', 'Universitas negeri besar di Erzurum dengan fasilitas kampus luas dan biaya hidup terjangkau.'),
    ('kastamonu-university', 'Kastamonu University', 'Kastamonu', 'Negeri', '2006', 'https://www.kastamonu.edu.tr', 'Universitas negeri di Kastamonu yang ramah pelajar internasional.'),
    ('bandirma-onyedi-eylul-university', 'Bandırma Onyedi Eylül University', 'Balıkesir', 'Negeri', '2015', 'https://www.bandirma.edu.tr', 'Universitas negeri di Balıkesir yang berkembang pesat di bidang maritim, bisnis, dan teknik.'),
    ('koc-university', 'Koç University', 'İstanbul', 'Swasta', '1993', 'https://www.ku.edu.tr', 'Universitas riset swasta nirlaba terkemuka di İstanbul dengan pengantar Bahasa Inggris.'),
    ('sabanci-university', 'Sabancı University', 'İstanbul', 'Swasta', '1994', 'https://www.sabanciuniv.edu', 'Universitas riset swasta di İstanbul dengan kurikulum fleksibel lintas disiplin.'),
    ('bilkent-university', 'Bilkent University', 'Ankara', 'Swasta', '1984', 'https://w3.bilkent.edu.tr', 'Universitas swasta nirlaba pertama di Türkiye yang berlokasi di Ankara dan berbahasa pengantar Inggris.'),
    ('bahcesehir-university', 'Bahçeşehir University (BAU)', 'İstanbul', 'Swasta', '1998', 'https://bau.edu.tr', 'Universitas swasta internasional di jantung İstanbul dengan jaringan kampus global.'),
    ('istanbul-medipol-university', 'İstanbul Medipol University', 'İstanbul', 'Swasta', '2009', 'https://www.medipol.edu.tr', 'Universitas swasta di İstanbul yang sangat dikenal untuk program kedokteran, farmasi, dan kesehatan.'),
    ('ozyegin-university', 'Özyeğin University', 'İstanbul', 'Swasta', '2007', 'https://www.ozyegin.edu.tr', 'Universitas swasta riset modern di İstanbul yang unggul di bidang bisnis, penerbangan, dan teknik.')
),
ensure_cities as (
  insert into public.cities (name)
  select distinct city_name from seed_data
  on conflict (name) do nothing
)
insert into public.universities (
  slug,
  title,
  name,
  city,
  city_id,
  type,
  founded,
  website,
  description,
  status
)
select
  s.slug,
  s.title,
  s.title,
  s.city_name,
  c.id,
  s.type,
  s.founded,
  s.website,
  s.description,
  'Aktif'
from seed_data s
left join public.cities c on lower(trim(c.name)) = lower(trim(s.city_name))
on conflict (slug) do nothing;
