import React, { useState, useEffect } from 'react';
import { X, Star, ShoppingCart, MessageSquare, Loader2, Trash2 } from 'lucide-react';
import { useStore } from '../store/useStore';
import { supabase, isSupabaseConfigured, getAuthErrorMessage } from '../lib/supabase';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { formatPrice } from '../data/products';

const ProductDetailModal = ({ isOpen, onClose, product }) => {
  const user = useStore((state) => state.user);
  const profile = useStore((state) => state.profile);
  const addToCart = useStore((state) => state.addToCart);
  const setIsCartOpen = useStore((state) => state.setIsCartOpen);
  const setIsAuthOpen = useStore((state) => state.setIsAuthOpen);

  const [selectedWeightIdx, setSelectedWeightIdx] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [reviewsError, setReviewsError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, text: '' });
  const [showReviewForm, setShowReviewForm] = useState(false);

  useEffect(() => {
    if (!isOpen || !product?.id || !isSupabaseConfigured || !supabase) {
      return;
    }

    let cancelled = false;
    setLoadingReviews(true);
    setReviewsError('');

    supabase
      .from('reviews')
      .select('id, user_id, author_name, rating, comment, created_at')
      .eq('product_id', product.id)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!cancelled) {
          if (error) {
            setReviewsError(getAuthErrorMessage(error));
          } else {
            setReviews(data || []);
          }
          setLoadingReviews(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, product?.id]);

  if (!isOpen || !product) return null;

  const hasVariants = product.variants && product.variants.length > 0;
  const currentVariant = hasVariants
    ? product.variants[selectedWeightIdx] || product.variants[0]
    : null;

  const averageRating =
    reviews.length > 0
      ? (
        reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) /
        reviews.length
      ).toFixed(1)
      : null;

  const handleAddToCart = () => {
    if (!hasVariants || !currentVariant || !product.inStock) {
      toast.error('Currently unavailable.');
      return;
    }
    addToCart(product.id, currentVariant.weight);
    toast.success(`${product.nameEn} added to cart`);
    setIsCartOpen(true);
    onClose();
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      setIsAuthOpen(true);
      toast.error('Please login to submit a review');
      return;
    }
    if (!isSupabaseConfigured || !supabase) {
      toast.error(getAuthErrorMessage());
      return;
    }

    const authorName =
      profile?.full_name?.trim() ||
      user.email?.split('@')[0] ||
      'Verified Customer';

    setSubmittingReview(true);
    const { data, error } = await supabase
      .from('reviews')
      .insert({
        user_id: user.id,
        product_id: product.id,
        author_name: authorName,
        rating: newReview.rating,
        comment: newReview.text.trim(),
      })
      .select('id, user_id, author_name, rating, comment, created_at')
      .single();

    if (error) {
      toast.error(getAuthErrorMessage(error));
    } else {
      setReviews((prev) => [data, ...prev]);
      setNewReview({ rating: 5, text: '' });
      setShowReviewForm(false);
      toast.success('Review submitted successfully!');
    }
    setSubmittingReview(false);
  };

  const handleDeleteReview = async (reviewId) => {
    if (!isSupabaseConfigured || !supabase || !user?.id) return;
    const { error } = await supabase
      .from('reviews')
      .delete()
      .eq('id', reviewId);
    if (error) {
      toast.error(getAuthErrorMessage(error));
      return;
    }
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    toast.success('Review deleted');
  };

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
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white rounded-2xl shadow-xl w-full max-w-3xl relative z-10 overflow-hidden flex flex-col max-h-full"
        >
          <div className="p-4 border-b flex justify-between items-center bg-surface sticky top-0 z-20">
            <h2 className="text-xl font-heading font-bold text-primary">
              {product.nameHi}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="overflow-y-auto">
            <div className="flex flex-col md:flex-row p-6 gap-8 border-b">
              <div className="w-full md:w-1/2 aspect-square bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                <img
                  src={`/images/${product.image}.jpg`}
                  alt={product.nameEn}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 flex flex-col">
                <h3 className="text-3xl font-heading font-bold text-primary mb-1">
                  {product.nameHi}
                </h3>
                <p className="text-gray-500 mb-4">{product.nameEn}</p>

                {averageRating && (
                  <div className="flex items-center gap-2 mb-6">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-5 h-5 ${i < Math.round(Number(averageRating))
                              ? 'fill-current'
                              : 'text-gray-300'
                            }`}
                        />
                      ))}
                    </div>
                    <span className="text-gray-600 font-medium">
                      {averageRating}
                    </span>
                    <span className="text-gray-400">
                      ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                    </span>
                  </div>
                )}

                {hasVariants && currentVariant && (
                  <div className="mb-6">
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Select Weight:
                    </p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {product.variants.map((variant, idx) => (
                        <button
                          key={variant.weight}
                          onClick={() => setSelectedWeightIdx(idx)}
                          className={`px-4 py-2 text-sm font-medium rounded-full border transition-colors ${selectedWeightIdx === idx
                              ? 'bg-primary text-white border-primary'
                              : 'bg-white text-gray-700 border-gray-300 hover:border-primary'
                            }`}
                        >
                          {variant.weight}
                        </button>
                      ))}
                    </div>
                    <div className="text-3xl font-bold text-[#D4A017]">
                      {formatPrice(currentVariant.price)}
                    </div>
                  </div>
                )}

                <div className="mt-auto pt-6 border-t border-gray-100">
                  <button
                    onClick={handleAddToCart}
                    disabled={!product.inStock || !hasVariants}
                    className="w-full btn-primary py-4 text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    {product.inStock ? 'Add to Cart' : 'Out of stock'}
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 bg-gray-50">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-primary" /> Customer Reviews
                </h3>
                {user ? (
                  <button
                    onClick={() => setShowReviewForm(!showReviewForm)}
                    className="text-primary font-medium hover:underline text-sm"
                  >
                    Write a Review
                  </button>
                ) : (
                  <button
                    onClick={() => setIsAuthOpen(true)}
                    className="text-primary font-medium hover:underline text-sm"
                  >
                    Login to Review
                  </button>
                )}
              </div>

              {showReviewForm && (
                <form
                  onSubmit={handleSubmitReview}
                  className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6"
                >
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rating
                    </label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() =>
                            setNewReview({ ...newReview, rating: star })
                          }
                          className={`p-1 ${star <= newReview.rating
                              ? 'text-yellow-400'
                              : 'text-gray-300'
                            }`}
                        >
                          <Star className="w-8 h-8 fill-current" />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Your Review
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={newReview.text}
                      onChange={(e) =>
                        setNewReview({ ...newReview, text: e.target.value })
                      }
                      className="w-full border border-gray-300 rounded-md p-2.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                      placeholder="Tell us what you think..."
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowReviewForm(false)}
                      className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="btn-primary px-4 py-2 text-sm inline-flex items-center gap-2 disabled:opacity-60"
                    >
                      {submittingReview && (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      )}
                      Submit Review
                    </button>
                  </div>
                </form>
              )}

              {loadingReviews ? (
                <div className="py-8 flex justify-center">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : reviewsError ? (
                <p className="text-sm text-red-600 py-6 text-center">
                  Could not load reviews: {reviewsError}
                </p>
              ) : reviews.length === 0 ? (
                <p className="text-sm text-gray-500 py-6 text-center">
                  No reviews yet. Be the first to share your taste!
                </p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div
                      key={review.id}
                      className="bg-white p-4 rounded-xl shadow-sm border border-gray-100"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-bold text-gray-800">
                            {review.author_name}
                          </p>
                          <div className="flex text-yellow-400 mt-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3 h-3 ${i < review.rating
                                    ? 'fill-current'
                                    : 'text-gray-300'
                                  }`}
                              />
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-400">
                            {new Date(review.created_at).toLocaleDateString('en-IN')}
                          </span>
                          {user?.id && review.user_id === user.id && (
                            <button
                              type="button"
                              onClick={() => handleDeleteReview(review.id)}
                              aria-label="Delete review"
                              className="text-red-400 hover:text-red-600 p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-gray-600 text-sm mt-2">{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ProductDetailModal;
