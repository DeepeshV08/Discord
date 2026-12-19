import { useEffect } from "react";
import socket from "../socket/scoket";

const useChannelEvent = () => {
  useEffect(() => {
    const handleChannelJoin = (data) => {
      console.log("successfully joined", data?.channelId);
    };

    const handleChannelError = (error) => {
      console.log("channel error", error?.message || error);
    };

    socket.on("channel:join", handleChannelJoin);
    socket.on("channel:error", handleChannelError);

    return () => {
      socket.off("channel:join", handleChannelJoin);
      socket.off("channel:error", handleChannelError);
    };
  }, []);
};

export default useChannelEvent;
