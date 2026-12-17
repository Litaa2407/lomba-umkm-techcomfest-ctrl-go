import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { FirebaseError } from 'firebase/app'
import { firebaseAuth } from './firebase'

function requireAuth() {
  if (!firebaseAuth) {
    throw new Error(
      'Firebase belum dikonfigurasi. Isi variabel VITE_FIREBASE_* di file .env lalu mulai ulang aplikasi.',
    )
  }
  return firebaseAuth
}

export const registerSellerWithFirebase = (email: string, password: string) =>
  createUserWithEmailAndPassword(
    requireAuth(),
    email.trim().toLowerCase(),
    password,
  )

export const signInSellerWithFirebase = (email: string, password: string) =>
  signInWithEmailAndPassword(
    requireAuth(),
    email.trim().toLowerCase(),
    password,
  )

export const sendSellerPasswordResetEmail = (email: string) =>
  sendPasswordResetEmail(requireAuth(), email.trim().toLowerCase())

export const signOutFromFirebase = () =>
  firebaseAuth ? signOut(firebaseAuth) : Promise.resolve()

export function isFirebaseAuthError(error: unknown, code: string) {
  return error instanceof FirebaseError && error.code === code
}

export function firebaseAuthErrorMessage(error: unknown) {
  if (!(error instanceof FirebaseError)) {
    return error instanceof Error ? error.message : 'Terjadi kesalahan Firebase.'
  }

  switch (error.code) {
    case 'auth/email-already-in-use':
      return 'Email ini sudah terdaftar. Silakan masuk.'
    case 'auth/invalid-email':
      return 'Format email tidak valid.'
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau kata sandi salah, atau akun belum terdaftar di Firebase.'
    case 'auth/operation-not-allowed':
      return 'Metode Email/Password belum diaktifkan di Firebase Authentication.'
    case 'auth/weak-password':
      return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.'
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan. Coba lagi beberapa saat.'
    case 'auth/network-request-failed':
      return 'Tidak dapat terhubung ke Firebase. Periksa koneksi internet.'
    default:
      return `Firebase Auth gagal (${error.code}).`
  }
}