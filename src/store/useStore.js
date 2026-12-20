import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getProductById, getVariant } from '../data/products';
import {
  upsertRemoteCartItem,
  deleteRemoteCartItem,
  clearRemoteCart,
} from '../lib/cartSync';

/**
 * Resolves minimal persisted cart entries ({ id, weight, quantity }) against
 * src/data/products.ts so prices, names, and images are always live.
 */
export const resolveCartItems = (cart) =>
  cart
    .map((entry) => {
      const product = getProductById(entry.id);
      if (!product) return null;
      const variant = getVariant(product, entry.weight);
      if (!variant) return null;
      return {
        id: product.id,
        weight: variant.weight,
        price: variant.price,
        quantity: entry.quantity,
        product,
      };
    })
    .filter(Boolean);

export const getCartSubtotal = (resolvedItems) =>
  resolvedItems.reduce((total, item) => total + item.price * item.quantity, 0);

export const useStore = create(
  persist(
    (set, get) => ({
      // Auth State
      user: null,
      session: null,
      profile: null,
      authLoading: true,
      setUser: (user) => set({ user }),
      setSession: (session) => set({ session }),
      setProfile: (profile) => set({ profile }),
      setAuthLoading: (authLoading) => set({ authLoading }),

      // Cart State: store only { id, weight, quantity } so prices always come from products.ts
      cart: [],
      setCart: (cart) => set({ cart }),
      addToCart: (productId, weight) => {
        const product = getProductById(productId);
        const variant = getVariant(product, weight);
        if (!product || !variant) return;

        let nextQty = 1;
        set((state) => {
          const existing = state.cart.find(
            (item) => item.id === product.id && item.weight === variant.weight
          );
          if (existing) {
            nextQty = existing.quantity + 1;
            return {
              cart: state.cart.map((item) =>
                item.id === product.id && item.weight === variant.weight
                  ? { ...item, quantity: nextQty }
                  : item
              ),
            };
          }
          nextQty = 1;
          return {
            cart: [
              ...state.cart,
              { id: product.id, weight: variant.weight, quantity: 1 },
            ],
          };
        });

        const userId = get().user?.id;
        if (userId) {
          upsertRemoteCartItem(userId, product.id, variant.weight, nextQty);
        }
      },
      removeFromCart: (productId, weight) => {
        set((state) => ({
          cart: state.cart.filter(
            (item) => !(item.id === productId && item.weight === weight)
          ),
        }));

        const userId = get().user?.id;
        if (userId) {
          deleteRemoteCartItem(userId, productId, weight);
        }
      },
      updateQuantity: (productId, weight, quantity) => {
        const nextQty = Math.max(1, quantity);
        set((state) => ({
          cart: state.cart.map((item) =>
            item.id === productId && item.weight === weight
              ? { ...item, quantity: nextQty }
              : item
          ),
        }));

        const userId = get().user?.id;
        if (userId) {
          upsertRemoteCartItem(userId, productId, weight, nextQty);
        }
      },
      clearCart: (options = { syncRemote: true }) => {
        const userId = get().user?.id;
        set({ cart: [] });
        if (options.syncRemote && userId) {
          clearRemoteCart(userId);
        }
      },

      // UI State
      isCartOpen: false,
      setIsCartOpen: (isOpen) => set({ isCartOpen: isOpen }),

      isAuthOpen: false,
      setIsAuthOpen: (isOpen) => set({ isAuthOpen: isOpen }),

      // Account modal: null | 'profile' | 'orders' | 'addresses'
      accountTab: null,
      openAccountModal: (tab = 'profile') => set({ accountTab: tab }),
      closeAccountModal: () => set({ accountTab: null }),
    }),
    {
      name: 'triveni-store',
      partialize: (state) => ({
        cart: state.cart
          .filter((item) => getProductById(item.id))
          .map(({ id, weight, quantity }) => ({ id, weight, quantity })),
      }),
      merge: (persistedState, currentState) => {
        const rawCart = Array.isArray(persistedState?.cart)
          ? persistedState.cart
          : [];
        const cleanCart = rawCart
          .filter((item) => item && getProductById(item.id))
          .map((item) => ({
            id: item.id,
            weight:
              getVariant(getProductById(item.id), item.weight)?.weight ||
              item.weight,
            quantity: Math.max(1, Number(item.quantity) || 1),
          }));
        return { ...currentState, cart: cleanCart };
      },
    }
  )
);
