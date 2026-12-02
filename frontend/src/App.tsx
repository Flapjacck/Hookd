import { BrowserRouter, Routes, Route } from 'react-router'
import { MotionConfig } from 'motion/react'
import { AuthProvider } from './context/AuthContext'
import { PlayerProvider } from './context/PlayerContext'
import Header from './components/Header'
import GlobalPlayerBar from './components/GlobalPlayerBar'
import RequireAuth from './components/RequireAuth'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import MePage from './pages/MePage'
import UploadPage from './pages/UploadPage'
import TrackPage from './pages/TrackPage'
import LikesPage from './pages/LikesPage'
import SearchPage from './pages/SearchPage'
import UserProfilePage from './pages/UserProfilePage'
import ThemePalette from './pages/ThemePalette'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
          <PlayerProvider>
            <div className="min-h-screen flex flex-col bg-paper font-sans text-ink">
              <Header />
              <main className="flex-1 pb-24">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />
                  <Route
                    path="/me"
                    element={
                      <RequireAuth>
                        <MePage />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="/upload"
                    element={
                      <RequireAuth>
                        <UploadPage />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="/likes"
                    element={
                      <RequireAuth>
                        <LikesPage />
                      </RequireAuth>
                    }
                  />
                  <Route path="/search" element={<SearchPage />} />
                  <Route path="/tracks/:id" element={<TrackPage />} />
                  <Route path="/users/:id" element={<UserProfilePage />} />
                  <Route path="/theme" element={<ThemePalette />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <GlobalPlayerBar />
            </div>
          </PlayerProvider>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  )
}
