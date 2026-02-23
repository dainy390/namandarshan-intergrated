import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { io, Socket } from "socket.io-client";
import { getApiUrl } from "@/utils/api";

interface SocketContextType {
    socket: Socket | null;
    isConnected: boolean;
}

const SocketContext = createContext<SocketContextType>({
    socket: null,
    isConnected: false,
});

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }: { children: ReactNode }) => {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        const rawApiUrl = getApiUrl("");
        const urlObj = new URL(rawApiUrl);

        // In local development, getApiUrl gives localhost:8080 which is the vite proxy.
        // But the vite proxy only routes `/api`. Websockets try to hit `/socket.io`.
        // So we need to explicitly connect to the backend server port (5001) in dev.
        let socketServerOrigin = urlObj.origin;
        if (socketServerOrigin.includes("localhost:8080") || socketServerOrigin.includes("127.0.0.1:8080")) {
            socketServerOrigin = "http://localhost:5001";
        }

        const socketInstance = io(socketServerOrigin, {
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
            transports: ['websocket', 'polling'] // Force try websocket first
        });

        socketInstance.on("connect", () => {
            setIsConnected(true);
            console.log("[SocketContext] Connected to server:", socketInstance.id);
        });

        socketInstance.on("disconnect", () => {
            setIsConnected(false);
            console.log("[SocketContext] Disconnected from server.");
        });

        setSocket(socketInstance);

        return () => {
            socketInstance.disconnect();
        };
    }, []);

    return (
        <SocketContext.Provider value={{ socket, isConnected }}>
            {children}
        </SocketContext.Provider>
    );
};
