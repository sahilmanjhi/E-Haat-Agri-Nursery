const API_BASE = '/api';
const CUSTOMER_AUTH_TOKEN_KEY = 'itmu_customer_token';
const ADMIN_AUTH_TOKEN_KEY = 'itmu_admin_token';

/**
 * Customer JWT Bearer token helpers (strictly isolated from admin portal)
 */
export function getCustomerAuthToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(CUSTOMER_AUTH_TOKEN_KEY) || null;
}

export function setCustomerAuthToken(token) {
  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem(CUSTOMER_AUTH_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(CUSTOMER_AUTH_TOKEN_KEY);
  }
}

export function removeCustomerAuthToken() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CUSTOMER_AUTH_TOKEN_KEY);
  localStorage.removeItem('itmu_auth_token');
}

export function getCustomerAuthHeaders(headers = {}) {
  const merged = { ...headers };
  const token = getCustomerAuthToken();
  if (token) {
    merged['Authorization'] = `Bearer ${token}`;
  }
  return merged;
}

/**
 * Administrator JWT Bearer token helpers (strictly isolated from customer storefront)
 */
export function getAdminAuthToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ADMIN_AUTH_TOKEN_KEY) || null;
}

export function setAdminAuthToken(token) {
  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem(ADMIN_AUTH_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(ADMIN_AUTH_TOKEN_KEY);
  }
}

export function removeAdminAuthToken() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(ADMIN_AUTH_TOKEN_KEY);
}

export function getAdminAuthHeaders(headers = {}) {
  const merged = { ...headers };
  const token = getAdminAuthToken();
  if (token) {
    merged['Authorization'] = `Bearer ${token}`;
  }
  return merged;
}

// Backward-compatible helpers defaulting to customer authentication
export function getAuthToken() {
  return getCustomerAuthToken();
}

export function setAuthToken(token) {
  setCustomerAuthToken(token);
}

export function removeAuthToken() {
  removeCustomerAuthToken();
}

export function getAuthHeaders(headers = {}) {
  return getCustomerAuthHeaders(headers);
}

// Cross-tab broadcast channel for instantaneous zero-latency synchronization
const syncChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('ehaat_sync') : null;

/**
 * Broadcast notification that backend database state has changed,
 * so the customer website and all open tabs immediately reload live data.
 */
export function notifyDataChanged() {
  // Clear any in-flight promises so next call immediately gets fresh database records
  inFlightCategoriesPromise = null;
  inFlightProductsPromise = null;

  if (typeof window !== 'undefined') {
    // 1. Same-window listeners
    window.dispatchEvent(new CustomEvent('ehaat_data_changed'));

    // 2. Cross-tab localStorage fallback
    try {
      localStorage.setItem('ehaat_data_sync_timestamp', Date.now().toString());
    } catch (e) {}

    // 3. Instant BroadcastChannel notification across all open tabs
    if (syncChannel) {
      try {
        syncChannel.postMessage({ type: 'DATA_CHANGED', timestamp: Date.now() });
      } catch (e) {}
    }
  }
}


/**
 * Health check: verify if the Django backend is online and responding.
 */
// Request deduplication cache for concurrent in-flight calls
let inFlightCategoriesPromise = null;
let inFlightProductsPromise = null;

export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE}/health/`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const result = await res.json();
    // Do NOT notifyDataChanged on a simple health probe to avoid infinite sync cascades
    return result;
  } catch (err) {
    console.warn('[Backend] Health check failed, falling back to local mode:', err.message);
    return { status: 'offline', connected: false };
  }
}

/**
 * Fetch categories from Django backend (with local fallback and in-flight deduplication).
 */
export async function fetchCategories() {
  if (inFlightCategoriesPromise) {
    return inFlightCategoriesPromise;
  }

  inFlightCategoriesPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE}/categories/`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.categories && Array.isArray(data.categories)) {
        // Include 'all' category at the beginning
        return [{ id: 'all', name: 'All Products' }, ...data.categories];
      }
    } catch (err) {
      console.warn('[Backend] Categories fetch failed:', err.message);
    } finally {
      inFlightCategoriesPromise = null;
    }
    return [];
  })();

  return inFlightCategoriesPromise;
}

/**
 * Fetch products from Django backend with query filters (with in-flight deduplication for default catalog).
 */
export async function fetchProducts({ category = 'all', room = 'all', sort = 'popular', search = '' } = {}) {
  const isDefaultQuery = (!category || category === 'all') && (!room || room === 'all') && (!search) && (sort === 'popular' || !sort);

  if (isDefaultQuery && inFlightProductsPromise) {
    return inFlightProductsPromise;
  }

  const queryTask = (async () => {
    try {
      const params = new URLSearchParams();
      if (category && category !== 'all') params.append('category', category);
      if (room && room !== 'all') params.append('room', room);
      if (sort) params.append('sort', sort);
      if (search) params.append('search', search);

      const res = await fetch(`${API_BASE}/products/?${params.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.products && Array.isArray(data.products)) {
        return data.products;
      }
    } catch (err) {
      console.warn('[Backend] Products fetch failed:', err.message);
    } finally {
      if (isDefaultQuery) {
        inFlightProductsPromise = null;
      }
    }
    return [];
  })();

  if (isDefaultQuery) {
    inFlightProductsPromise = queryTask;
  }

  return queryTask;
}

/**
 * Local fallback products handler when backend is unreachable (returns empty array to avoid hardcoded mock data)
 */
function getLocalFallbackProducts() {
  return [];
}

/**
 * Fetch roles from Django backend.
 */
export async function fetchRoles() {
  try {
    const res = await fetch(`${API_BASE}/roles/`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.roles || [];
  } catch (err) {
    console.warn('[Backend] Roles fetch failed:', err.message);
    return [];
  }
}

/**
 * Submit order to Django backend.
 */

/**
 * Fetch orders placed by the current user from the Django database.
 */
export async function fetchUserOrders({ phone = '', email = '' } = {}) {
  try {
    const params = new URLSearchParams();
    if (phone) params.append('phone', phone);
    if (email) params.append('email', email);

    const res = await fetch(`${API_BASE}/orders/?${params.toString()}`, {
      headers: getAuthHeaders(),
      credentials: 'include'
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data && Array.isArray(data.orders)) {
      return data.orders;
    }
  } catch (err) {
    console.warn('[Backend] Fetch live customer orders failed:', err.message);
  }
  return null;
}

export async function submitOrder(orderData) {
  try {
    const res = await fetch(`${API_BASE}/orders/`, {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'include',
      body: JSON.stringify(orderData)
    });
    const result = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        message: result.message || `Order submission failed (HTTP ${res.status}).`
      };
    }
    notifyDataChanged();
    return result;
  } catch (err) {
    console.error('[Backend] Order submission error:', err);
    return {
      status: 'error',
      message: 'Network error. Unable to connect to order server.'
    };
  }
}

export async function cancelCustomerOrder(orderNumber, { reason, phone = '', email = '' } = {}) {
  try {
    const res = await fetch(`${API_BASE}/orders/${encodeURIComponent(orderNumber)}/cancel/`, {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'include',
      body: JSON.stringify({
        reason: reason || '',
        phone: phone || undefined,
        email: email || undefined
      })
    });
    const result = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: result.code || `HTTP_${res.status}`,
        message: result.message || `Order cancellation failed (HTTP ${res.status}).`
      };
    }
    notifyDataChanged();
    return result;
  } catch (err) {
    console.error('[Backend] Customer order cancellation error:', err);
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error. Unable to connect to order server.'
    };
  }
}

// ---------------------------------------------------------------------------
//  Cart API helpers (Database-backed Cart & CartItem models)
// ---------------------------------------------------------------------------

export async function fetchCart() {
  try {
    const res = await fetch(`${API_BASE}/cart/`, {
      headers: getAuthHeaders(),
      credentials: 'include'
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.cart || null;
  } catch (err) {
    console.warn('[Cart] fetchCart error:', err.message);
    return null;
  }
}

export async function addToCart(productId, quantity = 1, potOption = null) {
  try {
    const payload = { product_id: productId, quantity };
    if (potOption) {
      payload.pot_option = typeof potOption === 'object' ? (potOption.name || 'With Pot') : potOption;
      payload.has_pot = typeof potOption === 'object' ? potOption.type !== 'without_pot' : !String(potOption).toLowerCase().includes('without');
    }
    const res = await fetch(`${API_BASE}/cart/items/`, {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'include',
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { status: 'error', message: data.message || `Failed to add item (HTTP ${res.status})` };
    }
    notifyDataChanged();
    return data;
  } catch (err) {
    return { status: 'error', message: 'Unable to connect to cart service.' };
  }
}

export async function uploadProductImage(file) {
  try {
    const formData = new FormData();
    formData.append('image', file);

    const res = await fetch(`${API_BASE}/upload/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      credentials: 'include',
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { status: 'error', message: data.message || `Upload failed (HTTP ${res.status})` };
    }
    return data;
  } catch (err) {
    return { status: 'error', message: err.message || 'Network error during image upload.' };
  }
}

export async function updateCartItemQuantity(itemId, quantity) {
  try {
    const res = await fetch(`${API_BASE}/cart/items/${itemId}/`, {
      method: 'PUT',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'include',
      body: JSON.stringify({ quantity })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { status: 'error', message: data.message || `Failed to update item (HTTP ${res.status})` };
    }
    notifyDataChanged();
    return data;
  } catch (err) {
    return { status: 'error', message: 'Unable to connect to cart service.' };
  }
}

export async function removeCartItem(itemId) {
  try {
    const res = await fetch(`${API_BASE}/cart/items/${itemId}/`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
      credentials: 'include'
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { status: 'error', message: data.message || `Failed to remove item (HTTP ${res.status})` };
    }
    notifyDataChanged();
    return data;
  } catch (err) {
    return { status: 'error', message: 'Unable to connect to cart service.' };
  }
}

export async function clearCart() {
  try {
    const res = await fetch(`${API_BASE}/cart/clear/`, {
      method: 'POST',
      headers: getAuthHeaders(),
      credentials: 'include'
    });
    const data = await res.json().catch(() => ({}));
    notifyDataChanged();
    return data;
  } catch (err) {
    return { status: 'error', message: 'Unable to connect to cart service.' };
  }
}

// ---------------------------------------------------------------------------
//  //  Authentication API helpers
// ---------------------------------------------------------------------------

/**
 * Register a new customer account.
 * Parameters: { first_name, email, password, phone_number, username? }
 */
export async function registerUser({ first_name, email, password, phone_number, username }) {
  try {
    const res = await fetch(`${API_BASE}/auth/register/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ first_name, email, password, phone_number, username }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        message: data.message || `Registration failed (HTTP ${res.status}).`
      };
    }
    if (data.token || data.access) {
      setAuthToken(data.token || data.access);
    }
    return data;
  } catch (err) {
    return {
      status: 'error',
      message: 'Unable to connect to authentication server. Please verify backend is running.'
    };
  }
}

/**
 * Log in with Email or Username + Password.
 * Parameters: { identifier, password } or { username, password } or { email, password }
 */
export async function loginUser({ identifier, username, email, password }) {
  try {
    const res = await fetch(`${API_BASE}/auth/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        identifier: identifier || username || email,
        password
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        message: data.message || 'Invalid credentials. Please verify your email/username and password.'
      };
    }
    if (data.token || data.access) {
      setAuthToken(data.token || data.access);
    }
    return data;
  } catch (err) {
    return {
      status: 'error',
      message: 'Unable to connect to the server. Please check your connection and try again.'
    };
  }
}

/**
 * Request password reset verification code via email.
 * Parameters: { email }
 */
export async function forgotPassword({ email }) {
  try {
    const res = await fetch(`${API_BASE}/auth/forgot-password/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        message: data.message || 'Unable to request password reset.'
      };
    }
    return data;
  } catch (err) {
    return {
      status: 'error',
      message: 'Network error while requesting password reset. Please try again.'
    };
  }
}

/**
 * Reset password using verification code.
 * Parameters: { email, code, new_password }
 */
export async function resetPassword({ email, code, new_password }) {
  try {
    const res = await fetch(`${API_BASE}/auth/reset-password/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, code, new_password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        message: data.message || 'Verification code failed or expired.'
      };
    }
    return data;
  } catch (err) {
    return {
      status: 'error',
      message: 'Network error while resetting password. Please try again.'
    };
  }
}

/**
 * Log out the current session.
 */
export async function logoutUser() {
  try {
    removeCustomerAuthToken();
    const res = await fetch(`${API_BASE}/auth/logout/`, {
      method: 'POST',
      headers: getCustomerAuthHeaders(),
      credentials: 'include'
    });
    return await res.json().catch(() => ({ status: 'success' }));
  } catch {
    return { status: 'success' };
  }
}

/**
 * Get the currently authenticated customer user (session-based or JWT Bearer).
 * Admin accounts are strictly filtered out to preserve complete separation.
 */
export async function fetchCurrentUser() {
  try {
    const res = await fetch(`${API_BASE}/auth/me/`, {
      headers: getCustomerAuthHeaders(),
      credentials: 'include'
    });
    if (!res.ok) {
      if (typeof window !== 'undefined' && res.status === 401) {
        localStorage.removeItem('itmu_auth_token');
      }
      return null;
    }
    const data = await res.json();
    if (data.status === 'success' && data.user) {
      // Defense in depth: Never treat an admin account as a customer on the public storefront
      const isAdm = Boolean(data.user.is_staff || data.user.is_superuser || (data.user.role || '').toLowerCase() === 'admin');
      if (isAdm) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('itmu_auth_token');
          localStorage.removeItem(CUSTOMER_AUTH_TOKEN_KEY);
        }
        return null;
      }
      return data.user;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Look up location (City/District and State) for a 6-digit Indian PIN code.
 */
export async function fetchPincodeDetails(pin) {
  const cleanPin = String(pin || '').replace(/\D/g, '');
  if (cleanPin.length !== 6) return null;
  try {
    const res = await fetch(`${API_BASE}/pincode/${cleanPin}/`);
    if (!res.ok) return null;
    const data = await res.json();
    if (data.status === 'success' && data.city && data.state) {
      return data;
    }
  } catch (err) {
    console.warn('[Pincode] Fetch failed:', err);
  }
  return null;
}

/**
 * Update authenticated user profile (address, city, state, pincode, phone).
 */
export async function updateUserProfile(profileData) {
  try {
    const res = await fetch(`${API_BASE}/auth/profile/`, {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'include',
      body: JSON.stringify(profileData)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.user || null;
  } catch (err) {
    console.warn('[Backend] Update user profile failed:', err.message);
    return null;
  }
}

/**
 * Backward-compatible helper for legacy OTP calls (deprecated).
 */
export async function sendOtp({ phone_number }) {
  try {
    const res = await fetch(`${API_BASE}/auth/send-otp/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ phone_number }),
    });
    return await res.json().catch(() => ({}));
  } catch {
    return { status: 'error', message: 'OTP service unavailable.' };
  }
}

export async function verifyOtp({ phone_number, otp, name }) {
  try {
    const res = await fetch(`${API_BASE}/auth/verify-otp/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ phone_number, otp, name }),
    });
    return await res.json().catch(() => ({}));
  } catch {
    return { status: 'error', message: 'OTP verification failed.' };
  }
}

/**
 * Authenticate administrator with verified privileges.
 * Parameters: { email, password }
 */
export async function adminLogin({ email, password }) {
  try {
    const res = await fetch(`${API_BASE}/auth/admin/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || (res.status === 403 
          ? 'Access denied. You do not have administrator privileges.' 
          : 'Invalid administrator email or password.')
      };
    }
    if (data.token || data.access) {
      setAdminAuthToken(data.token || data.access);
    }
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Unable to connect to authentication server. Please try again.'
    };
  }
}

/**
 * Log out administrator session (strictly isolated from customer storefront).
 */
export async function adminLogout() {
  try {
    removeAdminAuthToken();
    const res = await fetch(`${API_BASE}/auth/admin/logout/`, {
      method: 'POST',
      headers: getAdminAuthHeaders(),
      credentials: 'include'
    });
    return await res.json().catch(() => ({ status: 'success' }));
  } catch {
    return { status: 'success' };
  }
}

/**
 * Verify active administrator session.
 */
export async function adminVerifySession() {
  try {
    const res = await fetch(`${API_BASE}/auth/admin/verify/`, {
      headers: getAdminAuthHeaders(),
      credentials: 'include',
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { authorized: false, code: data.code || 'UNAUTHENTICATED', message: data.message };
    }
    const data = await res.json();
    return {
      authorized: true,
      status: 'success',
      ...data,
      user: data.user
    };
  } catch {
    return { authorized: false, code: 'NETWORK_ERROR' };
  }
}

/**
 * Fetch Admin Dashboard Overview metrics, charts, and recent activity.
 * Query parameter: range ('7d' or '30d')
 */
export async function fetchAdminDashboardStats(range = '7d') {
  try {
    const res = await fetch(`${API_BASE}/auth/admin/dashboard-stats/?range=${encodeURIComponent(range)}`, {
      headers: getAdminAuthHeaders(),
      credentials: 'include',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to retrieve administrative dashboard metrics.'
      };
    }
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Failed to connect to administrative server. Please check your backend connection.'
    };
  }
}

/**
 * Fetch products list for Admin Product Management with filters.
 */
export async function fetchAdminProducts({ category = 'all', inStock = 'all', tag = 'all', search = '', sort = 'newest' } = {}) {
  try {
    const params = new URLSearchParams();
    if (category && category !== 'all') params.append('category', category);
    if (inStock && inStock !== 'all') params.append('in_stock', inStock);
    if (tag && tag !== 'all') params.append('tag', tag);
    if (search) params.append('search', search);
    if (sort) params.append('sort', sort);

    const res = await fetch(`${API_BASE}/products/?${params.toString()}`, {
      headers: getAdminAuthHeaders(),
      credentials: 'include',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to load products.'
      };
    }
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error connecting to products endpoint.'
    };
  }
}

/**
 * Fetch a single product by ID for editing or details view.
 */
export async function fetchProductDetail(id) {
  try {
    const res = await fetch(`${API_BASE}/products/${id}/`, {
      headers: getAdminAuthHeaders(),
      credentials: 'include',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        message: data.message || 'Product not found.'
      };
    }
    return data;
  } catch (err) {
    return {
      status: 'error',
      message: 'Network error retrieving product details.'
    };
  }
}

/**
 * Create a new product (Admin only).
 */
export async function createProduct(productData) {
  try {
    const res = await fetch(`${API_BASE}/products/`, {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'include',
      body: JSON.stringify(productData),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errorMsg = data.message || data.detail || data.error || (typeof data === 'string' ? data : null) || (data.errors ? Object.values(data.errors).flat().join(', ') : null) || `Failed to create product (HTTP ${res.status}).`;
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: errorMsg
      };
    }
    notifyDataChanged();
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network connection failed while creating product.'
    };
  }
}

/**
 * Update an existing product (Admin only).
 */
export async function updateProduct(id, productData) {
  try {
    const res = await fetch(`${API_BASE}/products/${id}/`, {
      method: 'POST', // Django handles POST/PUT with @csrf_exempt
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'include',
      body: JSON.stringify(productData),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errorMsg = data.message || data.detail || data.error || (typeof data === 'string' ? data : null) || (data.errors ? Object.values(data.errors).flat().join(', ') : null) || `Failed to update product (HTTP ${res.status}).`;
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: errorMsg
      };
    }
    notifyDataChanged();
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network connection failed while updating product.'
    };
  }
}

/**
 * Delete a product (Admin only).
 */
export async function deleteProduct(id) {
  try {
    const res = await fetch(`${API_BASE}/products/${id}/`, {
      method: 'DELETE',
      headers: getAdminAuthHeaders(),
      credentials: 'include',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to delete product.'
      };
    }
    notifyDataChanged();
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error deleting product.'
    };
  }
}

/**
 * Quick 1-click toggle for product in_stock availability (Admin only).
 */
export async function toggleProductStock(id, inStock = null) {
  try {
    const res = await fetch(`${API_BASE}/products/${id}/toggle-stock/`, {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'include',
      body: inStock !== null ? JSON.stringify({ in_stock: inStock }) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to update stock status.'
      };
    }
    notifyDataChanged();
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error updating stock status.'
    };
  }
}

/**
 * Fetch all categories with full administrative details and product counts.
 */
export async function fetchAdminCategories() {
  try {
    const res = await fetch(`${API_BASE}/categories/`, {
      headers: getAdminAuthHeaders(),
      credentials: 'include',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        message: data.message || 'Failed to retrieve categories.'
      };
    }
    return data;
  } catch (err) {
    return {
      status: 'error',
      message: 'Network error retrieving categories.'
    };
  }
}

/**
 * Create a new product category (Admin only).
 */
export async function createCategory({ name, description }) {
  try {
    const res = await fetch(`${API_BASE}/categories/`, {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'include',
      body: JSON.stringify({ name, description }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to create category.'
      };
    }
    notifyDataChanged();
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error creating category.'
    };
  }
}

/**
 * Update an existing category (Admin only).
 */
export async function updateCategory(id, { name, description }) {
  try {
    const res = await fetch(`${API_BASE}/categories/${id}/`, {
      method: 'POST', // Django handles POST/PUT/PATCH with csrf_exempt
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'include',
      body: JSON.stringify({ name, description }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to update category.'
      };
    }
    notifyDataChanged();
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error updating category.'
    };
  }
}

/**
 * Delete a category (Admin only).
 */
export async function deleteCategory(id) {
  try {
    const res = await fetch(`${API_BASE}/categories/${id}/`, {
      method: 'DELETE',
      headers: getAdminAuthHeaders(),
      credentials: 'include',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to delete category.'
      };
    }
    notifyDataChanged();
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error deleting category.'
    };
  }
}

/**
 * Fetch inventory summary telemetry, stock distributions, and reorder alerts.
 */
export async function fetchInventorySummary() {
  try {
    const res = await fetch(`${API_BASE}/inventory/summary/`, {
      headers: getAdminAuthHeaders(),
      credentials: 'include',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to retrieve inventory data.'
      };
    }
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error retrieving inventory summary.'
    };
  }
}

/**
 * Quick update for product stock quantity, delta adjustments, or reorder levels.
 */
export async function updateInventoryStock(id, payload = {}) {
  try {
    const res = await fetch(`${API_BASE}/inventory/${id}/update-stock/`, {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to update inventory stock.'
      };
    }
    notifyDataChanged();
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error updating inventory stock.'
    };
  }
}

/**
 * Batch restock multiple products simultaneously.
 * Payload: { ids: [1, 2, 3], add_units: 25 } or { items: [{ id: 1, quantity: 50 }, ...] }
 */
export async function batchRestockInventory(payload = {}) {
  try {
    const res = await fetch(`${API_BASE}/inventory/batch-restock/`, {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to execute batch restock.'
      };
    }
    notifyDataChanged();
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error executing batch restock.'
    };
  }
}

/**
 * Fetch orders list with filtering and search for admin order management.
 */
export async function fetchAdminOrders({ status = 'all', search = '', sort = '-created_at' } = {}) {
  try {
    const params = new URLSearchParams();
    if (status && status !== 'all') params.append('status', status);
    if (search) params.append('search', search);
    if (sort) params.append('sort', sort);

    const res = await fetch(`${API_BASE}/admin/orders/?${params.toString()}`, {
      headers: getAdminAuthHeaders(),
      credentials: 'include'
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to retrieve orders.'
      };
    }
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error retrieving orders.'
    };
  }
}

/**
 * Fetch detailed order information by order ID.
 */
export async function fetchAdminOrderDetail(id) {
  try {
    const res = await fetch(`${API_BASE}/admin/orders/${id}/`, {
      headers: getAdminAuthHeaders(),
      credentials: 'include'
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to fetch order detail.'
      };
    }
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error fetching order details.'
    };
  }
}

/**
 * Update order status, tracking number, notes, or payment status.
 */
export async function updateAdminOrderStatus(id, payload = {}) {
  try {
    const res = await fetch(`${API_BASE}/admin/orders/${id}/update-status/`, {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'include',
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to update order status.'
      };
    }
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error updating order status.'
    };
  }
}

/**
 * Permanently delete an order and its line items (Admin only).
 */
export async function deleteAdminOrder(id) {
  try {
    const res = await fetch(`${API_BASE}/admin/orders/${id}/delete/`, {
      method: 'DELETE',
      headers: getAdminAuthHeaders(),
      credentials: 'include'
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to delete order.'
      };
    }
    notifyDataChanged();
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error deleting order.'
    };
  }
}

/**
 * Fetch registered customer accounts with metrics and search filters.
 */
export async function fetchAdminCustomers({ search = '', status = 'all', sort = '-date_joined' } = {}) {
  try {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (status && status !== 'all') params.append('status', status);
    if (sort) params.append('sort', sort);

    const res = await fetch(`${API_BASE}/admin/customers/?${params.toString()}`, {
      headers: getAdminAuthHeaders(),
      credentials: 'include'
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to retrieve customers.'
      };
    }
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error retrieving customers.'
    };
  }
}

/**
 * Fetch detailed customer profile and past orders.
 */
export async function fetchAdminCustomerDetail(id) {
  try {
    const res = await fetch(`${API_BASE}/admin/customers/${id}/`, {
      headers: getAdminAuthHeaders(),
      credentials: 'include'
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to retrieve customer details.'
      };
    }
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error retrieving customer details.'
    };
  }
}

/**
 * Toggle customer account is_active status (activate / suspend).
 */
export async function toggleAdminCustomerStatus(id) {
  try {
    const res = await fetch(`${API_BASE}/admin/customers/${id}/toggle-status/`, {
      method: 'POST',
      headers: getAdminAuthHeaders(),
      credentials: 'include'
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to toggle customer status.'
      };
    }
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error toggling customer status.'
    };
  }
}

/**
 * Register a new customer directly from the admin portal.
 */
export async function createAdminCustomer(payload = {}) {
  try {
    const res = await fetch(`${API_BASE}/admin/customers/create/`, {
      method: 'POST',
      headers: getAdminAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'include',
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to create customer.'
      };
    }
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error creating customer.'
    };
  }
}

/**
 * Permanently delete a customer account (Admin only).
 */
export async function deleteAdminCustomer(id) {
  try {
    const res = await fetch(`${API_BASE}/admin/customers/${id}/delete/`, {
      method: 'DELETE',
      headers: getAdminAuthHeaders(),
      credentials: 'include'
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Failed to delete customer account.'
      };
    }
    notifyDataChanged();
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error deleting customer account.'
    };
  }
}

/**
 * Global admin search across Products, Orders, and Customers in the database.
 */
export async function adminGlobalSearch(query, { limit = 5, signal } = {}) {
  try {
    const params = new URLSearchParams();
    params.append('q', query || '');
    params.append('limit', String(limit));

    const res = await fetch(`${API_BASE}/admin/search/?${params.toString()}`, {
      headers: getAdminAuthHeaders(),
      credentials: 'include',
      signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || 'Search failed.'
      };
    }
    return data;
  } catch (err) {
    if (err?.name === 'AbortError') {
      return { status: 'aborted' };
    }
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Network error during global search.'
    };
  }
}

/**
 * Shared helper for authenticated Admin Settings JSON endpoints.
 */
async function adminSettingsRequest(endpoint, { method = 'GET', body, triggerSync = false } = {}) {
  try {
    const headers = getAdminAuthHeaders(body ? { 'Content-Type': 'application/json' } : {});
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method,
      headers,
      credentials: 'include',
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'error',
        code: data.code || `HTTP_${res.status}`,
        message: data.message || `Request failed with status ${res.status}.`
      };
    }
    if (triggerSync) {
      notifyDataChanged();
    }
    return data;
  } catch (err) {
    return {
      status: 'error',
      code: 'NETWORK_ERROR',
      message: 'Unable to reach backend server. Please verify Django is running.'
    };
  }
}

export function fetchAdminSettings() {
  return adminSettingsRequest('/admin/settings/');
}

export function updateAdminSettings(payload) {
  return adminSettingsRequest('/admin/settings/', { method: 'PUT', body: payload, triggerSync: true });
}

export function fetchAdminProfile() {
  return adminSettingsRequest('/admin/settings/profile/');
}

export function updateAdminProfile(payload) {
  return adminSettingsRequest('/admin/settings/profile/', { method: 'PUT', body: payload });
}

export async function changeAdminPassword(payload) {
  const res = await adminSettingsRequest('/admin/settings/change-password/', { method: 'POST', body: payload });
  if (res?.status === 'success' && res.token) {
    setAdminAuthToken(res.token);
  }
  return res;
}

export function fetchAdminSessions() {
  return adminSettingsRequest('/admin/settings/sessions/');
}

export async function logoutOtherAdminSessions() {
  const res = await adminSettingsRequest('/admin/settings/sessions/logout-others/', { method: 'POST' });
  if (res?.status === 'success' && res.token) {
    setAdminAuthToken(res.token);
  }
  return res;
}

export function lookupSettingsCustomer(query = '') {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  return adminSettingsRequest(`/admin/settings/customers/lookup/?${params.toString()}`);
}

export function blockOrUnblockCustomer(customerId, payload) {
  return adminSettingsRequest(`/admin/settings/customers/${encodeURIComponent(customerId)}/block/`, {
    method: 'POST',
    body: payload,
    triggerSync: true
  });
}

export function lookupSettingsOrder(query = '') {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  return adminSettingsRequest(`/admin/settings/orders/lookup/?${params.toString()}`);
}

export function cancelOrderFromSettings(orderIdOrNumber, payload) {
  return adminSettingsRequest(`/admin/settings/orders/${encodeURIComponent(orderIdOrNumber)}/cancel/`, {
    method: 'POST',
    body: payload,
    triggerSync: true
  });
}

export function updateOrderRefundStatus(orderIdOrNumber, refundStatus) {
  return adminSettingsRequest(`/admin/settings/orders/${encodeURIComponent(orderIdOrNumber)}/refund-status/`, {
    method: 'POST',
    body: { refund_status: refundStatus },
    triggerSync: true
  });
}

function buildLogsQueryString(filters = {}) {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.action && filters.action !== 'all') params.set('action', filters.action);
  if (filters.dateFrom) params.set('date_from', filters.dateFrom);
  if (filters.dateTo) params.set('date_to', filters.dateTo);
  return params;
}

export function fetchSecurityLogs(filters = {}) {
  const params = buildLogsQueryString(filters);
  return adminSettingsRequest(`/admin/settings/activity-logs/?${params.toString()}`);
}

export async function exportSecurityLogsCsv(filters = {}) {
  try {
    const params = buildLogsQueryString(filters);
    params.set('export', 'csv');
    const res = await fetch(`${API_BASE}/admin/settings/activity-logs/?${params.toString()}`, {
      headers: getAdminAuthHeaders(),
      credentials: 'include',
    });
    if (!res.ok) {
      return { status: 'error', message: 'Failed to export security logs.' };
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'itmu_ehaat_security_logs.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
    return { status: 'success' };
  } catch (err) {
    return { status: 'error', message: 'Network error exporting CSV.' };
  }
}

export function fetchSystemInfo() {
  return adminSettingsRequest('/admin/settings/system-info/');
}

export function fetchAdminNotifications(limit = 20) {
  return adminSettingsRequest(`/admin/notifications/?limit=${encodeURIComponent(limit)}`);
}

export function markAdminNotificationsRead(id = null) {
  return adminSettingsRequest('/admin/notifications/mark-read/', {
    method: 'POST',
    body: id ? { id } : { mark_all: true }
  });
}

function buildReportsParams({ preset = 'this_month', dateFrom = '', dateTo = '' } = {}) {
  const params = new URLSearchParams();
  params.set('preset', preset || 'this_month');
  if (preset === 'custom') {
    if (dateFrom) params.set('date_from', dateFrom);
    if (dateTo) params.set('date_to', dateTo);
  }
  return params;
}

export function fetchAdminReports(filters = {}) {
  const params = buildReportsParams(filters);
  return adminSettingsRequest(`/admin/reports/?${params.toString()}`);
}

export async function exportAdminReportsFile(filters = {}, format = 'excel') {
  try {
    const params = buildReportsParams(filters);
    params.set('export', format);
    const res = await fetch(`${API_BASE}/admin/reports/?${params.toString()}`, {
      headers: getAdminAuthHeaders(),
      credentials: 'include',
    });
    if (!res.ok) {
      return { status: 'error', message: 'Failed to export report.' };
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = format === 'csv' ? 'itmu_ehaat_reports.csv' : 'itmu_ehaat_reports.xls';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
    return { status: 'success' };
  } catch (err) {
    return { status: 'error', message: 'Network error while exporting report.' };
  }
}

export function recordAdminStockLoss(payload) {
  return adminSettingsRequest('/admin/reports/stock-loss/', {
    method: 'POST',
    body: payload,
    triggerSync: true
  });
}








