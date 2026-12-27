package com.chordify.chord;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

/**
 * Unit test domain chord: parsing, transpose, kategori, dan inversi.
 * Tidak butuh database atau Spring context, jadi cepat dijalankan.
 */
class ChordTest {

    @Test
    void parseMembacaNadaKualitasDanBass() {
        Chord chord = Chord.parse("D/F#");
        assertThat(chord).isNotNull();
        assertThat(chord.toString()).isEqualTo("D/F#");
    }

    @Test
    void parseMenolakKataBiasa() {
        assertThat(Chord.parse("Halo")).isNull();
        assertThat(Chord.parse("")).isNull();
        assertThat(Chord.parse(null)).isNull();
    }

    @Test
    void transposeMenggeserAkarDanBass() {
        assertThat(Chord.parse("D/F#").transpose(2).toString()).isEqualTo("E/G#");
        assertThat(Chord.parse("Am7").transpose(-2).toString()).isEqualTo("Gm7");
        assertThat(Chord.parse("B").transpose(1).toString()).isEqualTo("C");
    }

    @Test
    void transposeNolMengembalikanChordYangSama() {
        Chord chord = Chord.parse("G");
        assertThat(chord.transpose(0)).isSameAs(chord);
    }

    @Test
    void kategoriSesuaiKualitas() {
        assertThat(Chord.parse("C").category()).isEqualTo("MAJOR");
        assertThat(Chord.parse("Am").category()).isEqualTo("MINOR");
        assertThat(Chord.parse("G7").category()).isEqualTo("7TH");
        assertThat(Chord.parse("Dsus4").category()).isEqualTo("SUSPENDED");
        assertThat(Chord.parse("Cadd9").category()).isEqualTo("ADD9");
        assertThat(Chord.parse("Bdim").category()).isEqualTo("DIM");
        assertThat(Chord.parse("Caug").category()).isEqualTo("AUG");
    }

    @Test
    void transposerMemprosesTeksBerisiBeberapaChord() {
        ChordProcessor transposer = new ChordTransposer();
        assertThat(transposer.process("G D/F# Em7 C", 2)).isEqualTo("A E/G# F#m7 D");
        // Token yang bukan chord dibiarkan.
        assertThat(transposer.process("Intro G", 2)).isEqualTo("Intro A");
    }

    @Test
    void inverterMenghasilkanNadaBassBaru() {
        ChordProcessor inverter = new ChordInverter();
        assertThat(inverter.process(Chord.parse("C"), 1)).isEqualTo("C/E");
    }
}
