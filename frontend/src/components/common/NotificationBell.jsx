import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';

export default function NotificationBell({ variant = 'solid' }) {
  const ctx = useNotifications();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  if (!ctx) return null;
  const { notifications, unreadCount, markAsRead, markAllAsRead } = ctx;

  const buttonStyle =
    variant === 'transparent'
      ? 'border-transparent bg-transparent text-[#F7F4EB] hover:bg-white/10'
      : 'border-[#D9D3C4] bg-transparent text-[#20392C] hover:bg-[#F7F4EB]';

  const handleItemClick = async (item) => {
    if (!item.isRead) {
      await markAsRead(item._id);
    }
    setOpen(false);
    if (item.link) navigate(item.link);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        className={`relative flex h-9 w-9 items-center justify-center rounded-full border transition duration-300 ${buttonStyle}`}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-soft sm:w-80">
            <div className="flex items-center justify-between border-b border-sand-100 px-4 py-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-forest-800">
                Notifications
              </span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 hover:underline"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 divide-y divide-sand-100 overflow-y-auto">
              {notifications.length ? (
                notifications.map((n) => (
                  <button
                    key={n._id}
                    type="button"
                    onClick={() => handleItemClick(n)}
                    className={`w-full px-4 py-3 text-left transition hover:bg-ivory-100 ${
                      n.isRead ? 'bg-white' : 'bg-forest-50/60'
                    }`}
                  >
                    <p className="text-xs font-bold text-forest-800">{n.title}</p>
                    <p className="mt-0.5 text-xs text-forest-600 line-clamp-2">{n.message}</p>
                    <p className="mt-1 text-[10px] text-forest-400">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </button>
                ))
              ) : (
                <p className="px-4 py-8 text-center text-xs text-forest-500">
                  No notifications yet.
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
