import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { io } from "socket.io-client";
import API from "../api/axios";

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "")
    : "http://localhost:5000");

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);

  const unreadCount = notifications.filter((item) => !item.read).length;

  const loadNotifications = async () => {
    try {
      const response = await API.get("/notifications");
      setNotifications(response.data.notifications || []);
    } catch (error) {
      console.error("Could not load notifications", error);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return undefined;

    loadNotifications();

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    socket.on("notification:new", (notification) => {
      setNotifications((current) => [notification, ...current]);
    });

    return () => socket.disconnect();
  }, []);

  const markRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);
      setNotifications((items) =>
        items.map((item) => item._id === id ? { ...item, read: true } : item)
      );
    } catch (error) {
      console.error("Could not mark notification read", error);
    }
  };

  const markAllRead = async () => {
    try {
      await API.put("/notifications/read-all");
      setNotifications((items) => items.map((item) => ({ ...item, read: true })));
    } catch (error) {
      console.error("Could not mark notifications read", error);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="relative rounded-lg border border-gray-200 bg-white p-2 text-gray-700 hover:bg-gray-50"
        aria-label="Notifications"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 max-w-[90vw] rounded-xl border bg-white p-3 text-gray-800 shadow-xl">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-semibold">Notifications</h3>
            <button
              onClick={markAllRead}
              className="flex items-center gap-1 text-xs text-blue-600"
            >
              <CheckCheck size={14} /> Mark all read
            </button>
          </div>
          <div className="max-h-80 space-y-2 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="py-6 text-center text-sm text-gray-500">No notifications yet.</p>
            ) : notifications.map((item) => (
              <button
                key={item._id}
                onClick={() => markRead(item._id)}
                className={`block w-full rounded-lg p-3 text-left ${item.read ? "bg-gray-50" : "bg-blue-50"}`}
              >
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="mt-1 text-xs text-gray-600">{item.message}</p>
                <p className="mt-1 text-[11px] text-gray-400">
                  {new Date(item.createdAt).toLocaleString()}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
