import HostRoom from '@pages/HostRoom';
import PlayerHub from '@pages/PlayerHub';
import PlayerJoin from '@pages/PlayerJoin';
import StartMenu from '@pages/StartMenu';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
// import Game from './Game';
import '@i18n/config';
import { GameWebSocketProvider } from '@context/GameWebSocketProvider';

export default function App() {
  return (
    <GameWebSocketProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<StartMenu />} />
          <Route path="/create" element={<HostRoom />} />
          <Route path="/join" element={<PlayerJoin />} />
          <Route path="/room/:roomId" element={<PlayerHub />} />
          {/* <Route path="/game/:roomId" element={<Game />} /> */}
        </Routes>
      </BrowserRouter>
    </GameWebSocketProvider>
  );
}
