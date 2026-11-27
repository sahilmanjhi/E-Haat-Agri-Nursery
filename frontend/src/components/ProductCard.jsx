import React from 'react';
import { Heart, Star, ShoppingBag, Eye, Sun, Droplets, ShieldAlert, Lock } from 'lucide-react';

export default function ProductCard({ 
  product, 
  onQuickView, 
  onAddToCart, 
  isWishlisted, 
  onToggleWishlist,
  user,
  onOpenAuth
}) {
  return (
    <div className="product-card">
      {/* Badges & Wishlist */}
      {(!product.inStock || product.stockQuantity <= 0 || product.stockStatus === 'Out of Stock') ? (
        <div className="card-badge" style={{ backgroundColor: '#DC2626', color: '#FFFFFF' }}>Out of Stock</div>
      ) : (
        product.tag && <div className="card-badge">{product.tag}</div>
      )}

      <button 
        className={`wishlist-btn ${isWishlisted ? 'active' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          onToggleWishlist(product);
        }}
        title="Add to Wishlist"
      >
        <Heart size={18} fill={isWishlisted ? '#E11D48' : 'none'} />
      </button>

      {/* Image Container */}
      <div className="card-image-container" onClick={() => onQuickView(product)} style={{ cursor: 'pointer' }}>
        <img 
          className="card-product-img" 
          src={product.image} 
          alt={product.name} 
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/images/placeholder_plant.png";
          }}
        />
        
        <button 
          className="quick-view-overlay-btn"
          onClick={(e) => {
            e.stopPropagation();
            onQuickView(product);
          }}
        >
          <Eye size={16} />
          <span>Quick View</span>
        </button>
      </div>

      {/* Content */}
      <div className="card-content">
        <div className="card-category">{product.category}</div>
        <div 
          className="card-title" 
          onClick={() => onQuickView(product)} 
          style={{ cursor: 'pointer' }}
        >
          {product.name}
        </div>
        <div className="card-botanical">{product.botanicalName}</div>

        {/* Quick Plant Care Specs */}
        <div className="card-care-specs">
          <div className="care-spec-item" title="Sunlight Requirement">
            <Sun size={13} className="care-spec-icon care-spec-icon-sun" style={{ color: '#EAB308' }} />
            <span>{product.light && product.light !== 'N/A' ? product.light.split(' ')[0] : 'Balcony'}</span>
          </div>
          <span className="care-spec-divider" aria-hidden="true" />
          <div className="care-spec-item" title="Water Frequency">
            <Droplets size={13} className="care-spec-icon care-spec-icon-water" style={{ color: '#0284C7' }} />
            <span>{product.water && product.water !== 'N/A' ? product.water.split(' ')[0] : 'Soil'}</span>
          </div>
          {product.petFriendly && (
            <>
              <span className="care-spec-divider" aria-hidden="true" />
              <div className="care-spec-item care-spec-item-pet" style={{ color: '#00B566' }} title="Pet Friendly">
                <span>🐾 Pet Safe</span>
              </div>
            </>
          )}
        </div>

        {/* Rating */}
        <div className="card-rating">
          <div className="stars">
            <Star size={14} fill="#FED02F" stroke="#FED02F" />
            <span style={{ marginLeft: '4px', color: '#1C1C1C', fontWeight: '700' }}>{product.rating}</span>
          </div>
          <span className="reviews">({product.reviewsCount} reviews)</span>
        </div>

        {/* Pot Options Tag */}
        {(product.potOptionEnabled || product.pot_option_enabled) ? (
          <div className="card-pot-options-tag">
            <span>🪴 With Pot: <strong>₹{product.priceWithPot || product.withPotPrice || product.price}</strong></span>
            <span className="card-pot-dot">•</span>
            <span>🌱 Without: <strong>₹{product.priceWithoutPot || product.withoutPotPrice || 0}</strong></span>
          </div>
        ) : null}

        {/* Price & Action */}
        <div className="card-bottom">
          <div className="price-group">
            <div className="price-current">₹{product.price}</div>
            {product.originalPrice && (
              <div className="price-original">₹{product.originalPrice}</div>
            )}
          </div>

          {(!product.inStock || product.stockQuantity <= 0 || product.stockStatus === 'Out of Stock') ? (
            <button 
              className="add-cart-btn disabled"
              disabled
              style={{ backgroundColor: '#94A3B8', cursor: 'not-allowed', color: '#FFFFFF' }}
              title="Currently Out of Stock"
            >
              <span>Sold Out</span>
            </button>
          ) : (
            <button 
              className="add-cart-btn"
              onClick={() => {
                const defaultPot = (product.potOptionEnabled || product.pot_option_enabled) ? {
                  id: 'with_pot',
                  type: 'with_pot',
                  name: 'With Pot',
                  price: Number(product.priceWithPot ?? product.withPotPrice ?? product.price)
                } : null;
                onAddToCart(product, defaultPot);
              }}
              title="Add to Cart"
            >
              <ShoppingBag size={16} />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
