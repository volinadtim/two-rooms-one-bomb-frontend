// import { WS_URL } from '@constants/urls';
// import { useEffect, useRef, useState } from 'react';

// type Message = {
//   type: string;
//   [key: string]: any;
// };

// export default function useGameWebSocket() {
//   const ws = useRef<WebSocket | null>(null);
//   const [connected, setConnected] = useState(false);
//   const [messages, setMessages] = useState<Message[]>([]);

//   useEffect(() => {
//     ws.current = new WebSocket(WS_URL);

//     ws.current.onopen = () => {
//       setConnected(true);
//       console.log('WebSocket connected');
//     };

//     ws.current.onmessage = (event) => {
//       const message = JSON.parse(event.data) as Message;
//       setMessages((prev) => [...prev, message]);
//     };

//     ws.current.onclose = () => {
//       setConnected(false);
//       console.log('WebSocket disconnected');
//     };

//     ws.current.onerror = (error) => {
//       console.error('WebSocket error:', error);
//     };

//     return () => {
//       ws.current?.close();
//     };
//   }, []);

//   const sendMessage = (message: Message) => {
//     if (ws.current?.readyState === WebSocket.OPEN) {
//       ws.current.send(JSON.stringify(message));
//     } else {
//       console.warn('WebSocket not open - message not sent');
//     }
//   };

//   return { connected, messages, sendMessage };
// }
