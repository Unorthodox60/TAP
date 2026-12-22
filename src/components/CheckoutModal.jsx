import React, { useState, useEffect } from 'react';
import { X, MapPin, CreditCard, CheckCircle, Loader2, ShoppingBag } from 'lucide-react';
import { useStore, resolveCartItems, getCartSubtotal } from '../store/useStore';
import {
  supabase,
  isSupabaseConfigured,
  RAZORPAY_KEY_ID,
  getAuthErrorMessage,
} from '../lib/supabase';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  formatPrice,
  getDeliveryCharge,
  getAmountForFreeDelivery,
  buildOrderWhatsAppUrl,
} from '../data/products';

const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const CheckoutModal = ({ isOpen, onClose }) => {
  const cart = useStore((state) => state.cart);
  const clearCart = useStore((state) => state.clearCart);
  const user = useStore((state) => state.user);
  const profile = useStore((state) => state.profile);
  const setProfile = useStore((state) => state.setProfile);

  const [step, setStep] = useState(1); // 1: form, 3: success
  const [placedOrderId, setPlacedOrderId] = useState('');
  const [placedOrderWhatsappUrl, setPlacedOrderWhatsappUrl] = useState('');
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [saveAddress, setSaveAddress] = useState(true);
  const [address, setAddress] = useState({
    name: '',
    phone: '',
    street: '',
    pincode: '',
    landmark: '',
  });
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const resolvedItems = resolveCartItems(cart);
  const subtotal = getCartSubtotal(resolvedItems);
  const deliveryCharge = getDeliveryCharge(subtotal);
  const remainingForFreeDelivery = getAmountForFreeDelivery(subtotal);
  const total = subtotal + deliveryCharge;

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setPlacedOrderId('');
    setPlacedOrderWhatsappUrl('');
    setAddress((prev) => ({
      ...prev,
      name: prev.name || profile?.full_name || '',
      phone: prev.phone || profile?.phone || '',
    }));

    if (isSupabaseConfigured && supabase && user?.id) {
      supabase
        .from('addresses')
        .select('*')
        .eq('user_id', user.id)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false })
        .then(({ data }) => {
          setSavedAddresses(data || []);
          if (data && data.length > 0) {
            const first = data[0];
            setAddress({
              name: first.full_name || profile?.full_name || '',
              phone: first.phone || profile?.phone || '',
              street: first.street || '',
              pincode: first.pincode || '',
              landmark: first.landmark || '',
            });
          }
        });
    }
  }, [isOpen, user?.id, profile?.full_name, profile?.phone]);

  const persistOrderToSupabase = async ({ paymentMethod, paymentStatus, paymentId }) => {
    if (!isSupabaseConfigured || !supabase || !user?.id) {
      throw new Error('Please log in to place an order.');
    }

    const cleanPhone = address.phone.replace(/\D/g, '').slice(0, 10);

    // Keep profile name/phone up to date for future checkouts
    if (address.name.trim() || cleanPhone) {
      const { data: updatedProfile } = await supabase
        .from('profiles')
        .upsert(
          {
            id: user.id,
            email: user.email || '',
            full_name: profile?.full_name || address.name.trim(),
            phone: profile?.phone || cleanPhone,
          },
          { onConflict: 'id' }
        )
        .select()
        .single();
      if (updatedProfile) setProfile(updatedProfile);
    }

    if (saveAddress && savedAddresses.length === 0) {
      await supabase.from('addresses').insert({
        user_id: user.id,
        label: 'Home',
        full_name: address.name.trim(),
        phone: cleanPhone,
        street: address.street.trim(),
        landmark: address.landmark.trim(),
        pincode: address.pincode.replace(/\D/g, ''),
        is_default: true,
      });
    }

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        status: 'Placed',
        subtotal,
        delivery_charge: deliveryCharge,
        total_amount: total,
        delivery_address: {
          name: address.name.trim(),
          phone: cleanPhone,
          street: address.street.trim(),
          landmark: address.landmark.trim(),
          pincode: address.pincode.replace(/\D/g, ''),
        },
        phone: cleanPhone,
        payment_method: paymentMethod,
        payment_status: paymentStatus,
        payment_id: paymentId || null,
        notes: notes.trim(),
      })
      .select()
      .single();

    if (orderError) throw orderError;

    const itemRows = resolvedItems.map((item) => ({
      order_id: order.id,
      user_id: user.id,
      product_id: item.id,
      product_name_hi: item.product.nameHi,
      product_name_en: item.product.nameEn,
      weight: item.weight,
      unit_price: item.price,
      quantity: item.quantity,
    }));

    const { error: itemsError } = await supabase.from('order_items').insert(itemRows);
    if (itemsError) throw itemsError;

    const whatsappUrl = buildOrderWhatsAppUrl({
      orderId: order.id,
      name: address.name.trim(),
      phone: cleanPhone,
      street: address.street.trim(),
      landmark: address.landmark.trim(),
      pincode: address.pincode.replace(/\D/g, ''),
      items: resolvedItems.map((item) => ({
        nameHi: item.product.nameHi,
        weight: item.weight,
        quantity: item.quantity,
        lineTotal: item.price * item.quantity,
      })),
      subtotal,
      deliveryCharge,
      total,
      paymentStatus,
      notes: notes.trim(),
    });

    // Trigger admin email notification non-blockingly
    supabase.functions
      .invoke('notify-order', { body: { orderId: order.id } })
      .catch(() => {
        // Order is already saved; notification failure must not block checkout
      });

    setPlacedOrderId(order.id);
    setPlacedOrderWhatsappUrl(whatsappUrl);
    clearCart({ syncRemote: true });
    setStep(3);
    toast.success('Order placed successfully!');
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (resolvedItems.length === 0) {
      toast.error('Your cart is empty.');
      return;
    }

    if (!isSupabaseConfigured || !supabase || !user?.id) {
      toast.error(getAuthErrorMessage());
      return;
    }

    setLoading(true);

    // If Razorpay public key is configured, run Razorpay checkout first
    if (RAZORPAY_KEY_ID) {
      const sdkLoaded = await loadRazorpay();
      if (!sdkLoaded) {
        toast.error('Payment SDK failed to load. Please check your connection.');
        setLoading(false);
        return;
      }

      const options = {
        key: RAZORPAY_KEY_ID,
        amount: total * 100,
        currency: 'INR',
        name: 'Triveni Achar',
        description: 'Pickle Order Payment',
        handler: async (response) => {
          try {
            await persistOrderToSupabase({
              paymentMethod: 'razorpay',
              paymentStatus: 'Paid',
              paymentId: response.razorpay_payment_id,
            });
          } catch (err) {
            toast.error(getAuthErrorMessage(err));
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
        prefill: {
          name: address.name,
          email: user.email || '',
          contact: address.phone,
        },
        theme: {
          color: '#1B4D2E',
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', (response) => {
        toast.error(response.error?.description || 'Payment failed. Please try again.');
        setLoading(false);
      });
      paymentObject.open();
      return;
    }

    // Fallback when online payment gateway is not configured yet: save order in DB
    try {
      await persistOrderToSupabase({
        paymentMethod: 'cod_whatsapp',
        paymentStatus: 'Pending',
        paymentId: null,
      });
    } catch (err) {
      toast.error(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 flex items-center justify-center z-[110] px-4 py-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/50"
          onClick={onClose}
        />
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 50, opacity: 0 }}
          className="bg-white rounded-2xl shadow-xl w-full max-w-4xl relative z-10 overflow-hidden flex flex-col max-h-full"
        >
          <div className="p-4 border-b flex justify-between items-center bg-surface">
            <h2 className="text-xl font-heading font-bold text-primary">
              Checkout
            </h2>
            <button
              onClick={onClose}
              aria-label="Close checkout"
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {step === 3 ? (
            <div className="p-12 flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-3xl font-heading font-bold text-primary mb-2">
                Order Confirmed!
              </h3>
              {placedOrderId && (
                <p className="text-xs font-mono text-gray-500 mb-3">
                  Order ID: {placedOrderId.slice(0, 8)}
                </p>
              )}
              <p className="text-gray-600 mb-6 max-w-md">
                Thank you for your order! We have saved it to your account. You can
                track its status anytime under <strong>My Orders</strong>.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                {placedOrderWhatsappUrl && (
                  <a
                    href={placedOrderWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary py-3 px-6 bg-[#4CAF50] hover:bg-[#45a049] border-[#4CAF50] hover:border-[#45a049] !text-white"
                  >
                    Send Order on WhatsApp
                  </a>
                )}
                <button onClick={onClose} className="btn-secondary py-3 px-8">
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
              {/* Left Column: Address Form */}
              <div className="w-full md:w-3/5 p-6 overflow-y-auto border-r border-gray-100">
                <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
                  <MapPin className="w-5 h-5 text-primary" /> Delivery Details
                </h3>

                {savedAddresses.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-2">
                    {savedAddresses.map((saved) => (
                      <button
                        key={saved.id}
                        type="button"
                        onClick={() =>
                          setAddress({
                            name: saved.full_name,
                            phone: saved.phone,
                            street: saved.street,
                            pincode: saved.pincode,
                            landmark: saved.landmark || '',
                          })
                        }
                        className="text-xs px-3 py-1.5 rounded-full border border-primary/30 text-primary hover:bg-primary/5 font-medium"
                      >
                        Use {saved.label}: {saved.pincode}
                      </button>
                    ))}
                  </div>
                )}

                <form
                  id="checkout-form"
                  onSubmit={handleSubmitOrder}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Full Name
                      </label>
                      <input
                        required
                        type="text"
                        value={address.name}
                        onChange={(e) =>
                          setAddress({ ...address, name: e.target.value })
                        }
                        className="w-full border border-gray-300 rounded-md p-2.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                        placeholder="Arjun Kumar"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Phone Number
                      </label>
                      <input
                        required
                        type="tel"
                        pattern="[0-9]{10}"
                        value={address.phone}
                        onChange={(e) =>
                          setAddress({
                            ...address,
                            phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                          })
                        }
                        className="w-full border border-gray-300 rounded-md p-2.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                        placeholder="10 digit mobile number"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Full Address
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={address.street}
                      onChange={(e) =>
                        setAddress({ ...address, street: e.target.value })
                      }
                      className="w-full border border-gray-300 rounded-md p-2.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                      placeholder="House No., Building Name, Street Area"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        PIN Code
                      </label>
                      <input
                        required
                        type="text"
                        pattern="[0-9]{6}"
                        value={address.pincode}
                        onChange={(e) =>
                          setAddress({
                            ...address,
                            pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                          })
                        }
                        className="w-full border border-gray-300 rounded-md p-2.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                        placeholder="e.g. 211004"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Landmark (Optional)
                      </label>
                      <input
                        type="text"
                        value={address.landmark}
                        onChange={(e) =>
                          setAddress({ ...address, landmark: e.target.value })
                        }
                        className="w-full border border-gray-300 rounded-md p-2.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                        placeholder="Near hospital, temple, etc."
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Order Notes (Optional)
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full border border-gray-300 rounded-md p-2.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                      placeholder="Gift note, preferred call time, etc."
                    />
                  </div>

                  {savedAddresses.length === 0 && (
                    <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={saveAddress}
                        onChange={(e) => setSaveAddress(e.target.checked)}
                        className="rounded border-gray-300 text-primary focus:ring-primary"
                      />
                      Save this address to my account
                    </label>
                  )}
                </form>
              </div>

              {/* Right Column: Order Summary */}
              <div className="w-full md:w-2/5 bg-gray-50 p-6 flex flex-col">
                <h3 className="text-lg font-bold mb-4">Order Summary</h3>

                <div className="flex-1 overflow-y-auto mb-4 pr-2">
                  <div className="space-y-3">
                    {resolvedItems.map((item) => (
                      <div
                        key={`${item.id}-${item.weight}`}
                        className="flex justify-between text-sm"
                      >
                        <div className="flex gap-2">
                          <span className="text-gray-500">{item.quantity}x</span>
                          <span className="font-medium text-gray-800 line-clamp-1">
                            {item.product.nameHi}
                          </span>
                          <span className="text-gray-500">({item.weight})</span>
                        </div>
                        <span className="font-medium">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4 space-y-2 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery Charge</span>
                    {deliveryCharge === 0 ? (
                      <span className="text-green-600 font-medium">FREE</span>
                    ) : (
                      <span>{formatPrice(deliveryCharge)}</span>
                    )}
                  </div>
                  {deliveryCharge > 0 && (
                    <p className="text-xs text-green-600">
                      Add {formatPrice(remainingForFreeDelivery)} more for FREE
                      delivery!
                    </p>
                  )}
                  <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
                    <span>Total</span>
                    <span className="text-primary">{formatPrice(total)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  form="checkout-form"
                  disabled={loading}
                  className="w-full py-3.5 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : RAZORPAY_KEY_ID ? (
                    <CreditCard className="w-5 h-5" />
                  ) : (
                    <ShoppingBag className="w-5 h-5" />
                  )}
                  {loading
                    ? 'Placing Order...'
                    : RAZORPAY_KEY_ID
                    ? `Pay ${formatPrice(total)}`
                    : `Place Order (${formatPrice(total)})`}
                </button>
                {!RAZORPAY_KEY_ID && (
                  <p className="text-[11px] text-gray-500 text-center mt-2">
                    Pay on delivery / UPI confirmation after order placement.
                  </p>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CheckoutModal;
