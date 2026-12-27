package com.chordify.controller;

import com.chordify.dto.MediaResponse;
import com.chordify.dto.PublicProfileResponse;
import com.chordify.exception.ApiException;
import com.chordify.service.UserService;
import java.io.IOException;
import java.io.UncheckedIOException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * Endpoint profil publik & unggah foto profil pengguna.
 */
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final long maxPhotoBytes;

    public UserController(UserService userService,
                          @Value("${app.media.max-cover-mb:5}") long maxPhotoMb) {
        this.userService = userService;
        this.maxPhotoBytes = maxPhotoMb * 1024L * 1024L;
    }

    /** Profil publik seorang kontributor. */
    @GetMapping("/{username}/profile")
    public PublicProfileResponse profile(@PathVariable String username) {
        return userService.profile(username);
    }

    /** Mengunggah atau mengganti foto profil milik akun yang sedang login. */
    @PostMapping(value = "/me/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public MediaResponse uploadMyPhoto(@RequestPart("file") MultipartFile file,
                                       Authentication authentication) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Foto profil belum dipilih");
        }
        if (file.getSize() > maxPhotoBytes) {
            throw new ApiException(
                    HttpStatus.PAYLOAD_TOO_LARGE,
                    "Ukuran foto melebihi batas " + (maxPhotoBytes / (1024 * 1024)) + " MB");
        }
        try {
            return userService.uploadProfilePhoto(
                    userId(authentication),
                    file.getOriginalFilename(),
                    file.getContentType(),
                    file.getBytes());
        } catch (IOException ex) {
            throw new UncheckedIOException("Gagal membaca berkas foto", ex);
        }
    }

    /** Menghapus foto profil milik akun yang sedang login. */
    @DeleteMapping("/me/photo")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeMyPhoto(Authentication authentication) {
        userService.removeProfilePhoto(userId(authentication));
    }

    private Long userId(Authentication authentication) {
        if (authentication == null || !(authentication.getPrincipal() instanceof Long id)) {
            return null;
        }
        return id;
    }
}
