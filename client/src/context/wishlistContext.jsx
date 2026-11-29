/* eslint-disable react-refresh/only-export-components, react-hooks/set-state-in-effect */
import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import {useAuth} from "../hooks/useAuth";
import propertyService from "../services/propertyService";
import { getPropertyById } from "../data/properties";

export const WishlistContext = createContext(null);

const STORAGE_PREFIX = "wishlist_";

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();

  // One wishlist per user (so switching accounts never mixes lists)
  const userKey = user?._id || user?.id || user?.email;
  const storageKey = userKey ? `${STORAGE_PREFIX}${userKey}` : null;

  const [ids, setIds] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  // Load when the user logs in / out
  useEffect(() => {
    if (!storageKey) {
      setIds([]);
      return;
    }
    try {
      setIds(JSON.parse(localStorage.getItem(storageKey)) || []);
    } catch {
      setIds([]);
    }
  }, [storageKey]);

  useEffect(() => {
    let active = true;
    Promise.all(ids.map((id) => propertyService.getById(id).catch(() => null)))
      .then((items) => {
        if (!active) return;
        const apiItems = items.filter(Boolean);
        setWishlist(apiItems.length ? apiItems : ids.map((id) => getPropertyById(id)).filter(Boolean));
      });
    return () => { active = false; };
  }, [ids]);

  const persist = useCallback(
    (next) => {
      setIds(next);
      if (!storageKey) return;
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        /* storage unavailable, keep in-memory only */
      }
    },
    [storageKey]
  );

  const isInWishlist = useCallback((id) => ids.includes(String(id)), [ids]);

  // Accepts a property object or an id
  const toggleWishlist = useCallback(
    (propertyOrId) => {
      if (!storageKey) return; // guests can't save (WishlistButton redirects them)
      const id = String(propertyOrId?.id ?? propertyOrId);
      persist(ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]);
    },
    [ids, persist, storageKey]
  );

  const removeFromWishlist = useCallback(
    (id) => persist(ids.filter((i) => i !== String(id))),
    [ids, persist]
  );

  const clearWishlist = useCallback(() => persist([]), [persist]);

  // Full property objects (dummy data now, API later)

  const value = useMemo(
    () => ({
      wishlist,
      wishlistIds: ids,
      count: ids.length,
      isInWishlist,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
    }),
    [wishlist, ids, isInWishlist, toggleWishlist, removeFromWishlist, clearWishlist]
  );

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
};