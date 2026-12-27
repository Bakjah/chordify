package com.chordify.config;

import com.chordify.dto.LyricLine;
import com.chordify.model.Artist;
import com.chordify.model.Genre;
import com.chordify.model.Song;
import com.chordify.model.SongStatus;
import com.chordify.model.User;
import com.chordify.repository.ArtistRepository;
import com.chordify.repository.GenreRepository;
import com.chordify.repository.SongRepository;
import com.chordify.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Seeder isi library: artis, genre, dan lagu contoh.
 *
 * <p>Datanya sama dengan yang dulu dipakai di frontend sebagai data statis, jadi
 * tampilan aplikasi tidak berubah saat backend mulai menyuap data asli.
 * Seeder ini idempoten: lagu hanya dibuat kalau judul dan artisnya belum ada.
 */
@Component
@Order(2)
public class ContentSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(ContentSeeder.class);

    /**
     * Satu lagu contoh.
     *
     * @param contributorEmail email akun kontributor; null berarti lagu tanpa kontributor
     */
    private record SeedSong(String title, String artist, String genre, String key,
                            String difficulty, String artwork, Integer capo,
                            String contributorEmail, List<LyricLine> lyrics) { }

    /** Artis yang jadi kontributor di data contoh. */
    private static final String CONTRIBUTOR_DEFAULT = "user@mail.com";
    private static final String CONTRIBUTOR_DIMAS = "dimas@mail.com";
    private static final String CONTRIBUTOR_NADYA = "nadya@mail.com";
    private static final String CONTRIBUTOR_VERIFIED = "team@noah.id";

    private static final List<SeedSong> SEED_SONGS = List.of(
            new SeedSong("Separuh Aku", "NOAH", "Pop", "G Major", "Easy", "#315a52", 0,
                    CONTRIBUTOR_DEFAULT,
                    List.of(
                            new LyricLine("G", "Dan terjadi lagi"),
                            new LyricLine("D/F#", "Kisah lama yang terulang kembali"),
                            new LyricLine("Em7", "Kau terluka lagi"),
                            new LyricLine("Cadd9", "Dari cinta rumit yang kau jalani"),
                            new LyricLine("G", "Aku ingin kau merasa"),
                            new LyricLine("D/F#", "Kamu mengerti aku mengerti"),
                            new LyricLine("Em7", "Kau tak sendiri"),
                            new LyricLine("Cadd9", "Hadapi dunia ini"))),
            new SeedSong("Dan", "Sheila On 7", "Pop Rock", "C Major", "Easy", "#6b3d3d", 0,
                    CONTRIBUTOR_DIMAS, progression(
                            section("Intro", "C G Am Em F C Dm G"),
                            section("Verse", "C G Am Em F C Dm G"),
                            section("Pre-Chorus", "F G Em Am Dm G"),
                            section("Chorus", "C G Am Em F G C"),
                            section("Outro", "F G C"))),
            new SeedSong("Kangen", "Dewa 19", "Rock", "D Major", "Intermediate", "#3e4f72", 2,
                    CONTRIBUTOR_VERIFIED, progression(
                            section("Intro", "D A Bm F#m G D Em A"),
                            section("Verse", "D A Bm F#m G D Em A"),
                            section("Pre-Chorus", "G A F#m Bm"),
                            section("Chorus", "G A F#m Bm Em A D"),
                            section("Outro", "G A D"))),
            new SeedSong("Komang", "Raim Laode", "Pop", "G Major", "Beginner", "#745d36", 0,
                    CONTRIBUTOR_NADYA, progression(
                            section("Intro", "G D Em C"),
                            section("Verse", "G D Em Bm C G Am D"),
                            section("Chorus", "C D Bm Em Am D G"),
                            section("Outro", "C D G"))),
            new SeedSong("Sempurna", "Andra and The Backbone", "Pop Rock", "A Major", "Intermediate", "#745d36", 0,
                    CONTRIBUTOR_DIMAS, progression(
                            section("Intro", "A E F#m D"),
                            section("Verse", "A E F#m C#m D A Bm E"),
                            section("Chorus", "D E C#m F#m Bm E A"),
                            section("Outro", "D E A"))),
            new SeedSong("Evaluasi", "Hindia", "Indie", "B Minor", "Intermediate", "#3e4f72", 0,
                    CONTRIBUTOR_NADYA, progression(
                            section("Intro", "Bm G D A"),
                            section("Verse", "Bm G D A"),
                            section("Chorus", "G A F#m Bm Em A"),
                            section("Outro", "Bm G D A"))),
            new SeedSong("Rumah Ke Rumah", "Hindia", "Indie", "E Major", "Easy", "#6b3d3d", 0,
                    CONTRIBUTOR_DEFAULT, progression(
                            section("Intro", "E B C#m A"),
                            section("Verse", "E B C#m G#m A E F#m B"),
                            section("Chorus", "A B G#m C#m A B E"),
                            section("Outro", "A B E"))),
            new SeedSong("Akad", "Payung Teduh", "Acoustic", "C Major", "Beginner", "#315a52", 0,
                    CONTRIBUTOR_DIMAS, progression(
                            section("Intro", "C Em Am F"),
                            section("Verse", "C Em Am F Dm G"),
                            section("Chorus", "F G Em Am Dm G C"),
                            section("Outro", "F G C"))),
            new SeedSong("Yang Terdalam", "NOAH", "Pop", "B Major", "Easy", "#315a52", 2,
                    CONTRIBUTOR_VERIFIED, progression(
                            section("Intro", "A D E A"),
                            section("Verse", "A D E A"),
                            section("Chorus", "A D E A"),
                            section("Bridge", "F#m D E A"),
                            section("Outro", "A D E A"))),
            new SeedSong("Menghapus Jejakmu", "NOAH", "Pop Rock", "C Major", "Easy", "#3e4f72", 0,
                    CONTRIBUTOR_VERIFIED, progression(
                            section("Intro", "C Dm Am G"),
                            section("Verse", "C Dm Am G"),
                            section("Pre-Chorus", "F G Am G"),
                            section("Chorus", "C Dm Am G"),
                            section("Outro", "C Dm Am G"))),
            new SeedSong("Bintang Di Surga", "NOAH", "Rock", "E Minor", "Intermediate", "#4c3b63", 0,
                    CONTRIBUTOR_VERIFIED, progression(
                            section("Intro", "Em C G D"),
                            section("Verse", "Em C G D"),
                            section("Chorus", "C G D Em"),
                            section("Bridge", "Am Em B7 Em"),
                            section("Outro", "Em C G D"))),
            new SeedSong("Anugerah Terindah Yang Pernah Kumiliki", "Sheila On 7", "Acoustic", "G Major", "Beginner", "#745d36", 0,
                    CONTRIBUTOR_DIMAS, progression(
                            section("Intro", "G C G C"),
                            section("Verse", "G C G C"),
                            section("Chorus", "G C G C"),
                            section("Outro", "G C G"))),
            new SeedSong("Sephia", "Sheila On 7", "Pop Rock", "E Minor", "Easy", "#6b3d3d", 0,
                    CONTRIBUTOR_DIMAS, progression(
                            section("Intro", "Em D C B7"),
                            section("Verse", "Em B7 Em D C B7"),
                            section("Pre-Chorus", "Am Em C B7"),
                            section("Chorus", "G D Em Bm C G Am D"),
                            section("Outro", "Em D C B7 Em"))),
            new SeedSong("Pupus", "Dewa 19", "Rock", "G Major", "Intermediate", "#3e4f72", 0,
                    CONTRIBUTOR_NADYA, progression(
                            section("Intro", "G D/F# Em Bm C G Am D"),
                            section("Verse", "G D/F# Em Bm C G Am D"),
                            section("Pre-Chorus", "C D Bm Em Am D"),
                            section("Chorus", "G D/F# Em D C G Am D"),
                            section("Outro", "C Cm G"))),
            new SeedSong("Risalah Hati", "Dewa 19", "Rock", "A Minor", "Intermediate", "#4c3b63", 0,
                    CONTRIBUTOR_DEFAULT, progression(
                            section("Intro", "Am Em F G"),
                            section("Verse", "Am Em F G"),
                            section("Chorus", "F G Em Am Dm G C"),
                            section("Bridge", "Dm Em F G"),
                            section("Outro", "Am Em F G Am"))),
            new SeedSong("Hati-Hati di Jalan", "Tulus", "Pop", "F Major", "Easy", "#315a52", 0,
                    CONTRIBUTOR_NADYA, progression(
                            section("Intro", "F C/E Dm C Bb Am Gm C"),
                            section("Verse", "F C/E Dm C Bb Am Gm C"),
                            section("Chorus", "Bb C Am Dm Gm C F"),
                            section("Outro", "Bb C F"))),
            new SeedSong("Monokrom", "Tulus", "Pop", "C Major", "Easy", "#525252", 0,
                    CONTRIBUTOR_NADYA, progression(
                            section("Intro", "C F C F"),
                            section("Verse", "C Em Am G F Em Dm G"),
                            section("Chorus", "F G Em Am Dm G C"),
                            section("Outro", "F G C"))),
            new SeedSong("Manusia Kuat", "Tulus", "Pop", "G Major", "Beginner", "#745d36", 0,
                    CONTRIBUTOR_DEFAULT, progression(
                            section("Intro", "G D Em C"),
                            section("Verse", "G D Em C G D C"),
                            section("Chorus", "G D Em C G D C"),
                            section("Outro", "G D C G"))),
            new SeedSong("Bertaut", "Nadin Amizah", "Indie", "G Major", "Easy", "#6b3d3d", 0,
                    CONTRIBUTOR_NADYA, progression(
                            section("Intro", "G C G C"),
                            section("Verse", "G D/F# Em C G D"),
                            section("Chorus", "C G D Em C D G"),
                            section("Outro", "C D G"))),
            new SeedSong("Secukupnya", "Hindia", "Indie", "D Major", "Easy", "#3e4f72", 0,
                    CONTRIBUTOR_DEFAULT, progression(
                            section("Intro", "D G Bm A"),
                            section("Verse", "D G Bm A"),
                            section("Chorus", "G A D Bm G A D"),
                            section("Outro", "D G Bm A D"))),
            new SeedSong("Mungkin Nanti", "Peterpan", "Pop Rock", "C Major", "Beginner", "#315a52", 0,
                    CONTRIBUTOR_VERIFIED, progression(
                            section("Intro", "C Em F G"),
                            section("Verse", "C Em F G"),
                            section("Pre-Chorus", "Am Em F G"),
                            section("Chorus", "C Em F G"),
                            section("Outro", "C Em F G C"))),
            new SeedSong("Zona Nyaman", "Fourtwnty", "Acoustic", "C Major", "Easy", "#745d36", 0,
                    CONTRIBUTOR_DIMAS, progression(
                            section("Intro", "C G Am Em F C Dm G"),
                            section("Verse", "C G Am Em F C Dm G"),
                            section("Chorus", "F G Em Am Dm G C"),
                            section("Outro", "F G C"))),
            new SeedSong("Sial", "Mahalini", "Pop", "C Major", "Easy", "#4c3b63", 0,
                    CONTRIBUTOR_NADYA, progression(
                            section("Intro", "F G Em Am Dm G C"),
                            section("Verse", "C Em Am G F Em Dm G"),
                            section("Chorus", "F G Em Am Dm G C"),
                            section("Bridge", "Dm Em F G"),
                            section("Outro", "F G C"))),
            new SeedSong("Runtuh", "Feby Putri ft. Fiersa Besari", "Alternative", "G Major", "Beginner", "#315a52", 0,
                    CONTRIBUTOR_DEFAULT, progression(
                            section("Intro", "G Cmaj7 Em D"),
                            section("Verse", "G Cmaj7 Em D"),
                            section("Pre-Chorus", "Am Bm C D"),
                            section("Chorus", "C D Bm Em Am D G"),
                            section("Outro", "C D G"))),
            new SeedSong("Laskar Pelangi", "Nidji", "Pop Rock", "G Major", "Beginner", "#745d36", 0,
                    CONTRIBUTOR_DIMAS, progression(
                            section("Intro", "G C G C"),
                            section("Verse", "G C Em D"),
                            section("Chorus", "G D Em C G D C"),
                            section("Outro", "G C G"))),
            new SeedSong("Bento", "Iwan Fals", "Rock", "E Major", "Easy", "#6b3d3d", 0,
                    CONTRIBUTOR_DEFAULT, progression(
                            section("Intro", "E A B E"),
                            section("Verse", "E A B E"),
                            section("Chorus", "A E B E"),
                            section("Outro", "E A B E"))),
            new SeedSong("Kemesraan", "Iwan Fals", "Acoustic", "C Major", "Beginner", "#315a52", 0,
                    CONTRIBUTOR_DIMAS, progression(
                            section("Intro", "C F G C"),
                            section("Verse", "C F G C Am Dm G C"),
                            section("Chorus", "F G Em Am Dm G C"),
                            section("Outro", "F G C"))),
            new SeedSong("Celengan Rindu", "Fiersa Besari", "Indie", "D Major", "Beginner", "#3e4f72", 0,
                    CONTRIBUTOR_NADYA, progression(
                            section("Intro", "D G A D"),
                            section("Verse", "D F#m G A"),
                            section("Chorus", "G A F#m Bm Em A D"),
                            section("Outro", "G A D"))),
            // ---- Lagu demo orisinal (lirik + chord lengkap untuk demo transpose & capo) ----
            new SeedSong("Senja di Ujung Jalan", "Raka Pratama", "Acoustic", "G Major", "Beginner", "#315a52", 0,
                    CONTRIBUTOR_DIMAS, List.of(
                            new LyricLine("G", "Langit jingga turun perlahan di halaman"),
                            new LyricLine("D/F#", "Angin sore bawa pulang sisa kenangan"),
                            new LyricLine("Em7", "Langkah kecil menyusuri trotoar tua"),
                            new LyricLine("Cadd9", "Menunggu malam menyapa kita berdua"),
                            new LyricLine("G", "Biar waktu berjalan pelan saja"),
                            new LyricLine("D", "Tak perlu tergesa mengejar cerita"),
                            new LyricLine("Em7", "Selama gitar masih berbunyi di tangan"),
                            new LyricLine("Cadd9", "Semua resah perlahan jadi tenang"))),
            new SeedSong("Kopi Hitam Pukul Dua", "Lampu Kamar", "Indie", "C Major", "Easy", "#6b3d3d", 0,
                    CONTRIBUTOR_NADYA, List.of(
                            new LyricLine("C", "Uap kopi naik di depan jendela"),
                            new LyricLine("Em", "Lampu jalan redup temani kepala"),
                            new LyricLine("Am", "Catatan kecil penuh coretan nada"),
                            new LyricLine("F", "Mencari kunci yang pas di dada"),
                            new LyricLine("F", "Kalau lelah duduklah sebentar di sini"),
                            new LyricLine("G", "Dengarkan hujan jatuh sampai pagi"),
                            new LyricLine("Em", "Esok hari kita mulai lagi"),
                            new LyricLine("Am", "Dengan cerita yang lebih berani"))),
            new SeedSong("Hujan di Bulan November", "Sore Kelabu", "Alternative", "E Minor", "Easy", "#3e4f72", 0,
                    CONTRIBUTOR_DEFAULT, List.of(
                            new LyricLine("Em", "Rintik hujan mengetuk atap rumah lama"),
                            new LyricLine("C", "Mengingatkan tawa yang sempat sederhana"),
                            new LyricLine("G", "Kita duduk di teras tanpa banyak kata"),
                            new LyricLine("D", "Cukup dengar petikan senar yang sama"),
                            new LyricLine("C", "Walau musim berganti begitu cepat"),
                            new LyricLine("D", "Jejak hangatmu masih tetap melekat"),
                            new LyricLine("Em", "Di setiap nada minor yang kupetik"),
                            new LyricLine("D", "Hujan reda tapi rindu tak terusik"))),
            new SeedSong("Pulang Sebelum Gelap", "Nusa Akustik", "Acoustic", "D Major", "Beginner", "#745d36", 2,
                    CONTRIBUTOR_DIMAS, List.of(
                            new LyricLine("D", "Kereta sore melaju meninggalkan kota"),
                            new LyricLine("A", "Sawah hijau terbentang sejauh mata"),
                            new LyricLine("Bm", "Ransel tua penuh cerita perjalanan"),
                            new LyricLine("G", "Kini waktunya kembali ke pelukan"),
                            new LyricLine("G", "Pulang sebelum gelap menutup jalan"),
                            new LyricLine("A", "Bawa pulang semua yang pernah kucari"),
                            new LyricLine("F#m", "Tak ada tempat sehangat ruang makan"),
                            new LyricLine("Bm", "Tempat semua lelah berhenti sendiri"))),
            new SeedSong("Lampu Kota Tengah Malam", "Garis Timur", "Pop Rock", "A Major", "Intermediate", "#4c3b63", 0,
                    CONTRIBUTOR_VERIFIED, List.of(
                            new LyricLine("A", "Jalanan lengang berkilau habis hujan"),
                            new LyricLine("E", "Lampu merah berkedip di persimpangan"),
                            new LyricLine("F#m", "Radio memutar lagu lama kesukaan"),
                            new LyricLine("D", "Kita bernyanyi kencang tanpa beban"),
                            new LyricLine("D", "Biar malam ini milik kita berdua"),
                            new LyricLine("E", "Lupakan sejenak semua rencana"),
                            new LyricLine("C#m", "Langit luas jadi saksi tawa kita"),
                            new LyricLine("F#m", "Sampai fajar datang menyapa dunia"))),
            new SeedSong("Jarak dan Pesan Singkat", "Aruna", "Pop", "G Major", "Easy", "#315a52", 0,
                    CONTRIBUTOR_NADYA, List.of(
                            new LyricLine("G", "Layar menyala di sudut meja belajar"),
                            new LyricLine("D", "Satu pesan singkat buat hati berdebar"),
                            new LyricLine("Em", "Walau terpisah dua kota berbeda"),
                            new LyricLine("C", "Suaramu tetap terasa dekat saja"),
                            new LyricLine("C", "Kita simpan rindu dalam doa malam"),
                            new LyricLine("D", "Menghitung hari sampai bisa bertemu"),
                            new LyricLine("Bm", "Tak perlu janji yang terlalu dalam"),
                            new LyricLine("Em", "Cukup tetap pulang ke arah yang satu"))),
            new SeedSong("Langkah Kecil Menuju Pagi", "Bintang Utara", "Pop", "C Major", "Beginner", "#3e4f72", 0,
                    CONTRIBUTOR_DEFAULT, List.of(
                            new LyricLine("C", "Belum semua mimpi terwujud hari ini"),
                            new LyricLine("G", "Tapi kita masih berdiri di sini"),
                            new LyricLine("Am", "Tarik napas panjang dan lihat ke depan"),
                            new LyricLine("F", "Setiap jatuh adalah pelajaran"),
                            new LyricLine("F", "Langkah kecil tetap membawamu pergi"),
                            new LyricLine("G", "Lebih jauh dari tempatmu kemarin"),
                            new LyricLine("Em", "Jangan takut pada gelap yang menanti"),
                            new LyricLine("Am", "Karena pagi selalu datang menjamin"))),
            new SeedSong("Senar Keenam yang Putus", "Studio Belakang", "Rock", "E Major", "Intermediate", "#6b3d3d", 0,
                    CONTRIBUTOR_VERIFIED, List.of(
                            new LyricLine("E", "Di ruang latihan sempit penuh kabel"),
                            new LyricLine("B", "Kita ulangi reff sampai suara serak"),
                            new LyricLine("C#m", "Senar keenam putus di tengah lagu"),
                            new LyricLine("A", "Tapi tawa kita malah makin keras"),
                            new LyricLine("A", "Mainkan saja dengan lima senar tersisa"),
                            new LyricLine("B", "Musik tak pernah butuh sempurna"),
                            new LyricLine("G#m", "Yang penting hati ikut bernyanyi"),
                            new LyricLine("C#m", "Sampai malam habis kita nikmati"))),
            new SeedSong("Di Bawah Pohon Beringin", "Taman Kota", "Acoustic", "F Major", "Easy", "#745d36", 0,
                    CONTRIBUTOR_DIMAS, List.of(
                            new LyricLine("F", "Siang terik berteduh di bangku kayu"),
                            new LyricLine("C", "Gitar pinjaman berputar dari tangan"),
                            new LyricLine("Dm", "Teman lama bercerita tentang waktu"),
                            new LyricLine("Bb", "Yang berlari tanpa pernah pamitan"),
                            new LyricLine("Bb", "Nyanyikan lagi lagu masa kuliah"),
                            new LyricLine("C", "Saat kantong tipis tapi hati meriah"),
                            new LyricLine("Am", "Meski nanti kita berpencar arah"),
                            new LyricLine("Dm", "Kenangan ini takkan pernah berubah"))),
            new SeedSong("Catatan Akhir Semester", "Ruang Kelas", "Pop Rock", "D Major", "Easy", "#4c3b63", 0,
                    CONTRIBUTOR_NADYA, List.of(
                            new LyricLine("D", "Tumpukan kertas berserakan di lantai"),
                            new LyricLine("A", "Jam dinding berdetak menuju subuh"),
                            new LyricLine("Bm", "Kopi ketiga mulai terasa hambar"),
                            new LyricLine("G", "Tapi semangat kita belum luruh"),
                            new LyricLine("G", "Satu langkah lagi menuju garis akhir"),
                            new LyricLine("A", "Semua lelah akan terbayar nanti"),
                            new LyricLine("F#m", "Kita rayakan dengan satu lagu"),
                            new LyricLine("Bm", "Di halaman kampus sebelum pergi"))),
            new SeedSong("Angin Pantai Selatan", "Langit Biru", "Indie", "A Minor", "Easy", "#315a52", 0,
                    CONTRIBUTOR_DEFAULT, List.of(
                            new LyricLine("Am", "Ombak memecah karang di kejauhan"),
                            new LyricLine("F", "Pasir hangat menyentuh telapak kaki"),
                            new LyricLine("C", "Semua bising kota tertinggal di belakang"),
                            new LyricLine("G", "Hanya deru laut yang menemani"),
                            new LyricLine("F", "Biarkan angin membawa semua resah"),
                            new LyricLine("G", "Menuju cakrawala yang tak bertepi"),
                            new LyricLine("Em", "Di sini kita belajar berhenti sejenak"),
                            new LyricLine("Am", "Mensyukuri napas di setiap hari"))),
            new SeedSong("Nada Sederhana Untukmu", "Kamar Nomor Empat", "Alternative", "G Major", "Beginner", "#525252", 3,
                    CONTRIBUTOR_NADYA, List.of(
                            new LyricLine("G", "Aku tak pandai merangkai kata indah"),
                            new LyricLine("Em", "Hanya empat chord yang kupelajari"),
                            new LyricLine("C", "Kupetik pelan di beranda rumah"),
                            new LyricLine("D", "Semoga sampai sebelum malam sunyi"),
                            new LyricLine("C", "Kalau harimu terasa terlalu berat"),
                            new LyricLine("D", "Putar saja nada sederhana ini"),
                            new LyricLine("Bm", "Ingat selalu ada tempat kembali"),
                            new LyricLine("Em", "Yang menerimamu sepenuh hati"))));

    /** Catatan di baris pertama lagu yang baru berisi progresi chord. */
    private static final String PROGRESSION_NOTE =
            "Progresi chord per bagian lagu. Lirik lengkap bisa ditambahkan lewat Edit Song.";

    /**
     * Satu bagian lagu (intro, verse, chorus, ...) beserta progresi chord-nya.
     * Chord ditulis inline dalam kurung siku supaya tetap bisa di-transpose di frontend.
     */
    private static LyricLine section(String label, String chords) {
        StringBuilder line = new StringBuilder(label).append("   ");
        for (String chord : chords.trim().split("\\s+")) {
            line.append('[').append(chord).append("]  ");
        }
        return new LyricLine("", line.toString().stripTrailing());
    }

    /** Menyusun bagian-bagian lagu, diawali satu baris catatan. */
    private static List<LyricLine> progression(LyricLine... sections) {
        List<LyricLine> lines = new java.util.ArrayList<>();
        lines.add(new LyricLine("", PROGRESSION_NOTE));
        lines.addAll(List.of(sections));
        return List.copyOf(lines);
    }

    private final SongRepository songRepository;
    private final ArtistRepository artistRepository;
    private final GenreRepository genreRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;
    private final boolean seedEnabled;

    public ContentSeeder(SongRepository songRepository,
                         ArtistRepository artistRepository,
                         GenreRepository genreRepository,
                         UserRepository userRepository,
                         ObjectMapper objectMapper,
                         @Value("${app.seed.enabled:true}") boolean seedEnabled) {
        this.songRepository = songRepository;
        this.artistRepository = artistRepository;
        this.genreRepository = genreRepository;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
        this.seedEnabled = seedEnabled;
    }

    /** Cover PNG bawaan untuk lagu seeder (disimpan di backend/uploads/covers/). */
    private static final List<String> SEED_COVERS = List.of(
            "/uploads/covers/seed-01.png",
            "/uploads/covers/seed-02.png",
            "/uploads/covers/seed-03.png",
            "/uploads/covers/seed-04.png",
            "/uploads/covers/seed-05.png",
            "/uploads/covers/seed-06.png",
            "/uploads/covers/seed-07.png",
            "/uploads/covers/seed-08.png",
            "/uploads/covers/seed-09.png",
            "/uploads/covers/seed-10.png");

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled) {
            return;
        }
        int created = 0;
        int filled = 0;
        for (int i = 0; i < SEED_SONGS.size(); i++) {
            SeedSong seed = SEED_SONGS.get(i);
            String defaultCover = SEED_COVERS.get(i % SEED_COVERS.size());
            Song existing = songRepository.findByTitleIgnoreCase(seed.title()).orElse(null);
            if (existing != null) {
                // Lagu contoh lama yang lirik atau cover-nya masih kosong ikut dilengkapi.
                boolean changed = false;
                String lyrics = existing.getLyrics();
                if ((lyrics == null || lyrics.isBlank()) && !seed.lyrics().isEmpty()) {
                    existing.setLyrics(writeLyrics(seed.lyrics()));
                    changed = true;
                }
                if (existing.getCoverPath() == null || existing.getCoverPath().isBlank()) {
                    existing.setCoverPath(defaultCover);
                    changed = true;
                }
                if (changed) {
                    songRepository.save(existing);
                    filled++;
                }
                continue;
            }
            Song song = buildSong(seed);
            song.setCoverPath(defaultCover);
            songRepository.save(song);
            created++;
        }
        log.info("Seeder isi library selesai: {} lagu baru dibuat, {} lagu dilengkapi.", created, filled);
    }

    /** Mengubah data seed menjadi objek lagu yang siap disimpan. */
    private Song buildSong(SeedSong seed) {
        Artist artist = resolveArtist(seed.artist(), seed.artwork());
        Genre genre = resolveGenre(seed.genre());
        Song song = new Song(seed.title(), artist, genre);
        song.setKeySignature(seed.key());
        song.setDifficulty(seed.difficulty());
        song.setArtworkColor(seed.artwork());
        song.setCapo(seed.capo() == null ? 0 : seed.capo());
        song.setLyrics(writeLyrics(seed.lyrics()));
        song.setStatus(SongStatus.PUBLISHED);
        song.setContributor(resolveContributor(seed.contributorEmail()));
        return song;
    }

    /** Artis dibuat kalau belum ada; warna artwork mengikuti lagu pertamanya. */
    private Artist resolveArtist(String name, String artwork) {
        return artistRepository.findByNameIgnoreCase(name)
                .orElseGet(() -> {
                    Artist artist = new Artist(name);
                    artist.setArtworkColor(artwork);
                    return artistRepository.save(artist);
                });
    }

    /** Genre dibuat kalau belum ada. */
    private Genre resolveGenre(String name) {
        return genreRepository.findByNameIgnoreCase(name)
                .orElseGet(() -> genreRepository.save(new Genre(name)));
    }

    /** Kontributor dicari berdasarkan email; kalau tidak ada, lagu tetap disimpan tanpa kontributor. */
    private User resolveContributor(String email) {
        if (email == null) {
            return null;
        }
        return userRepository.findByEmailIgnoreCase(email).orElse(null);
    }

    /** Lirik disimpan sebagai JSON array di dalam satu kolom teks. */
    private String writeLyrics(List<LyricLine> lyrics) {
        if (lyrics == null || lyrics.isEmpty()) {
            return null;
        }
        try {
            return objectMapper.writeValueAsString(lyrics);
        } catch (Exception ex) {
            log.warn("Gagal menulis lirik contoh: {}", ex.getMessage());
            return null;
        }
    }
}
