// Bank Soal Lengkap Eco-Hero: Penyelamat Lingkungan (50 Kartu, Deck 1–10)
const QUESTION_DECKS = {
  // DECK 1 — Hijau — Mudah (+1 Eco-Point) — Sampah & Kebersihan Lingkungan
  1: [
    {
      id: "1.1",
      topic: "Sampah & Kebersihan Lingkungan",
      level: "Mudah",
      points: 1,
      question: "Manakah yang termasuk contoh sampah organik yang bisa terurai alami oleh tanah?",
      options: [
        "Botol plastik dan sedotan",
        "Sisa makanan dan daun kering",
        "Kaleng minuman dan paku",
        "Kantong kresek dan styrofoam"
      ],
      answer: 1,
      explanation: "Sampah organik seperti sisa makanan, daun kering, dan kulit buah bisa terurai secara alami oleh mikroorganisme di tanah."
    },
    {
      id: "1.2",
      topic: "Sampah & Kebersihan Lingkungan",
      level: "Mudah",
      points: 1,
      question: "Di tempat sampah dengan pemisahan warna, warna apakah yang khusus untuk sampah organik?",
      options: ["Merah", "Kuning", "Hijau", "Biru"],
      answer: 2,
      explanation: "Tempat sampah berwarna hijau umumnya digunakan khusus untuk sampah organik yang mudah membusuk."
    },
    {
      id: "1.3",
      topic: "Sampah & Kebersihan Lingkungan",
      level: "Mudah",
      points: 1,
      question: "Mengapa membuang sampah ke sungai bisa menyebabkan banjir saat hujan deras?",
      options: [
        "Karena sampah membuat air sungai menguap",
        "Karena sampah menyumbat aliran air sungai",
        "Karena sampah membuat air sungai membeku",
        "Karena sampah menyerap seluruh air hujan"
      ],
      answer: 1,
      explanation: "Sampah yang menumpuk di sungai menyumbat aliran air sehingga air meluap ke daratan saat hujan deras."
    },
    {
      id: "1.4",
      topic: "Sampah & Kebersihan Lingkungan",
      level: "Mudah",
      points: 1,
      question: "Manakah yang lebih ramah lingkungan untuk minum harian?",
      options: [
        "Botol plastik sekali pakai",
        "Gelas plastik kemasan",
        "Botol minum tumbler yang bisa dipakai ulang",
        "Kemasan kotak berlapis aluminium"
      ],
      answer: 2,
      explanation: "Menggunakan botol minum tumbler membantu mengurangi timbulan sampah plastik sekali pakai."
    },
    {
      id: "1.5",
      topic: "Sampah & Kebersihan Lingkungan",
      level: "Mudah",
      points: 1,
      question: "Manakah contoh benda di sekitar kita yang terbuat dari bahan plastik?",
      options: [
        "Daun pisang dan ranting",
        "Sedotan plastik dan kantong kresek",
        "Batu kali dan pasir",
        "Kertas koran bekas"
      ],
      answer: 1,
      explanation: "Sedotan plastik, kantong kresek, dan botol kemasan adalah contoh benda berbahan plastik yang sulit terurai."
    }
  ],

  // DECK 2 — Kuning — Mudah (+1 Eco-Point) — Pengenalan Flora & Tumbuhan
  2: [
    {
      id: "2.1",
      topic: "Pengenalan Flora & Tumbuhan",
      level: "Mudah",
      points: 1,
      question: "Bagian tumbuhan mana yang berfungsi menyerap air dan zat hara dari dalam tanah?",
      options: ["Daun", "Batang", "Akar", "Bunga"],
      answer: 2,
      explanation: "Akar bertugas menyerap air dan zat hara dari tanah sekaligus menopang tumbuhan."
    },
    {
      id: "2.2",
      topic: "Pengenalan Flora & Tumbuhan",
      level: "Mudah",
      points: 1,
      question: "Tumbuhan menghasilkan gas yang kita hirup untuk bernapas. Gas apakah itu?",
      options: ["Karbon dioksida", "Oksigen (O₂)", "Nitrogen", "Metana"],
      answer: 1,
      explanation: "Melalui fotosintesis, tumbuhan melepaskan oksigen (O₂) yang dibutuhkan manusia dan hewan untuk bernapas."
    },
    {
      id: "2.3",
      topic: "Pengenalan Flora & Tumbuhan",
      level: "Mudah",
      points: 1,
      question: "Apa nama proses pembuatan makanan pada tumbuhan hijau dengan bantuan cahaya matahari?",
      options: ["Evaporasi", "Fotosintesis", "Respirasi", "Kondensasi"],
      answer: 1,
      explanation: "Fotosintesis adalah proses tumbuhan hijau mengolah air dan karbon dioksida menjadi makanan dengan bantuan sinar matahari."
    },
    {
      id: "2.4",
      topic: "Pengenalan Flora & Tumbuhan",
      level: "Mudah",
      points: 1,
      question: "Mengapa kita dilarang menebang pohon di hutan secara liar?",
      options: [
        "Karena pohon menghalangi hujan",
        "Karena bisa menyebabkan banjir, longsor, dan merusak rumah hewan",
        "Karena hutan akan menjadi terlalu dingin",
        "Karena tanah menjadi terlalu subur"
      ],
      answer: 1,
      explanation: "Akar pohon menahan air dan tanah; penebangan liar memicu banjir, longsor, serta hilangnya habitat satwa."
    },
    {
      id: "2.5",
      topic: "Pengenalan Flora & Tumbuhan",
      level: "Mudah",
      points: 1,
      question: "Zat hijau pada daun yang berfungsi menyerap sinar matahari disebut...",
      options: ["Klorofil", "Stomata", "Xilem", "Nektar"],
      answer: 0,
      explanation: "Klorofil adalah pigmen hijau pada daun yang menangkap energi cahaya matahari untuk fotosintesis."
    }
  ],

  // DECK 3 — Merah — Mudah (+1 Eco-Point) — Pengenalan Fauna & Habitat
  3: [
    {
      id: "3.1",
      topic: "Pengenalan Fauna & Habitat",
      level: "Mudah",
      points: 1,
      question: "Apa istilah untuk kelompok hewan yang hanya memakan tumbuhan?",
      options: ["Karnivora", "Omnivora", "Herbivora", "Insektivora"],
      answer: 2,
      explanation: "Herbivora adalah hewan pemakan tumbuhan, seperti sapi, kelinci, dan kambing."
    },
    {
      id: "3.2",
      topic: "Pengenalan Fauna & Habitat",
      level: "Mudah",
      points: 1,
      question: "Hewan pemakan daging dan tumbuhan sekaligus disebut...",
      options: ["Herbivora", "Karnivora", "Omnivora", "Dekomposer"],
      answer: 2,
      explanation: "Omnivora adalah hewan pemakan segala, baik tumbuhan maupun daging (contoh: ayam dan beruang)."
    },
    {
      id: "3.3",
      topic: "Pengenalan Fauna & Habitat",
      level: "Mudah",
      points: 1,
      question: "Manakah hewan khas Indonesia yang dilindungi karena terancam punah?",
      options: [
        "Kucing kampung",
        "Komodo dan Orangutan",
        "Merpati kota",
        "Ikan mas hias"
      ],
      answer: 1,
      explanation: "Komodo, Orangutan, Harimau Sumatra, dan Badak Bercula Satu adalah satwa endemik Indonesia yang dilindungi."
    },
    {
      id: "3.4",
      topic: "Pengenalan Fauna & Habitat",
      level: "Mudah",
      points: 1,
      question: "Burung hantu dan kelelawar aktif mencari makan pada malam hari. Mereka disebut hewan...",
      options: ["Diurnal", "Nokturnal", "Herbivora", "Amfibi"],
      answer: 1,
      explanation: "Hewan nokturnal aktif pada malam hari dan biasanya beristirahat pada siang hari."
    },
    {
      id: "3.5",
      topic: "Pengenalan Fauna & Habitat",
      level: "Mudah",
      points: 1,
      question: "Tempat tinggal alami suatu makhluk hidup disebut...",
      options: ["Habitat", "Migrasi", "Adaptasi", "Populasi"],
      answer: 0,
      explanation: "Habitat adalah lingkungan alami tempat makhluk hidup tinggal, tumbuh, dan berkembang biak."
    }
  ],

  // DECK 4 — Hijau — Sedang (+2 Eco-Points) — Rantai Makanan & Jaring Makanan
  4: [
    {
      id: "4.1",
      topic: "Rantai Makanan & Jaring Makanan",
      level: "Sedang",
      points: 2,
      question: "Dalam rantai makanan di sawah, posisi tumbuhan hijau selalu bertindak sebagai...",
      options: ["Konsumen I", "Konsumen puncak", "Produsen", "Pengurai"],
      answer: 2,
      explanation: "Tumbuhan hijau disebut produsen karena bisa membuat makanannya sendiri melalui fotosintesis."
    },
    {
      id: "4.2",
      topic: "Rantai Makanan & Jaring Makanan",
      level: "Sedang",
      points: 2,
      question: "Jika populasi katak di sawah menurun drastis, apa yang akan terjadi pada populasi belalang?",
      options: [
        "Populasi belalang ikut punah",
        "Populasi belalang akan bertambah banyak",
        "Belalang berubah menjadi produsen",
        "Tidak ada pengaruh sama sekali"
      ],
      answer: 1,
      explanation: "Karena katak adalah pemangsa belalang, berkurangnya katak membuat populasi belalang meningkat pesat."
    },
    {
      id: "4.3",
      topic: "Rantai Makanan & Jaring Makanan",
      level: "Sedang",
      points: 2,
      question: "Organisme yang menguraikan bangkai hewan dan tumbuhan mati kembali ke tanah disebut...",
      options: ["Produsen", "Herbivora", "Pengurai (Dekomposer)", "Konsumen I"],
      answer: 2,
      explanation: "Jamur dan bakteri adalah dekomposer yang menguraikan sisa makhluk hidup menjadi zat hara bagi tanah."
    },
    {
      id: "4.4",
      topic: "Rantai Makanan & Jaring Makanan",
      level: "Sedang",
      points: 2,
      question: "Urutkan rantai makanan sederhana ini dengan benar: Ular, Padi, Tikus, Elang!",
      options: [
        "Tikus → Padi → Elang → Ular",
        "Padi → Tikus → Ular → Elang",
        "Padi → Ular → Tikus → Elang",
        "Elang → Ular → Tikus → Padi"
      ],
      answer: 1,
      explanation: "Aliran energi dimulai dari produsen (Padi), dimakan Tikus, dimakan Ular, lalu dimakan Elang."
    },
    {
      id: "4.5",
      topic: "Rantai Makanan & Jaring Makanan",
      level: "Sedang",
      points: 2,
      question: "Mengapa komodo menduduki posisi konsumen puncak dalam rantai makanannya?",
      options: [
        "Karena komodo memakan tumbuhan",
        "Karena tidak ada hewan lain yang memangsanya",
        "Karena komodo hidup di dalam tanah",
        "Karena komodo adalah pengurai"
      ],
      answer: 1,
      explanation: "Konsumen puncak adalah predator paling atas di ekosistemnya yang tidak memiliki pemangsa alami."
    }
  ],

  // DECK 5 — Kuning — Sedang (+2 Eco-Points) — Pencemaran Air & Udara
  5: [
    {
      id: "5.1",
      topic: "Pencemaran Air & Udara",
      level: "Sedang",
      points: 2,
      question: "Manakah aktivitas manusia yang menyebabkan udara menjadi kotor dan berpolusi?",
      options: [
        "Menanam pohon di taman",
        "Asap kendaraan bermotor dan membakar sampah",
        "Bersepeda ke sekolah",
        "Menyiram tanaman di pagi hari"
      ],
      answer: 1,
      explanation: "Asap kendaraan, asap pabrik, dan pembakaran sampah melepaskan gas serta partikel berbahaya ke udara."
    },
    {
      id: "5.2",
      topic: "Pencemaran Air & Udara",
      level: "Sedang",
      points: 2,
      question: "Apa dampak buruk jika air sungai tercemar limbah detergen atau kimia industri?",
      options: [
        "Air menjadi lebih jernih",
        "Ikan dan tumbuhan air bisa mati serta air tidak layak pakai",
        "Populasi ikan bertambah dua kali lipat",
        "Hujan tidak akan turun lagi"
      ],
      answer: 1,
      explanation: "Zat kimia beracun merusak kualitas air sehingga membahayakan ikan, tumbuhan air, dan kesehatan manusia."
    },
    {
      id: "5.3",
      topic: "Pencemaran Air & Udara",
      level: "Sedang",
      points: 2,
      question: "Istilah untuk masuknya zat berbahaya atau limbah ke dalam lingkungan disebut...",
      options: ["Reboisasi", "Pencemaran (Polusi)", "Konservasi", "Daur ulang"],
      answer: 1,
      explanation: "Pencemaran atau polusi terjadi saat zat berbahaya masuk dan merusak keseimbangan lingkungan."
    },
    {
      id: "5.4",
      topic: "Pencemaran Air & Udara",
      level: "Sedang",
      points: 2,
      question: "Hujan yang mengandung zat asam akibat polusi udara berat disebut...",
      options: ["Hujan Es", "Hujan Asam", "Hujan Buatan", "Hujan Tropis"],
      answer: 1,
      explanation: "Gas polutan dari pabrik dan kendaraan bereaksi dengan uap air di atmosfer membentuk hujan asam."
    },
    {
      id: "5.5",
      topic: "Pencemaran Air & Udara",
      level: "Sedang",
      points: 2,
      question: "Mengapa kita tidak boleh membuang minyak goreng bekas (jelantah) langsung ke wastafel?",
      options: [
        "Karena bisa menyumbat pipa dan mencemari saluran air/tanah",
        "Karena membuat wastafel menjadi wangi",
        "Karena minyak bisa berubah menjadi es",
        "Karena wastafel akan berkarat dalam semalam"
      ],
      answer: 0,
      explanation: "Minyak jelantah yang dingin akan mengeras, menyumbat pipa, serta mencemari air dan tanah."
    }
  ],

  // DECK 6 — Merah — Sedang (+2 Eco-Points) — Daur Air & Cuaca
  6: [
    {
      id: "6.1",
      topic: "Daur Air & Cuaca",
      level: "Sedang",
      points: 2,
      question: "Proses penguapan air laut menjadi uap air karena panas matahari dalam daur air disebut...",
      options: ["Kondensasi", "Evaporasi", "Presipitasi", "Infiltrasi"],
      answer: 1,
      explanation: "Evaporasi adalah tahap penguapan air dari laut, sungai, atau danau akibat panas matahari."
    },
    {
      id: "6.2",
      topic: "Daur Air & Cuaca",
      level: "Sedang",
      points: 2,
      question: "Apa nama ilmiah untuk titik-titik air yang jatuh dari awan ke bumi (hujan)?",
      options: ["Evaporasi", "Presipitasi", "Kondensasi", "Fotosintesis"],
      answer: 1,
      explanation: "Presipitasi terjadi ketika awan sudah jenuh air sehingga jatuh ke permukaan bumi sebagai hujan."
    },
    {
      id: "6.3",
      topic: "Daur Air & Cuaca",
      level: "Sedang",
      points: 2,
      question: "Mengapa tanah yang gundul tanpa pohon tidak bisa menyerap air hujan dengan baik?",
      options: [
        "Karena tidak ada akar pohon yang menahan dan menyerap air",
        "Karena tanah gundul selalu tertutup es",
        "Karena sinar matahari terlalu redup",
        "Karena air hujan langsung membeku"
      ],
      answer: 0,
      explanation: "Akar pohon membantu memecah tanah sehingga air hujan mudah meresap dan tersimpan sebagai air tanah."
    },
    {
      id: "6.4",
      topic: "Daur Air & Cuaca",
      level: "Sedang",
      points: 2,
      question: "Perubahan wujud dari uap air menjadi titik-titik air pembentuk awan disebut...",
      options: ["Evaporasi", "Kondensasi", "Presipitasi", "Abrasi"],
      answer: 1,
      explanation: "Kondensasi (pengembunan) terjadi saat uap air naik ke udara dingin dan membentuk awan."
    },
    {
      id: "6.5",
      topic: "Daur Air & Cuaca",
      level: "Sedang",
      points: 2,
      question: "Manakah cara yang benar untuk menghemat penggunaan air bersih di rumah?",
      options: [
        "Membiarkan keran menyala saat gosok gigi",
        "Mematikan keran saat gosok gigi",
        "Menyiram halaman setiap satu jam sekali",
        "Mandi berendam setiap hari dengan air penuh"
      ],
      answer: 1,
      explanation: "Mematikan keran saat menggosok gigi dan memanfaatkan air bekas cucian beras bisa menghemat banyak air bersih."
    }
  ],

  // DECK 7 — Hijau — Sedang (+2 Eco-Points) — Ekosistem Khusus (Pesisir & Hutan)
  7: [
    {
      id: "7.1",
      topic: "Ekosistem Khusus (Pesisir & Hutan)",
      level: "Sedang",
      points: 2,
      question: "Tumbuhan bakau di tepi pantai berfungsi mencegah pengikisan tanah oleh ombak yang disebut...",
      options: ["Erupsi", "Abrasi", "Evaporasi", "Polusi"],
      answer: 1,
      explanation: "Hutan bakau (mangrove) meredam ombak sehingga mencegah abrasi di garis pantai."
    },
    {
      id: "7.2",
      topic: "Ekosistem Khusus (Pesisir & Hutan)",
      level: "Sedang",
      points: 2,
      question: "Hutan yang dijuluki paru-paru dunia karena menghasilkan oksigen sangat besar adalah...",
      options: ["Hutan Pinus", "Hutan Hujan Tropis", "Sabana", "Tundra"],
      answer: 1,
      explanation: "Hutan hujan tropis menyimpan keanekaragaman hayati tinggi dan menyerap karbon dioksida dalam jumlah besar."
    },
    {
      id: "7.3",
      topic: "Ekosistem Khusus (Pesisir & Hutan)",
      level: "Sedang",
      points: 2,
      question: "Mengapa terumbu karang di laut sangat penting bagi kehidupan ikan-ikan kecil?",
      options: [
        "Sebagai tempat bersembunyi, berkembang biak, dan mencari makan",
        "Sebagai penghasil asap laut",
        "Untuk mengeringkan air laut",
        "Sebagai pemangsa utama paus"
      ],
      answer: 0,
      explanation: "Terumbu karang adalah habitat penting tempat ikan kecil berlindung, mencari makan, dan bertelur."
    },
    {
      id: "7.4",
      topic: "Ekosistem Khusus (Pesisir & Hutan)",
      level: "Sedang",
      points: 2,
      question: "Apa bahaya utama penebangan hutan di daerah pegunungan saat musim hujan?",
      options: [
        "Bencana tanah longsor",
        "Angin topan salju",
        "Kekeringan laut",
        "Gempa tektonik"
      ],
      answer: 0,
      explanation: "Tanpa akar pohon penahan tanah, lereng pegunungan yang diguyur hujan deras sangat rawan longsor."
    },
    {
      id: "7.5",
      topic: "Ekosistem Khusus (Pesisir & Hutan)",
      level: "Sedang",
      points: 2,
      question: "Apa akibatnya jika nelayan menangkap ikan menggunakan bom ikan?",
      options: [
        "Terumbu karang menjadi lebih indah",
        "Merusak terumbu karang dan membunuh benih ikan kecil",
        "Air laut menjadi lebih asin",
        "Jumlah ikan meningkat drastis"
      ],
      answer: 1,
      explanation: "Bom ikan menghancurkan ekosistem terumbu karang dan membunuh ikan kecil yang belum siap tangkap."
    }
  ],

  // DECK 8 — Kuning — Tinggi (+3 Eco-Points) — Isu Lingkungan Global & Iklim
  8: [
    {
      id: "8.1",
      topic: "Isu Lingkungan Global & Iklim",
      level: "Tinggi",
      points: 3,
      question: "Fenomena meningkatnya suhu rata-rata permukaan bumi secara global disebut...",
      options: ["Abrasi", "Pemanasan Global (Global Warming)", "Kondensasi", "Reboisasi"],
      answer: 1,
      explanation: "Pemanasan global terjadi akibat meningkatnya gas rumah kaca yang memerangkap panas di atmosfer bumi."
    },
    {
      id: "8.2",
      topic: "Isu Lingkungan Global & Iklim",
      level: "Tinggi",
      points: 3,
      question: "Salah satu dampak pemanasan global terhadap wilayah kutub bumi adalah...",
      options: [
        "Es kutub makin tebal setiap hari",
        "Es kutub mencair dan permukaan air laut naik",
        "Hutan hujan tumbuh di seluruh kutub",
        "Lautan di kutub mengering total"
      ],
      answer: 1,
      explanation: "Suhu bumi yang naik mempercepat pencairan es di kutub sehingga permukaan air laut global ikut naik."
    },
    {
      id: "8.3",
      topic: "Isu Lingkungan Global & Iklim",
      level: "Tinggi",
      points: 3,
      question: "Gas CO₂ (karbon dioksida) yang berlebihan di atmosfer dapat memicu...",
      options: ["Efek Rumah Kaca", "Hujan Salju", "Gempa Bumi", "Gerhana Matahari"],
      answer: 0,
      explanation: "CO₂ berlebih memerangkap panas matahari di atmosfer bumi sehingga memicu efek rumah kaca."
    },
    {
      id: "8.4",
      topic: "Isu Lingkungan Global & Iklim",
      level: "Tinggi",
      points: 3,
      question: "Mengapa sampah plastik membutuhkan waktu ratusan tahun untuk terurai di alam?",
      options: [
        "Karena plastik terbuat dari daun kering",
        "Karena terbuat dari bahan sintetis yang sulit diuraikan mikroorganisme",
        "Karena plastik selalu disimpan di dalam kulkas",
        "Karena plastik mengandung terlalu banyak air"
      ],
      answer: 1,
      explanation: "Struktur kimia sintetis pada plastik sangat sulit dipecah oleh bakteri dan jamur pengurai di alam."
    },
    {
      id: "8.5",
      topic: "Isu Lingkungan Global & Iklim",
      level: "Tinggi",
      points: 3,
      question: "Apa bahaya mikroplastik jika ikut masuk ke dalam rantai makanan laut?",
      options: [
        "Membuat ikan berenang lebih cepat",
        "Racunnya termakan ikan lalu akhirnya masuk ke tubuh manusia",
        "Membersihkan perut ikan dari parasit",
        "Mengubah air laut menjadi tawar"
      ],
      answer: 1,
      explanation: "Mikroplastik yang tertelan ikan membawa zat berbahaya yang dapat berpindah ke manusia saat ikan dikonsumsi."
    }
  ],

  // DECK 9 — Merah — Tinggi (+3 Eco-Points) — Energi Terbarukan & Teknologi Hijau
  9: [
    {
      id: "9.1",
      topic: "Energi Terbarukan & Teknologi Hijau",
      level: "Tinggi",
      points: 3,
      question: "Manakah yang termasuk sumber energi alternatif ramah lingkungan dan tidak akan habis?",
      options: [
        "Batu bara dan minyak bumi",
        "Matahari, angin, dan air",
        "Bensin dan solar",
        "Gas LPG dan plastik"
      ],
      answer: 1,
      explanation: "Energi surya, angin, air, dan panas bumi adalah energi terbarukan yang bersih dan melimpah."
    },
    {
      id: "9.2",
      topic: "Energi Terbarukan & Teknologi Hijau",
      level: "Tinggi",
      points: 3,
      question: "Alat untuk mengubah sinar matahari langsung menjadi energi listrik disebut...",
      options: ["Turbin Angin", "Panel Surya (Sel Surya)", "Generator Bensin", "Transformator"],
      answer: 1,
      explanation: "Panel surya menangkap energi cahaya matahari dan mengubahnya menjadi listrik bersih."
    },
    {
      id: "9.3",
      topic: "Energi Terbarukan & Teknologi Hijau",
      level: "Tinggi",
      points: 3,
      question: "Mengapa BBM dan batu bara disebut energi tidak terbarukan?",
      options: [
        "Karena jumlahnya terbatas dan butuh jutaan tahun untuk terbentuk",
        "Karena hanya bisa dipakai saat malam hari",
        "Karena harganya selalu gratis",
        "Karena bisa tumbuh di pohon setiap tahun"
      ],
      answer: 0,
      explanation: "Bahan bakar fosil berasal dari sisa organisme purba jutaan tahun lalu sehingga jumlahnya terbatas."
    },
    {
      id: "9.4",
      topic: "Energi Terbarukan & Teknologi Hijau",
      level: "Tinggi",
      points: 3,
      question: "Pembangkit listrik yang memanfaatkan dorongan aliran air deras dari waduk disebut...",
      options: ["PLTU", "PLTA (Pembangkit Listrik Tenaga Air)", "PLTG", "PLTD"],
      answer: 1,
      explanation: "PLTA memanfaatkan energi gerak air untuk memutar turbin dan menghasilkan listrik."
    },
    {
      id: "9.5",
      topic: "Energi Terbarukan & Teknologi Hijau",
      level: "Tinggi",
      points: 3,
      question: "Salah satu keuntungan menggunakan kendaraan listrik dibanding kendaraan bensin adalah...",
      options: [
        "Menghasilkan asap lebih hitam",
        "Tidak menghasilkan asap emisi/polusi udara langsung",
        "Membutuhkan batu bara di dalam tangki",
        "Membuat suara jalanan jauh lebih bising"
      ],
      answer: 1,
      explanation: "Kendaraan listrik tidak memiliki knalpot emisi sehingga membantu menekan polusi udara di perkotaan."
    }
  ],

  // DECK 10 — Hijau — Tinggi (+3 Eco-Points) — Konsep 3R & Aksi Nyata Konservasi
  10: [
    {
      id: "10.1",
      topic: "Konsep 3R & Aksi Nyata Konservasi",
      level: "Tinggi",
      points: 3,
      question: "Dalam prinsip 3R, mengolah sampah plastik bekas menjadi pot tanaman dinamakan...",
      options: ["Reduce", "Reuse", "Recycle (Daur Ulang)", "Replace"],
      answer: 2,
      explanation: "Recycle adalah proses mengolah kembali barang bekas menjadi produk baru yang bermanfaat."
    },
    {
      id: "10.2",
      topic: "Konsep 3R & Aksi Nyata Konservasi",
      level: "Tinggi",
      points: 3,
      question: "Apa arti dari istilah Reduce dalam pengelolaan sampah lingkungan?",
      options: [
        "Mengurangi penggunaan barang yang berpotensi menjadi sampah",
        "Membakar seluruh sampah di halaman rumah",
        "Menimbun plastik di dalam sungai",
        "Membeli lebih banyak kemasan sekali pakai"
      ],
      answer: 0,
      explanation: "Reduce berarti mengurangi sampah dari sumbernya, misalnya membawa tas belanja sendiri."
    },
    {
      id: "10.3",
      topic: "Konsep 3R & Aksi Nyata Konservasi",
      level: "Tinggi",
      points: 3,
      question: "Menggunakan kembali botol kaca bekas sirup untuk tempat air minum dingin adalah contoh...",
      options: ["Reduce", "Reuse (Penggunaan Kembali)", "Recycle", "Polusi"],
      answer: 1,
      explanation: "Reuse adalah memakai ulang benda yang masih layak tanpa mengubah bentuk dasarnya."
    },
    {
      id: "10.4",
      topic: "Konsep 3R & Aksi Nyata Konservasi",
      level: "Tinggi",
      points: 3,
      question: "Penanaman kembali hutan yang gundul atau lahan yang telah ditebang pohonnya dinamakan...",
      options: ["Abrasi", "Reboisasi", "Erosi", "Evaporasi"],
      answer: 1,
      explanation: "Reboisasi membantu memulihkan fungsi hutan sebagai penyerap air dan penghasil oksigen."
    },
    {
      id: "10.5",
      topic: "Konsep 3R & Aksi Nyata Konservasi",
      level: "Tinggi",
      points: 3,
      question: "Manakah aksi nyata anak SD di sekolah untuk menghemat energi listrik?",
      options: [
        "Menyalakan semua lampu saat siang hari yang terang",
        "Mematikan lampu dan kipas angin kelas saat tidak digunakan",
        "Membiarkan kipas menyala setelah jam pulang sekolah",
        "Membuka pintu kulkas terus-menerus"
      ],
      answer: 1,
      explanation: "Mematikan lampu dan kipas angin saat kelas kosong adalah langkah sederhana tapi berdampak besar untuk hemat energi."
    }
  ]
};