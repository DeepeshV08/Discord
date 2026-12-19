import { useEffect } from "react";
import { useSelector } from "react-redux";
import socket from "./scoket.js";

const SocketManager = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!isAuthenticated) {
      if (socket.connected) socket.disconnect();
      return;
    }

    socket.connect();

    const socketConnectHandler = () => {
      console.log("socket connected", socket.id);
    };

    const socketErrorHandler = (error) => {
      console.log("connection error", error?.message || error);
    };

    socket.on("connect", socketConnectHandler);
    socket.on("connect_error", socketErrorHandler);

    return () => {
      socket.off("connect", socketConnectHandler);
      socket.off("connect_error", socketErrorHandler);
      socket.disconnect();
    };
  }, [isAuthenticated]);

  return null;
};

export default SocketManager;
