import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  ArrowLeft,
  Users,
  Package,
  RefreshCw,
  Loader2,
  CheckCircle2,
  MessageSquare,
  Star,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore } from '../store/useStore';
import {
  supabase,
  isSupabaseConfigured,
  isAdminUser,
  ADMIN_EMAILS,
  getAuthErrorMessage,
} from '../lib/supabase';
import { formatPrice, getProductById } from '../data/products';

const ORDER_STATUSES = ['Placed', 'Packed', 'Shipped', 'Delivered'];

const STATUS_STYLE = {
  Placed: 'bg-amber-100 text-amber-800 border-amber-200',
  Packed: 'bg-blue-100 text-blue-800 border-blue-200',
  Shipped: 'bg-purple-100 text-purple-800 border-purple-200',
  Delivered: 'bg-green-100 text-green-800 border-green-200',
};

const AdminPage = () => {
  const user = useStore((state) => state.user);
  const authLoading = useStore((state) => state.authLoading);
  const setIsAuthOpen = useStore((state) => state.setIsAuthOpen);

  const [tab, setTab] = useState('orders'); // orders | users | reviews
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const authorized = isAdminUser(user);

  const fetchAdminData = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase || !authorized) return;
    setLoadingData(true);

    const [ordersRes, usersRes, reviewsRes] = await Promise.all([
      supabase
        .from('orders')
        .select('*, order_items(*)')
        .order('created_at', { ascending: false }),
      supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('reviews')
        .select('*')
        .order('created_at', { ascending: false }),
    ]);

    if (ordersRes.error) {
      toast.error(getAuthErrorMessage(ordersRes.error));
    } else {
      setOrders(ordersRes.data || []);
    }

    if (usersRes.error) {
      toast.error(getAuthErrorMessage(usersRes.error));
    } else {
      setUsers(usersRes.data || []);
    }

    if (reviewsRes.error) {
      toast.error(getAuthErrorMessage(reviewsRes.error));
    } else {
      setReviews(reviewsRes.data || []);
    }

    setLoadingData(false);
  }, [authorized]);

  const handleDeleteReview = async (reviewId) => {
    if (!isSupabaseConfigured || !supabase || !authorized) return;
    const { error } = await supabase.from('reviews').delete().eq('id', reviewId);
    if (error) {
      toast.error(getAuthErrorMessage(error));
    } else {
      setReviews((prev) => prev.filter((review) => review.id !== reviewId));
      toast.success('Review deleted');
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const handleStatusChange = async (orderId, nextStatus) => {
    if (!isSupabaseConfigured || !supabase || !authorized) return;
    setUpdatingOrderId(orderId);
    const { error } = await supabase
      .from('orders')
      .update({ status: nextStatus })
      .eq('id', orderId);

    if (error) {
      toast.error(getAuthErrorMessage(error));
    } else {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: nextStatus } : order
        )
      );
      toast.success(`Order status updated to ${nextStatus}`);
    }
    setUpdatingOrderId(null);
  };

  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 shadow-sm p-8 text-center space-y-4">
          <ShieldAlert className="w-12 h-12 text-amber-600 mx-auto" />
          <h1 className="text-2xl font-heading font-bold text-primary">
            Admin Login Required
          </h1>
          <p className="text-sm text-gray-600">
            Please sign in with the authorized admin email to view orders and
            users.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              onClick={() => setIsAuthOpen(true)}
              className="btn-primary py-2.5 px-6 text-sm"
            >
              Sign In
            </button>
            <Link to="/" className="btn-secondary py-2.5 px-6 text-sm">
              Back to Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-red-200 shadow-sm p-8 text-center space-y-4">
          <ShieldAlert className="w-12 h-12 text-red-600 mx-auto" />
          <h1 className="text-2xl font-heading font-bold text-red-700">
            Access Denied
          </h1>
          <p className="text-sm text-gray-600">
            Signed in as <strong>{user.email}</strong>. This dashboard is
            restricted to the store owners ({ADMIN_EMAILS.join(', ')}).
          </p>
          <Link to="/" className="btn-primary py-2.5 px-6 text-sm inline-flex">
            Return to Storefront
          </Link>
        </div>
      </div>
    );
  }

  const totalRevenue = orders.reduce(
    (sum, order) => sum + Number(order.total_amount || 0),
    0
  );
  const pendingCount = orders.filter((order) => order.status !== 'Delivered').length;
  const userById = new Map(users.map((profile) => [profile.id, profile]));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-[75vh]">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Store
          </Link>
          <h1 className="text-3xl md:text-4xl font-heading font-bold text-primary">
            Admin Dashboard
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Signed in as {user.email}
          </p>
        </div>
        <button
          onClick={fetchAdminData}
          disabled={loadingData}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-primary/20 bg-white hover:bg-primary/5 text-sm font-semibold text-primary disabled:opacity-60"
        >
          <RefreshCw
            className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`}
          />
          Refresh
        </button>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
            Total Orders
          </p>
          <p className="text-2xl font-bold text-primary mt-1">{orders.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
            Active Orders
          </p>
          <p className="text-2xl font-bold text-amber-700 mt-1">{pendingCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
            Total Revenue
          </p>
          <p className="text-2xl font-bold text-primary mt-1">
            {formatPrice(totalRevenue)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
            Registered Users
          </p>
          <p className="text-2xl font-bold text-primary mt-1">{users.length}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        <button
          onClick={() => setTab('orders')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
            tab === 'orders'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Package className="w-4 h-4" />
          Orders ({orders.length})
        </button>
        <button
          onClick={() => setTab('users')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
            tab === 'users'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Users className="w-4 h-4" />
          Users ({users.length})
        </button>
        <button
          onClick={() => setTab('reviews')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
            tab === 'reviews'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          Reviews ({reviews.length})
        </button>
      </div>

      {loadingData ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-primary" />
        </div>
      ) : tab === 'orders' ? (
        orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500">
            No orders placed yet.
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const customer = userById.get(order.user_id);
              const addr = order.delivery_address || {};
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">
                          #{order.id.slice(0, 8)}
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(order.created_at).toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                          {order.payment_status} ({order.payment_method})
                        </span>
                      </div>
                      <p className="font-bold text-gray-900">
                        {addr.name || customer?.full_name || 'Customer'} •{' '}
                        <span className="font-medium text-gray-600">
                          {order.phone || addr.phone || customer?.phone || 'No phone'}
                        </span>
                      </p>
                      {customer?.email && (
                        <p className="text-xs text-gray-500">{customer.email}</p>
                      )}
                      <p className="text-sm text-gray-700">
                        {addr.street}
                        {addr.landmark ? `, ${addr.landmark}` : ''}
                        {addr.pincode ? ` — ${addr.pincode}` : ''}
                      </p>
                      {order.notes && (
                        <p className="text-xs text-amber-800 bg-amber-50 rounded-md px-2.5 py-1 inline-block">
                          Note: {order.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end gap-2">
                      <p className="text-xl font-bold text-primary">
                        {formatPrice(order.total_amount)}
                      </p>
                      <div className="flex items-center gap-2">
                        {updatingOrderId === order.id ? (
                          <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-gray-400" />
                        )}
                        <select
                          value={order.status}
                          disabled={updatingOrderId === order.id}
                          onChange={(e) =>
                            handleStatusChange(order.id, e.target.value)
                          }
                          aria-label={`Order status for ${order.id.slice(0, 8)}`}
                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold outline-none cursor-pointer ${
                            STATUS_STYLE[order.status] ||
                            'bg-gray-100 text-gray-800 border-gray-200'
                          }`}
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {order.order_items?.length > 0 && (
                    <div className="border-t border-gray-100 pt-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                        Items
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                        {order.order_items.map((item) => (
                          <div
                            key={item.id}
                            className="flex justify-between bg-gray-50 rounded-lg px-3 py-2"
                          >
                            <span>
                              {item.quantity}x {item.product_name_hi} ({item.weight})
                            </span>
                            <span className="font-semibold">
                              {formatPrice(item.unit_price * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : tab === 'reviews' ? (
        reviews.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500">
            No customer reviews yet.
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => {
              const product = getProductById(review.product_id);
              return (
                <div
                  key={review.id}
                  className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-gray-900">
                        {review.author_name}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                        {product ? product.nameHi : review.product_id}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(review.created_at).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < review.rating ? 'fill-current' : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-gray-700 pt-1">{review.comment}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteReview(review.id)}
                    aria-label="Delete review"
                    className="text-red-400 hover:text-red-600 p-2 h-fit rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-gray-500">
                    No users found yet.
                  </td>
                </tr>
              ) : (
                users.map((profile) => (
                  <tr key={profile.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {profile.full_name || '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{profile.email}</td>
                    <td className="px-4 py-3 text-gray-700">
                      {profile.phone || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          profile.role === 'admin'
                            ? 'bg-primary/10 text-primary'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {profile.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(profile.created_at).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminPage;

