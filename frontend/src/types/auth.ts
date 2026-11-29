export type UserRole = 'user' | 'admin'

export type User = {
  id: string
  email: string
  displayName: string
  bio: string
  role: UserRole
  createdAt: string
}

export type PublicUser = {
  id: string
  displayName: string
  bio: string
  createdAt: string
  followerCount: number
  followingCount: number
  trackCount: number
}

export type AuthResponse = {
  accessToken: string
  user: User
}
