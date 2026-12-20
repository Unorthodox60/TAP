import React, { useState, useEffect, useCallback } from 'react';
import { X, User, Package, MapPin, Trash2, Plus, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useStore } from '../store/useStore';
import { supabase, isSupabaseConfigured, getAuthErrorMessage } from '../lib/supabase';
import { formatPrice } from '../data/products';

const STATUS_BADGE = {
  Placed: 'bg-amber-100 text-amber-800',
  Packed: 'bg-blue-100 text-blue-800',
  Shipped: 'bg-purple-100 text-purple-800',
  Delivered: 'bg-green-100 text-green-800',
};

const AccountModal = () => {
  const accountTab = useStore((state) => state.accountTab);
  const openAccountModal = useStore((state) => state.openAccountModal);
  const closeAccountModal = useStore((state) => state.closeAccountModal);
  const user = useStore((state) => state.user);
  const profile = useStore((state) => state.profile);
  const setProfile = useStore((state) => state.setProfile);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    full_name: '',
    phone: '',
    street: '',
    landmark: '',
    pincode: '',
  });

  useEffect(() => {
    if (!accountTab) return;
    setFullName(profile?.full_name || '');
    setPhone(profile?.phone || '');
  }, [accountTab, profile]);

  const loadOrders = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase || !user?.id) return;
    setLoadingOrders(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) {
      toast.error(getAuthErrorMessage(error));
    } else {
      setOrders(data || []);
    }
    setLoadingOrders(false);
  }, [user?.id]);

  const loadAddresses = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase || !user?.id) return;
    setLoadingAddresses(true);
    const { data, error } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) {
      toast.error(getAuthErrorMessage(error));
    } else {
      setAddresses(data || []);
    }
    setLoadingAddresses(false);
  }, [user?.id]);

  useEffect(() => {
    if (accountTab === 'orders') loadOrders();
    if (accountTab === 'addresses') loadAddresses();
  }, [accountTab, loadOrders, loadAddresses]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured || !supabase || !user?.id) return;
    const cleanPhone = phone.replace(/\D/g, '').slice(0, 10);
    if (cleanPhone && cleanPhone.length !== 10) {
      toast.error('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSavingProfile(true);
    const { data, error } = await supabase
      .from('profiles')
      .upsert(
        {
          id: user.id,
          email: user.email || '',
          full_name: fullName.trim(),
          phone: cleanPhone,
        },
        { onConflict: 'id' }
      )
      .select()
      .single();

    if (error) {
      toast.error(getAuthErrorMessage(error));
    } else {
      setProfile(data);
      toast.success('Profile updated');
    }
    setSavingProfile(false);
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured || !supabase || !user?.id) return;

    const { error } = await supabase.from('addresses').insert({
      user_id: user.id,
      label: newAddress.label.trim() || 'Home',
      full_name: newAddress.full_name.trim(),
      phone: newAddress.phone.replace(/\D/g, ''),
      street: newAddress.street.trim(),
      landmark: newAddress.landmark.trim(),
      pincode: newAddress.pincode.replace(/\D/g, ''),
      is_default: addresses.length === 0,
    });

    if (error) {
      toast.error(getAuthErrorMessage(error));
      return;
    }

    toast.success('Address saved');
    setShowAddAddress(false);
    setNewAddress({
      label: 'Home',
      full_name: '',
      phone: '',
      street: '',
      landmark: '',
      pincode: '',
    });
    loadAddresses();
  };

  const handleDeleteAddress = async (id) => {
    if (!isSupabaseConfigured || !supabase || !user?.id) return;
    const { error } = await supabase
      .from('addresses')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      toast.error(getAuthErrorMessage(error));
      return;
    }
    setAddresses((prev) => prev.filter((addr) => addr.id !== id));
    toast.success('Address deleted');
  };

  if (!accountTab || !user) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 flex items-center justify-center z-[110] px-4 py-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/50"
          onClick={closeAccountModal}
        />
        <motion.div
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.96, opacity: 0 }}
          className="bg-white rounded-2xl shadow-xl w-full max-w-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]"
        >
          <div className="p-4 border-b bg-surface flex items-center justify-between">
            <h2 className="text-xl font-heading font-bold text-primary">
              My Account
            </h2>
            <button
              onClick={closeAccountModal}
              aria-label="Close account modal"
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex border-b bg-gray-50 px-4">
            {[
              { id: 'profile', label: 'Profile', icon: User },
              { id: 'orders', label: 'My Orders', icon: Package },
              { id: 'addresses', label: 'My Addresses', icon: MapPin },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => openAccountModal(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
                    accountTab === tab.id
                      ? 'border-primary text-primary'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-6 overflow-y-auto flex-1">
            {accountTab === 'profile' && (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user.email || ''}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-gray-300 p-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number (for delivery updates)
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                    }
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-gray-300 p-3 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn-primary py-2.5 px-6 text-sm inline-flex items-center gap-2 disabled:opacity-60"
                >
                  {savingProfile && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Profile
                </button>
              </form>
            )}

            {accountTab === 'orders' && (
              <div>
                {loadingOrders ? (
                  <div className="py-12 flex justify-center">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  </div>
                ) : orders.length === 0 ? (
                  <div className="py-12 text-center text-gray-500">
                    <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>You haven't placed any orders yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="rounded-xl border border-gray-200 p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-xs text-gray-500">
                              Order #{order.id.slice(0, 8)} •{' '}
                              {new Date(order.created_at).toLocaleDateString('en-IN')}
                            </p>
                            <p className="font-bold text-primary">
                              {formatPrice(order.total_amount)}
                            </p>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              STATUS_BADGE[order.status] || 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>
                        {order.order_items?.length > 0 && (
                          <ul className="text-sm text-gray-700 space-y-1 border-t pt-2">
                            {order.order_items.map((item) => (
                              <li key={item.id} className="flex justify-between">
                                <span>
                                  {item.quantity}x {item.product_name_hi} ({item.weight})
                                </span>
                                <span>{formatPrice(item.unit_price * item.quantity)}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {accountTab === 'addresses' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-gray-800">Saved Addresses</h3>
                  <button
                    onClick={() => setShowAddAddress((prev) => !prev)}
                    className="text-sm font-semibold text-primary inline-flex items-center gap-1 hover:underline"
                  >
                    <Plus className="w-4 h-4" />
                    {showAddAddress ? 'Cancel' : 'Add Address'}
                  </button>
                </div>

                {showAddAddress && (
                  <form
                    onSubmit={handleAddAddress}
                    className="p-4 rounded-xl border border-primary/20 bg-primary/5 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        required
                        placeholder="Label (Home / Office)"
                        value={newAddress.label}
                        onChange={(e) =>
                          setNewAddress({ ...newAddress, label: e.target.value })
                        }
                        className="rounded-lg border border-gray-300 bg-white p-2.5 text-sm"
                      />
                      <input
                        required
                        placeholder="Full Name"
                        value={newAddress.full_name}
                        onChange={(e) =>
                          setNewAddress({ ...newAddress, full_name: e.target.value })
                        }
                        className="rounded-lg border border-gray-300 bg-white p-2.5 text-sm"
                      />
                      <input
                        required
                        pattern="[0-9]{10}"
                        placeholder="10-digit Phone"
                        value={newAddress.phone}
                        onChange={(e) =>
                          setNewAddress({
                            ...newAddress,
                            phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                          })
                        }
                        className="rounded-lg border border-gray-300 bg-white p-2.5 text-sm"
                      />
                      <input
                        required
                        pattern="[0-9]{6}"
                        placeholder="6-digit PIN Code"
                        value={newAddress.pincode}
                        onChange={(e) =>
                          setNewAddress({
                            ...newAddress,
                            pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                          })
                        }
                        className="rounded-lg border border-gray-300 bg-white p-2.5 text-sm"
                      />
                    </div>
                    <textarea
                      required
                      rows={2}
                      placeholder="Full street address"
                      value={newAddress.street}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, street: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm"
                    />
                    <input
                      placeholder="Landmark (optional)"
                      value={newAddress.landmark}
                      onChange={(e) =>
                        setNewAddress({ ...newAddress, landmark: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm"
                    />
                    <button type="submit" className="btn-primary py-2 px-5 text-sm">
                      Save Address
                    </button>
                  </form>
                )}

                {loadingAddresses ? (
                  <div className="py-10 flex justify-center">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  </div>
                ) : addresses.length === 0 ? (
                  <p className="text-sm text-gray-500 py-8 text-center">
                    No saved addresses yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="rounded-xl border border-gray-200 p-4 flex justify-between gap-4"
                      >
                        <div className="text-sm space-y-0.5">
                          <p className="font-bold text-primary">
                            {addr.label} — {addr.full_name}
                          </p>
                          <p className="text-gray-700">{addr.street}</p>
                          {addr.landmark && (
                            <p className="text-gray-500">Landmark: {addr.landmark}</p>
                          )}
                          <p className="text-gray-600">
                            PIN: {addr.pincode} • {addr.phone}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeleteAddress(addr.id)}
                          aria-label="Delete address"
                          className="text-red-400 hover:text-red-600 p-1 h-fit"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AccountModal;

