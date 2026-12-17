import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Heart } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { favouriteService } from '../../services/favouriteService';

export default function FavouriteButton({ targetType, targetId, className = '' }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated || !targetId) {
      setSaved(false);
      return undefined;
    }

    favouriteService
      .getAll()
      .then((items) => {
        if (!active) return;
        const found = items.some(
          (fav) =>
            fav.targetType === targetType &&
            String(fav.targetId?._id || fav.targetId) === String(targetId)
        );
        setSaved(found);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [isAuthenticated, targetType, targetId]);

  const handleToggle = async () => {
    if (!isAuthenticated) {
      toast('Please sign in to save favourites');
      navigate('/login');
      return;
    }

    setBusy(true);
    try {
      const res = await favouriteService.toggle(targetType, targetId);
      setSaved(Boolean(res.data?.saved));
      toast.success(res.message);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not update favourite');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={busy}
      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
        saved
          ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
          : 'border-sand-300 bg-white text-forest-700 hover:bg-sand-100'
      } ${className}`}
    >
      <Heart className={`h-4 w-4 ${saved ? 'fill-red-500 text-red-500' : ''}`} />
      {saved ? 'Saved' : 'Save'}
    </button>
  );
}
