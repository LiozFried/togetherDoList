import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { NicknameGate, RequireNickname } from './components/NicknameGate'
import { LandingPage } from './pages/LandingPage'
import { RoomPage } from './pages/RoomPage'

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<NicknameGate />}>
          <Route path="/" element={<LandingPage />} />
          <Route element={<RequireNickname />}>
            <Route path="/room/:code" element={<RoomPage />} />
          </Route>
        </Route>
      </Routes>
      <Toaster richColors position="top-center" />
    </BrowserRouter>
  )
}
