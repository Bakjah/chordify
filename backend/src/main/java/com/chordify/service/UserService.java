package com.chordify.service;

import com.chordify.contract.MediaStorage;
import com.chordify.dto.LibrarySongResponse;
import com.chordify.dto.MediaResponse;
import com.chordify.dto.PublicProfileResponse;
import com.chordify.dto.StoredMedia;
import com.chordify.exception.ApiException;
import com.chordify.model.Member;
import com.chordify.model.Song;
import com.chordify.model.SongStatus;
import com.chordify.model.User;
import com.chordify.repository.FavoriteRepository;
import com.chordify.repository.SongRepository;
import com.chordify.repository.UserRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Profil publik & foto profil pengguna.
 *
 * <p>Yang ditampilkan di profil publik hanya bagian yang memang publik: nama,
 * status verifikasi, foto profil, dan lagu-lagu yang sudah dipublish. Email dan
 * hash password tidak pernah keluar dari endpoint profil publik.
 */
@Service
public class UserService {

    private final UserRepository userRepository;
    private final SongRepository songRepository;
    private final FavoriteRepository favoriteRepository;
    private final MediaStorage mediaStorage;

    public UserService(UserRepository userRepository,
                       SongRepository songRepository,
                       FavoriteRepository favoriteRepository,
                       MediaStorage mediaStorage) {
        this.userRepository = userRepository;
        this.songRepository = songRepository;
        this.favoriteRepository = favoriteRepository;
        this.mediaStorage = mediaStorage;
    }

    /** Profil publik seorang kontributor, dicari lewat username-nya. */
    @Transactional(readOnly = true)
    public PublicProfileResponse profile(String username) {
        User user = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Pengguna tidak ditemukan."));

        List<Song> published = songRepository.findByContributorIdOrderByCreatedAtDesc(user.getId()).stream()
                .filter(song -> song.getStatus() == SongStatus.PUBLISHED)
                .toList();

        String verifiedCategory = user instanceof Member member ? member.getVerifiedCategory() : null;

        return new PublicProfileResponse(
                user.getUsername(),
                user.getRole(),
                user.isVerified(),
                verifiedCategory,
                user.getBio(),
                user.getProfilePhotoUrl(),
                user.getCreatedAt(),
                published.size(),
                (int) favoriteRepository.countByUserId(user.getId()),
                published.stream().map(LibrarySongResponse::from).toList());
    }

    /** Mengunggah atau mengganti foto profil milik pengguna yang sedang login. */
    @Transactional
    public MediaResponse uploadProfilePhoto(Long userId,
                                            String filename,
                                            String contentType,
                                            byte[] content) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Sesi tidak valid"));

        String previous = user.getProfilePhotoUrl();
        StoredMedia stored = mediaStorage.store("avatars", filename, contentType, content);

        user.setProfilePhotoUrl(stored.url());
        userRepository.save(user);

        if (previous != null && !previous.equals(stored.url())) {
            mediaStorage.delete(previous);
        }
        return MediaResponse.from(stored);
    }

    /** Menghapus foto profil milik pengguna yang sedang login. */
    @Transactional
    public void removeProfilePhoto(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Sesi tidak valid"));

        String previous = user.getProfilePhotoUrl();
        user.setProfilePhotoUrl(null);
        userRepository.save(user);
        mediaStorage.delete(previous);
    }
}
