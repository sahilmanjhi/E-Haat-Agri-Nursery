import { fetchProductDetail } from '../services/api';
import React, { useState, useEffect } from 'react';
import { X, Star, Sun, Droplets, ShieldCheck, Heart, ShoppingBag, Truck, Award, Check, Lock } from 'lucide-react';

export default function ProductQuickViewModal({ 
  product, 
  onClose, 
  onAddToCart, 
  isWishlisted, 
  onToggleWishlist,
  user,
  onOpenAuth
}) {
  if (!product) return null;

  const galleryImages = (product.gallery && product.gallery.length > 0)
    ? product.gallery
    : [product.image, product.imageHover].filter(Boolean);

  const [selectedPotOption, setSelectedPotOption] = useState('with_pot'); // 'with_pot' | 'without_pot'
  const [selectedSize, setSelectedSize] = useState(
    product.sizeOptions ? product.sizeOptions[0] : null
  );
  const [quantity, setQuantity] = useState(1);
  const [liveProduct, setLiveProduct] = useState(product);

  useEffect(() => {
    setLiveProduct(product);
    if (product) {
      const pid = product.rawId || product.id;
      if (pid) {
        fetchProductDetail(pid).then(res => {
          if (res) {
            const pData = res.product || res;
            setLiveProduct(prev => ({ ...prev, ...pData }));
          }
        }).catch(() => {});
      }
    }
  }, [product]);

  const hasPotOptions = Boolean(liveProduct.potOptionEnabled || liveProduct.pot_option_enabled);
  const priceWithPot = Number(liveProduct.priceWithPot ?? liveProduct.price_with_pot ?? liveProduct.withPotPrice ?? liveProduct.price ?? 0);
  const priceWithoutPot = Number(liveProduct.priceWithoutPot ?? liveProduct.price_without_pot ?? liveProduct.withoutPotPrice ?? liveProduct.price ?? 0);
  const regularPrice = Number(liveProduct.price || 0);

  const activeUnitPrice = hasPotOptions
    ? (selectedPotOption === 'without_pot' ? priceWithoutPot : priceWithPot)
    : regularPrice;

  const selectedPot = hasPotOptions ? {
    id: selectedPotOption,
    type: selectedPotOption,
    name: selectedPotOption === 'without_pot' ? 'Without Pot' : 'With Pot',
    price: activeUnitPrice
  } : null;

  const totalPrice = activeUnitPrice * quantity;

  const [selectedImage, setSelectedImage] = useState(galleryImages[0] || product.image);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    if (product) {
      const imgs = (product.gallery && product.gallery.length > 0)
        ? product.gallery
        : [product.image, product.imageHover].filter(Boolean);
      setSelectedImage(imgs[0] || product.image);
      setIsFading(false);
    }
  }, [product]);

  const handleSelectThumbnail = (imgUrl) => {
    if (imgUrl === selectedImage) return;
    setIsFading(true);
    setTimeout(() => {
      setSelectedImage(imgUrl);
      setIsFading(false);
    }, 200);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: '860px' }} onClick={e => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
          <X size={20} />
        </button>

        <div className="modal-grid-container">
          
          {/* Left Column: Product Image Gallery */}
          <div>
            <div className="product-gallery-layout">
              
              {/* Vertical Thumbnails Column (Horizontal on Mobile) */}
              <div className="product-thumbnails-column">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`gallery-thumbnail-item ${selectedImage === imgUrl ? 'active' : ''}`}
                    onClick={() => handleSelectThumbnail(imgUrl)}
                    title={`View thumbnail ${idx + 1}`}
                  >
                    <img 
                      src={imgUrl} 
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      onError={(e) => {
                        e.target.src = product.image;
                      }}
                    />
                  </button>
                ))}
              </div>

              {/* Large Main Product Preview Image */}
              <div className="product-main-preview-box">
                <img 
                  src={selectedImage} 
                  alt={product.name} 
                  className={isFading ? 'fading' : ''}
                  onError={(e) => {
                    e.target.src = product.image;
                  }}
                />
              </div>

            </div>

            {/* Guarantees */}
            <div style={{
              marginTop: '20px',
              background: '#EBF5F0',
              padding: '14px',
              borderRadius: '8px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              fontSize: '0.8rem',
              color: '#0A4C36',
              fontWeight: '600'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={16} />
                <span>100% Healthy Plant Guarantee (7-Day Free Replacement)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Truck size={16} />
                <span>Safe 5-Layer Ventilated Eco Packaging</span>
              </div>
            </div>
          </div>

          {/* Right Column: Details & Pot Options */}
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#00B566', textTransform: 'uppercase', marginBottom: '4px' }}>
              {product.category}
            </div>

            <h2 style={{ fontSize: '1.6rem', color: '#0A4C36', marginBottom: '4px' }}>
              {product.name}
            </h2>
            <div style={{ fontSize: '0.85rem', italic: 'true', color: '#64748B', marginBottom: '12px' }}>
              {product.botanicalName}
            </div>

            {/* Rating */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', color: '#FED02F' }}>
                <Star size={16} fill="#FED02F" stroke="#FED02F" />
              </div>
              <span style={{ fontWeight: '700', fontSize: '0.9rem' }}>{product.rating}</span>
              <span style={{ color: '#64748B', fontSize: '0.85rem' }}>({product.reviewsCount} verified reviews)</span>
            </div>

            {/* Price */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '20px' }}>
              <span style={{ fontSize: '1.8rem', fontWeight: '800', color: '#0A4C36' }}>
                ₹{totalPrice}
              </span>
              {product.originalPrice && (
                <span style={{ fontSize: '1.1rem', textDecoration: 'line-through', color: '#64748B' }}>
                  ₹{product.originalPrice * quantity}
                </span>
              )}
              {product.discount && (
                <span style={{ background: '#FED02F', color: '#000', fontSize: '0.75rem', fontWeight: '800', padding: '2px 8px', borderRadius: '4px' }}>
                  {product.discount}% OFF
                </span>
              )}
            </div>

            {/* Stock Availability */}
            <div style={{ marginBottom: '14px' }}>
              {(!product.inStock || product.stockQuantity <= 0 || product.stockStatus === 'Out of Stock') ? (
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#DC2626', background: '#FEE2E2', padding: '4px 12px', borderRadius: '20px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  ✕ Out of Stock
                </span>
              ) : (
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#064E35', background: '#E8F5E9', padding: '4px 12px', borderRadius: '20px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  ✓ In Stock ({product.stockQuantity !== undefined ? `${product.stockQuantity} units available` : 'Available'})
                </span>
              )}
            </div>

            {/* Pot Options */}
            {hasPotOptions && (
              <div style={{ marginBottom: '18px' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: '700', marginBottom: '8px', color: '#1C1C1C' }}>
                  Select Planter Option: <span style={{ color: '#0A4C36' }}>{selectedPotOption === 'without_pot' ? 'Without Pot' : 'With Pot'}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedPotOption('with_pot')}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: selectedPotOption === 'with_pot' ? '2px solid #0A4C36' : '1px solid #CBD5E1',
                      background: selectedPotOption === 'with_pot' ? '#EBF5F0' : '#FFF',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                      <span style={{ fontWeight: '700', fontSize: '0.9rem', color: '#0A4C36' }}>With Pot</span>
                      <span style={{ fontWeight: '800', fontSize: '0.95rem', color: '#0A4C36' }}>₹{priceWithPot}</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '3px' }}>Live healthy plant in pot</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedPotOption('without_pot')}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: selectedPotOption === 'without_pot' ? '2px solid #0A4C36' : '1px solid #CBD5E1',
                      background: selectedPotOption === 'without_pot' ? '#EBF5F0' : '#FFF',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                      <span style={{ fontWeight: '700', fontSize: '0.9rem', color: '#0A4C36' }}>Without Pot</span>
                      <span style={{ fontWeight: '800', fontSize: '0.95rem', color: '#0A4C36' }}>₹{priceWithoutPot}</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '3px' }}>In eco nursery grow bag</span>
                  </button>
                </div>
              </div>
            )}

            {/* Size Options */}
            {product.sizeOptions && (
              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: '700', marginBottom: '8px' }}>
                  Select Plant Size:
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {product.sizeOptions.map(sz => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '6px',
                        border: selectedSize === sz ? '2px solid #0A4C36' : '1px solid #CBD5E1',
                        background: selectedSize === sz ? '#EBF5F0' : '#FFF',
                        fontSize: '0.85rem',
                        fontWeight: '600'
                      }}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector & Add to Cart */}
            <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                border: '1.5px solid #CBD5E1',
                borderRadius: '6px',
                padding: '0 8px'
              }}>
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  style={{ padding: '8px', fontSize: '1.1rem', fontWeight: '700' }}
                >
                  -
                </button>
                <span style={{ width: '30px', textAlign: 'center', fontWeight: '700' }}>{quantity}</span>
                <button 
                  onClick={() => setQuantity(quantity + 1)}
                  style={{ padding: '8px', fontSize: '1.1rem', fontWeight: '700' }}
                >
                  +
                </button>
              </div>

              {(!product.inStock || product.stockQuantity <= 0 || product.stockStatus === 'Out of Stock') ? (
                <button 
                  className="btn-primary" 
                  style={{ flex: 1, justifyContent: 'center', backgroundColor: '#94A3B8', cursor: 'not-allowed' }}
                  disabled
                >
                  <span>Out of Stock</span>
                </button>
              ) : (
                <button 
                  className="btn-primary" 
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => {
                    onAddToCart(liveProduct, selectedPot, selectedSize, quantity);
                    onClose();
                  }}
                >
                  <ShoppingBag size={18} />
                  <span>Add {quantity} to Cart • ₹{totalPrice}</span>
                </button>
              )}

              <button 
                className="wishlist-btn" 
                style={{ position: 'static', width: '48px', height: '48px' }}
                onClick={() => onToggleWishlist(product)}
              >
                <Heart size={20} fill={isWishlisted ? '#E11D48' : 'none'} />
              </button>
            </div>

            {/* Plant Care Details Breakdown */}
            {product.careSpecs && (
              <div style={{
                borderTop: '1px solid #E2E8F0',
                paddingTop: '16px'
              }}>
                <h4 style={{ fontSize: '0.95rem', color: '#0A4C36', marginBottom: '10px' }}>
                  🌿 Plant Care & Specifications
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.8rem' }}>
                  <div style={{ background: '#F8FAF8', padding: '8px', borderRadius: '6px' }}>
                    <strong style={{ color: '#0A4C36' }}>☀️ Light:</strong> {product.careSpecs.sunlight}
                  </div>
                  <div style={{ background: '#F8FAF8', padding: '8px', borderRadius: '6px' }}>
                    <strong style={{ color: '#0A4C36' }}>💧 Water:</strong> {product.careSpecs.watering}
                  </div>
                  <div style={{ background: '#F8FAF8', padding: '8px', borderRadius: '6px' }}>
                    <strong style={{ color: '#0A4C36' }}>🌡️ Humidity:</strong> {product.careSpecs.humidity}
                  </div>
                  <div style={{ background: '#F8FAF8', padding: '8px', borderRadius: '6px' }}>
                    <strong style={{ color: '#0A4C36' }}>🧪 Fertilizer:</strong> {product.careSpecs.fertilizer}
                  </div>
                </div>
              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
}
