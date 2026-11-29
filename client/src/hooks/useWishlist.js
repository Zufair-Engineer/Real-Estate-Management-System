import { useContext } from "react";
import { WishlistContext } from "../context/wishlistContext";

const useWishlist = () => {
  const context = useContext(WishlistContext);

  if (!context) {
    return {
      wishlist: [],
      wishlistIds: [],
      count: 0,
      isInWishlist: () => false,
      toggleWishlist: () => {},
      removeFromWishlist: () => {},
      clearWishlist: () => {},
    };
  }

  return context;
};

export default useWishlist;