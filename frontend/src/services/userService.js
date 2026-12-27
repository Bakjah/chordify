import api from './api.js'

// Profil publik & unggah foto profil pengguna.
export const userService = {
  // username tanpa tanda "@".
  profile: (username) =>
    api.get(`/users/${encodeURIComponent(username)}/profile`).then((r) => r.data),
  // Mengunggah atau mengganti foto profil akun yang sedang login (png, jpg, webp, gif).
  uploadMyPhoto: (file) => {
    const data = new FormData()
    data.append('file', file)
    return api
      .post('/users/me/photo', data, { headers: { 'Content-Type': undefined } })
      .then((r) => r.data)
  },
  // Menghapus foto profil akun yang sedang login.
  removeMyPhoto: () => api.delete('/users/me/photo').then(() => undefined),
}
