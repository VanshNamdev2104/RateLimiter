import { useEffect, useState, useCallback } from "react";
import { socket } from "../lib/socket";
import { useAuthStore } from "../store/auth.store";

export function useSocket() {
  const { isAuthenticated } = useAuthStore();
  const [isConnected, setIsConnected] = useState(socket.connected);
  const [isReconnecting, setIsReconnecting] = useState(false);

  // Connect the socket when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      if (!socket.connected) {
        socket.connect();
      }
    } else {
      if (socket.connected) {
        socket.disconnect();
      }
    }

    const onConnect = () => {
      setIsConnected(true);
      setIsReconnecting(false);
    };

    const onDisconnect = () => {
      setIsConnected(false);
    };

    const onReconnectAttempt = () => {
      setIsReconnecting(true);
    };

    const onReconnectFailed = () => {
      setIsReconnecting(false);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("reconnect_attempt", onReconnectAttempt);
    socket.on("reconnect_failed", onReconnectFailed);

    // Initial state check
    setIsConnected(socket.connected);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("reconnect_attempt", onReconnectAttempt);
      socket.off("reconnect_failed", onReconnectFailed);
    };
  }, [isAuthenticated]);

  // Reusable event listener subscriber
  const listen = useCallback(<T>(event: string, callback: (data: T) => void) => {
    socket.on(event, callback);
    
    // Return a cleanup function
    return () => {
      socket.off(event, callback);
    };
  }, []);

  return {
    isConnected,
    isReconnecting,
    listen,
    socket,
  };
}
