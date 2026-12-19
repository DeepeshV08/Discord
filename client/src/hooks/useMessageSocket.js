import { useEffect } from "react";
import { useDispatch } from "react-redux";
import socket from "../socket/scoket";
import {
  addMessage,
  removeMessage,
  updateMessage,
} from "../features/messageSlice";

const useMessageSocket = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const handleNewMessage = (message) => {
      dispatch(addMessage(message));
    };

    const handleUpdatedMessage = (message) => {
      dispatch(updateMessage(message));
    };

    const handleDeletedMessage = (payload) => {
      dispatch(removeMessage(payload));
    };

    socket.on("message:new", handleNewMessage);
    socket.on("message:updated", handleUpdatedMessage);
    socket.on("message:deleted", handleDeletedMessage);

    return () => {
      socket.off("message:new", handleNewMessage);
      socket.off("message:updated", handleUpdatedMessage);
      socket.off("message:deleted", handleDeletedMessage);
    };
  }, [dispatch]);
};

export default useMessageSocket;
