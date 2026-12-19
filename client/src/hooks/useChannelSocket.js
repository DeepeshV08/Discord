import { useEffect } from "react";
import socket from "../socket/scoket.js";

const useChannelSocket = (channelId) => {
  useEffect(() => {
    if (!channelId) return;

    const joinChannel = () => {
      socket.emit("join-channel", channelId);
    };

    if (socket.connected) {
      joinChannel();
    }

    socket.on("connect", joinChannel);

    return () => {
      socket.off("connect", joinChannel);
      if (socket.connected) {
        socket.emit("leave-channel", channelId);
      }
    };
  }, [channelId]);
};

export default useChannelSocket;
