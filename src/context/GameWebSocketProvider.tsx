import { websocketManager } from '@lib/websocket';
import type { CardRole } from '@models/Card';
import type { RoundsSetup } from '@models/RoundSetup';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

// type Messages = {
//   'secret-role': {
//     role: CardRole;
//   };
// };

// type Mes = {[]}

type Message = {
  type: string;
  [key: string]: any;
};

interface Round {
  number: number;
  hostages: number;
  // total: number;
}

interface WebSocketContextType {
  connected: boolean;
  messages: Message[];
  player?: {
    id: number;
    name: string;
  };
  room?: {
    id: number;
  };
  role?: CardRole;
  setup?: RoundsSetup;
  players?: {
    id: number;
    name: string;
    role?: CardRole;
  }[];
  timer: number;
  round: Round;
  sendMessage: (message: Message) => void;
  clearMessages: () => void;
}

const GameWebSocketContext = createContext<WebSocketContextType | undefined>(
  undefined
);

interface GameWebSocketProviderProps {
  children: ReactNode;
}

export const GameWebSocketProvider: React.FC<GameWebSocketProviderProps> = ({
  children,
}) => {
  const [connected, setConnected] = useState(
    websocketManager.getConnectionStatus()
  );
  const [messages, setMessages] = useState<Message[]>([]);
  const [role, setRole] = useState<CardRole>(undefined);
  const [setup, setSetup] = useState<RoundsSetup>(undefined);
  const [players, setPlayers] = useState<
    { id: number; name: string; role?: CardRole }[]
  >([]);
  const [player, setPlayer] = useState<{ id: number; name: string }>(undefined);
  const [room, setRoom] = useState<{ id: number }>(undefined);
  const [round, setRound] = useState<Round>({
    hostages: 3,
    number: 1,
  });
  const [timer, setTimer] = useState<number>(120);
  const [intervalRef, setIntervalRef] = useState<number | null>(null);

  const setupRef = useRef(setup);
  const timerRef = useRef(timer);
  const playerRef = useRef(player);
  const intervalRefRef = useRef<number | null>(null);

  useEffect(() => {
    setConnected(websocketManager.getConnectionStatus());

    // Set up connection listener
    const removeConnectionListener = websocketManager.addConnectionListener(
      (isConnected) => {
        setConnected(isConnected);
      }
    );

    // Set up message listener
    const removeMessageListener = websocketManager.addMessageListener(
      (message) => {
        const data = message;

        if (message.type === 'secret-role') {
          console.log(data);
          setRole(data.role);
          setSetup(data.setup);
          setRound({ number: 1, hostages: data.setup.rounds[0].hostages });
          setTimer(data.setup.rounds[0].timer);
          clearInterval(intervalRefRef.current);
        }
        if (message.type === 'joined-room') {
          setPlayer({ id: data.playerId, name: data.playerName });
          setRoom({ id: data.roomId });
        }
        if (message.type === 'timer-start') {
          const round = setupRef.current.rounds[data.roundNumber];
          setRound({ number: data.roundNumber + 1, hostages: round.hostages });
          setTimer(round.timer);

          clearInterval(intervalRefRef.current);
          const interval = setInterval(() => {
            if (timerRef.current - 1 <= 0) {
              clearInterval(intervalRefRef.current);
            }
            setTimer(timerRef.current - 1);
          }, 1000);
          setIntervalRef(interval);
        }
        if (message.type === 'players-update') {
          setPlayers(message.players);
          if (playerRef.current) {
            const newPlayer = data.players.find((p) => p.id === playerRef.current.id);
            setPlayer(newPlayer);
          }
        }
        setMessages((prev) => [...prev, message]);
      }
    );

    return () => {
      removeConnectionListener();
      removeMessageListener();
    };
  }, []);

  useEffect(() => {
    setupRef.current = setup;
  }, [setup]);

  useEffect(() => {
    timerRef.current = timer;
  }, [timer]);

  useEffect(() => {
    playerRef.current = player;
  }, [player]);

  useEffect(() => {
    intervalRefRef.current = intervalRef;
  }, [intervalRef]);

  const sendMessage = (message: Message) => {
    websocketManager.sendMessage(message);
  };

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  const value: WebSocketContextType = {
    connected,
    messages,
    sendMessage,
    clearMessages,
    player,
    room,
    role,
    setup,
    players,
    timer,
    round,
  };

  return (
    <GameWebSocketContext.Provider value={value}>
      {children}
    </GameWebSocketContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useGameWebSocket = (): WebSocketContextType => {
  const context = useContext(GameWebSocketContext);
  if (context === undefined) {
    throw new Error(
      'useGameWebSocket must be used within a GameWebSocketProvider'
    );
  }
  return context;
};
