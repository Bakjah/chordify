package com.chordify.service;

import com.chordify.chord.Chord;
import com.chordify.chord.ChordInverter;
import com.chordify.chord.ChordProcessor;
import com.chordify.dto.ChordFinger;
import com.chordify.dto.ChordResponse;
import com.chordify.exception.ApiException;
import java.util.List;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

/**
 * Kamus chord: daftar simbol chord beserta diagram jarinya.
 *
 * <p>Kosakata chord (nada akar dan kualitas) diambil dari kelas domain
 * {@link Chord}, jadi daftar nama chord tidak ditulis dua kali.
 */
@Service
public class ChordService {

    /** Chord open yang paling sering dipakai — dipakai untuk filter "populer". */
    private static final List<String> POPULAR = List.of("C", "G", "D", "Am", "Em", "F", "Dm", "B7");

    /** Satu bentuk chord: simbol, nama, posisi, dan jari-jarinya. */
    private record Shape(String symbol, String name, int position, List<ChordFinger> fingers) {
    }

    private static final List<Shape> CATALOG = List.of(
            new Shape("C", "C Major", 1, List.of(
                    new ChordFinger(1, 3), new ChordFinger(2, 2),
                    new ChordFinger(3, 1), new ChordFinger(5, 1))),
            new Shape("G", "G Major", 1, List.of(
                    new ChordFinger(0, 3), new ChordFinger(1, 2),
                    new ChordFinger(4, 3), new ChordFinger(5, 3))),
            new Shape("D", "D Major", 1, List.of(
                    new ChordFinger(2, 3), new ChordFinger(3, 2),
                    new ChordFinger(4, 3), new ChordFinger(5, 2))),
            new Shape("Am", "A Minor", 1, List.of(
                    new ChordFinger(2, 2), new ChordFinger(3, 2), new ChordFinger(4, 1))),
            new Shape("Em", "E Minor", 1, List.of(
                    new ChordFinger(0, 2), new ChordFinger(1, 2))),
            new Shape("F", "F Major", 1, List.of(
                    new ChordFinger(0, 1), new ChordFinger(1, 3), new ChordFinger(2, 3),
                    new ChordFinger(3, 2), new ChordFinger(4, 1), new ChordFinger(5, 1))),
            new Shape("Dm", "D Minor", 1, List.of(
                    new ChordFinger(2, 3), new ChordFinger(3, 2),
                    new ChordFinger(4, 3), new ChordFinger(5, 1))),
            new Shape("F#m", "F Sharp Minor", 2, List.of(
                    new ChordFinger(0, 2), new ChordFinger(1, 4), new ChordFinger(2, 2),
                    new ChordFinger(3, 3), new ChordFinger(4, 2), new ChordFinger(5, 2))),
            new Shape("B7", "B Seven", 1, List.of(
                    new ChordFinger(1, 2), new ChordFinger(2, 1),
                    new ChordFinger(3, 2), new ChordFinger(5, 2))),
            new Shape("Cadd9", "C Add Nine", 1, List.of(
                    new ChordFinger(1, 3), new ChordFinger(2, 2), new ChordFinger(3, 3),
                    new ChordFinger(4, 3), new ChordFinger(5, 3))),
            new Shape("Dsus4", "D Sus Four", 1, List.of(
                    new ChordFinger(2, 3), new ChordFinger(3, 2),
                    new ChordFinger(4, 3), new ChordFinger(5, 3))),
            // ---- Major tambahan ----
            new Shape("E", "E Major", 1, List.of(
                    new ChordFinger(1, 2), new ChordFinger(2, 2), new ChordFinger(3, 1))),
            new Shape("A", "A Major", 1, List.of(
                    new ChordFinger(2, 2), new ChordFinger(3, 2), new ChordFinger(4, 2))),
            new Shape("B", "B Major", 2, List.of(
                    new ChordFinger(1, 1), new ChordFinger(2, 3), new ChordFinger(3, 3),
                    new ChordFinger(4, 3), new ChordFinger(5, 1))),
            // ---- Minor tambahan ----
            new Shape("Bm", "B Minor", 2, List.of(
                    new ChordFinger(1, 1), new ChordFinger(2, 3), new ChordFinger(3, 3),
                    new ChordFinger(4, 2), new ChordFinger(5, 1))),
            new Shape("C#m", "C Sharp Minor", 4, List.of(
                    new ChordFinger(1, 1), new ChordFinger(2, 3), new ChordFinger(3, 3),
                    new ChordFinger(4, 2), new ChordFinger(5, 1))),
            new Shape("G#m", "G Sharp Minor", 4, List.of(
                    new ChordFinger(0, 1), new ChordFinger(1, 3), new ChordFinger(2, 3),
                    new ChordFinger(3, 1), new ChordFinger(4, 1), new ChordFinger(5, 1))),
            // ---- Seventh ----
            new Shape("C7", "C Seven", 1, List.of(
                    new ChordFinger(1, 3), new ChordFinger(2, 2),
                    new ChordFinger(3, 3), new ChordFinger(4, 1))),
            new Shape("G7", "G Seven", 1, List.of(
                    new ChordFinger(0, 3), new ChordFinger(1, 2), new ChordFinger(5, 1))),
            new Shape("D7", "D Seven", 1, List.of(
                    new ChordFinger(3, 2), new ChordFinger(4, 1), new ChordFinger(5, 2))),
            new Shape("A7", "A Seven", 1, List.of(
                    new ChordFinger(2, 2), new ChordFinger(4, 2))),
            new Shape("E7", "E Seven", 1, List.of(
                    new ChordFinger(1, 2), new ChordFinger(3, 1))),
            new Shape("Am7", "A Minor Seven", 1, List.of(
                    new ChordFinger(2, 2), new ChordFinger(4, 1))),
            new Shape("Em7", "E Minor Seven", 1, List.of(
                    new ChordFinger(1, 2))),
            new Shape("Dm7", "D Minor Seven", 1, List.of(
                    new ChordFinger(3, 2), new ChordFinger(4, 1), new ChordFinger(5, 1))),
            new Shape("Cmaj7", "C Major Seven", 1, List.of(
                    new ChordFinger(1, 3), new ChordFinger(2, 2))),
            new Shape("Fmaj7", "F Major Seven", 1, List.of(
                    new ChordFinger(2, 3), new ChordFinger(3, 2), new ChordFinger(4, 1))),
            // ---- Suspended ----
            new Shape("Asus2", "A Sus Two", 1, List.of(
                    new ChordFinger(2, 2), new ChordFinger(3, 2))),
            new Shape("Asus4", "A Sus Four", 1, List.of(
                    new ChordFinger(2, 2), new ChordFinger(3, 2), new ChordFinger(4, 3))),
            new Shape("Dsus2", "D Sus Two", 1, List.of(
                    new ChordFinger(3, 2), new ChordFinger(4, 3))),
            new Shape("Esus4", "E Sus Four", 1, List.of(
                    new ChordFinger(1, 2), new ChordFinger(2, 2), new ChordFinger(3, 2))),
            // ---- Add9 ----
            new Shape("Gadd9", "G Add Nine", 1, List.of(
                    new ChordFinger(0, 3), new ChordFinger(1, 2),
                    new ChordFinger(3, 2), new ChordFinger(5, 3))),
            new Shape("Dadd9", "D Add Nine", 1, List.of(
                    new ChordFinger(3, 2), new ChordFinger(4, 3))),
            // ---- Diminished & augmented ----
            new Shape("Bdim", "B Diminished", 2, List.of(
                    new ChordFinger(1, 1), new ChordFinger(2, 2),
                    new ChordFinger(3, 3), new ChordFinger(4, 2))),
            new Shape("Caug", "C Augmented", 1, List.of(
                    new ChordFinger(1, 3), new ChordFinger(2, 2),
                    new ChordFinger(3, 1), new ChordFinger(4, 1))));

    private final ChordProcessor chordProcessor;

    /** Processor kedua dari abstract class yang sama: membalik urutan nada chord. */
    private final ChordProcessor chordInverter = new ChordInverter();

    public ChordService(ChordProcessor chordProcessor) {
        this.chordProcessor = chordProcessor;
    }

    /**
     * Daftar chord, boleh disaring dengan kata kunci dan kategori.
     *
     * @param query kata kunci pada simbol atau nama; null berarti semua
     * @param category kategori chord, atau {@code POPULAR}; null berarti semua
     */
    public List<ChordResponse> list(String query, String category) {
        String keyword = query == null ? "" : query.trim().toLowerCase();
        String filter = category == null ? "" : category.trim().toUpperCase();

        return CATALOG.stream()
                .map(this::toResponse)
                .filter(chord -> keyword.isEmpty()
                        || chord.symbol().toLowerCase().contains(keyword)
                        || chord.name().toLowerCase().contains(keyword))
                .filter(chord -> matchesCategory(chord, filter))
                .toList();
    }

    /** Satu chord berdasarkan simbolnya, misalnya {@code Am}. */
    public ChordResponse detail(String symbol) {
        return CATALOG.stream()
                .filter(shape -> shape.symbol().equalsIgnoreCase(symbol))
                .findFirst()
                .map(this::toResponse)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Chord tidak ditemukan: " + symbol));
    }

    /** Chord hasil geser dari simbol yang diberikan. */
    public ChordResponse transpose(String symbol, int semitones) {
        Chord parsed = Chord.parse(symbol);
        if (parsed == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Simbol chord tidak valid: " + symbol);
        }
        String shifted = chordProcessor.process(parsed, semitones);
        return new ChordResponse(
                id(shifted),
                shifted,
                shifted + " Chord",
                parsed.transpose(semitones).category(),
                parsed.getPosition(),
                List.of());
    }

    /**
     * Chord hasil pembalikan urutan nada.
     *
     * @param symbol simbol chord asal, misalnya {@code C}
     * @param degree tingkat inversi: 1 untuk nada ketiga ({@code C/E}), 2 untuk nada kelima ({@code C/G})
     */
    public ChordResponse invert(String symbol, int degree) {
        Chord parsed = Chord.parse(symbol);
        if (parsed == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Simbol chord tidak valid: " + symbol);
        }
        String inverted = chordInverter.process(parsed, degree);
        return new ChordResponse(
                id(inverted),
                inverted,
                inverted + " Chord",
                parsed.category(),
                parsed.getPosition(),
                List.of());
    }

    // ------------------------------------------------------------------ helper

    private boolean matchesCategory(ChordResponse chord, String filter) {
        if (filter.isEmpty()) {
            return true;
        }
        if ("POPULAR".equals(filter)) {
            return POPULAR.contains(chord.symbol());
        }
        return chord.category().equals(filter);
    }

    private ChordResponse toResponse(Shape shape) {
        Chord parsed = Chord.parse(shape.symbol());
        String category = parsed == null ? "MAJOR" : parsed.category();
        return new ChordResponse(
                id(shape.symbol()),
                shape.symbol(),
                shape.name(),
                category,
                shape.position(),
                shape.fingers());
    }

    private String id(String symbol) {
        return symbol.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]", "-");
    }
}
