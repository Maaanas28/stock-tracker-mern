import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { SocketContext } from "./socketContextValue";
import { useAuth } from "./useAuth";
import { useToast } from "./useToast";

export const SocketProvider = ({ children }) => {
  const [prices, setPrices] = useState({});
  const [connected, setConnected] = useState(false);
  const [marketOpen, setMarketOpen] = useState(true);  // optimistic default
  const [marketMessage, setMarketMessage] = useState("");
  const { user, updateBalance } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    const socket = io("http://localhost:5000", {
      transports: ["websocket"],
      reconnectionAttempts: 5,
    });

    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    socket.on("connect", () => {
      setConnected(true);
      if (user) {
        socket.emit("joinRoom", user.id);
      }
    });

    socket.on("disconnect", () => setConnected(false));
    socket.on("connect_error", () => setConnected(false));

    socket.on("priceUpdate", (data) => {
      setPrices((prev) => ({ ...prev, [data.ticker]: data }));
    });

    socket.on("marketStatus", (data) => {
      setMarketOpen(data.open);
      setMarketMessage(data.message);
    });

    socket.on("orderFilled", (data) => {
      showToast(`🔔 Limit Order: ${data.order.type} ${data.order.quantity} shares of ${data.order.stock_ticker} filled at ₹${data.price.toFixed(2)}!`, "success");
      updateBalance(data.balance);
      window.dispatchEvent(new Event("portfolioUpdate"));
    });

    socket.on("alertTriggered", (data) => {
      showToast(`🔔 Price Alert: ${data.ticker} hit ₹${data.current_price.toFixed(2)} (target: ${data.direction} ₹${data.target_price.toFixed(2)})!`, "info");
      
      if (Notification.permission === "granted") {
        new Notification(`Price Alert: ${data.ticker}`, {
          body: `${data.ticker} is now ₹${data.current_price.toFixed(2)} (target: ${data.direction} ₹${data.target_price.toFixed(2)})`,
        });
      } else if (Notification.permission !== "denied") {
        Notification.requestPermission();
      }
      
      window.dispatchEvent(new Event("portfolioUpdate"));
    });

    if (user && connected) {
      socket.emit("joinRoom", user.id);
    }

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("connect_error");
      socket.off("priceUpdate");
      socket.off("marketStatus");
      socket.off("orderFilled");
      socket.off("alertTriggered");
      socket.disconnect();
    };
  }, [user, connected, showToast, updateBalance]);

  return (
    <SocketContext.Provider value={{ prices, connected, marketOpen, marketMessage }}>
      {children}
    </SocketContext.Provider>
  );
};
