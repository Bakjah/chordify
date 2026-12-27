package com.chordify.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.chordify.chord.ChordTransposer;
import com.chordify.dto.ChordResponse;
import com.chordify.exception.ApiException;
import java.util.List;
import org.junit.jupiter.api.Test;

/**
 * Unit test kamus chord ({@link ChordService}) tanpa Spring context.
 */
class ChordServiceTest {

    private final ChordService service = new ChordService(new ChordTransposer());

    @Test
    void listTanpaFilterMengembalikanSemuaChord() {
        assertThat(service.list(null, null)).hasSizeGreaterThan(20);
    }

    @Test
    void filterPopularHanyaChordOpenUmum() {
        List<ChordResponse> popular = service.list(null, "popular");
        assertThat(popular).extracting(ChordResponse::symbol)
                .contains("C", "G", "Am")
                .doesNotContain("Bdim");
    }

    @Test
    void filterKategoriDanKataKunci() {
        assertThat(service.list(null, "MINOR"))
                .allMatch(chord -> chord.category().equals("MINOR"));
        assertThat(service.list("maj7", null)).extracting(ChordResponse::symbol)
                .containsExactlyInAnyOrder("Cmaj7", "Fmaj7");
    }

    @Test
    void semuaChordPunyaDiagramValid() {
        for (ChordResponse chord : service.list(null, null)) {
            assertThat(chord.fingers()).as(chord.symbol()).isNotEmpty();
            chord.fingers().forEach(finger -> {
                assertThat(finger.string()).as(chord.symbol()).isBetween(0, 5);
                assertThat(finger.fret()).as(chord.symbol()).isBetween(1, 5);
            });
        }
    }

    @Test
    void detailTidakPekaHurufBesar() {
        assertThat(service.detail("am").name()).isEqualTo("A Minor");
    }

    @Test
    void detailChordTidakAdaMelemparNotFound() {
        assertThatThrownBy(() -> service.detail("X9")).isInstanceOf(ApiException.class);
    }

    @Test
    void transposeDanInversi() {
        assertThat(service.transpose("G", 2).symbol()).isEqualTo("A");
        assertThat(service.invert("C", 1).symbol()).isEqualTo("C/E");
    }
}
