import os
import uuid
import json
import random
import re
import time
from datetime import timedelta
from decimal import Decimal
from django.conf import settings
from django.db.models import Q, Count, Sum, F
from django.db import transaction
from django.utils import timezone
from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth import authenticate, login, logout, get_user_model
from django.contrib.auth.decorators import login_required
from django.core.mail import send_mail
try:
    from .models import Category, Product, Stock, Role, UserProfile, Order, OrderItem, Cart, CartItem
except ImportError:
    from authentication.models import Category, Product, Stock, Role, UserProfile, Order, OrderItem, Cart, CartItem

# Ephemeral in-memory caches for verification codes (No database storage)
_EPHEMERAL_OTP_STORE = {}    # { phone: { 'otp': code, 'expires_at': ts } }
_EPHEMERAL_RESET_STORE = {}  # { email: { 'code': code, 'expires_at': ts } }

# Server-side in-memory catalog cache with invalidation versioning
_CATALOG_CACHE = {
    'version': 1,
    'categories_data': None,
    'categories_etag': None,
    'products_data': None,
    'products_etag': None,
}

def invalidate_catalog_cache():
    """
    Increment catalog version and wipe cached payloads so future requests
    fetch fresh database data and invalidate browser 304 ETags immediately.
    """
    global _CATALOG_CACHE
    _CATALOG_CACHE['version'] += 1
    _CATALOG_CACHE['categories_data'] = None
    _CATALOG_CACHE['categories_etag'] = None
    _CATALOG_CACHE['products_data'] = None
    _CATALOG_CACHE['products_etag'] = None

User = get_user_model()


# Curated cache and lookup tables for all Indian PIN codes
_PIN_MAJOR_MAP = {
    # Maharashtra / Nagpur
    '440001': {'city': 'Nagpur', 'district': 'Nagpur', 'state': 'Maharashtra'},
    '440002': {'city': 'Nagpur', 'district': 'Nagpur', 'state': 'Maharashtra'},
    '440010': {'city': 'Nagpur', 'district': 'Nagpur', 'state': 'Maharashtra'},
    '440012': {'city': 'Nagpur', 'district': 'Nagpur', 'state': 'Maharashtra'},
    '440022': {'city': 'Nagpur', 'district': 'Nagpur', 'state': 'Maharashtra'},
    '400001': {'city': 'Mumbai', 'district': 'Mumbai', 'state': 'Maharashtra'},
    '400050': {'city': 'Bandra, Mumbai', 'district': 'Mumbai Suburban', 'state': 'Maharashtra'},
    '411001': {'city': 'Pune', 'district': 'Pune', 'state': 'Maharashtra'},
    '431001': {'city': 'Chhatrapati Sambhajinagar', 'district': 'Aurangabad', 'state': 'Maharashtra'},
    '422001': {'city': 'Nashik', 'district': 'Nashik', 'state': 'Maharashtra'},

    # Madhya Pradesh
    '474001': {'city': 'Gwalior', 'district': 'Gwalior', 'state': 'Madhya Pradesh'},
    '474002': {'city': 'Gwalior', 'district': 'Gwalior', 'state': 'Madhya Pradesh'},
    '474005': {'city': 'Gwalior', 'district': 'Gwalior', 'state': 'Madhya Pradesh'},
    '474009': {'city': 'Gwalior', 'district': 'Gwalior', 'state': 'Madhya Pradesh'},
    '452001': {'city': 'Indore', 'district': 'Indore', 'state': 'Madhya Pradesh'},
    '452010': {'city': 'Indore', 'district': 'Indore', 'state': 'Madhya Pradesh'},
    '462001': {'city': 'Bhopal', 'district': 'Bhopal', 'state': 'Madhya Pradesh'},
    '462002': {'city': 'Bhopal', 'district': 'Bhopal', 'state': 'Madhya Pradesh'},
    '462021': {'city': 'Bhopal', 'district': 'Bhopal', 'state': 'Madhya Pradesh'},
    '456001': {'city': 'Ujjain', 'district': 'Ujjain', 'state': 'Madhya Pradesh'},
    '482001': {'city': 'Jabalpur', 'district': 'Jabalpur', 'state': 'Madhya Pradesh'},
    '470001': {'city': 'Sagar', 'district': 'Sagar', 'state': 'Madhya Pradesh'},
    '471001': {'city': 'Chhatarpur', 'district': 'Chhatarpur', 'state': 'Madhya Pradesh'},
    '486001': {'city': 'Rewa', 'district': 'Rewa', 'state': 'Madhya Pradesh'},

    # Delhi NCR
    '110001': {'city': 'New Delhi', 'district': 'Central Delhi', 'state': 'Delhi'},
    '110002': {'city': 'New Delhi', 'district': 'Central Delhi', 'state': 'Delhi'},
    '110020': {'city': 'Okhla, New Delhi', 'district': 'South Delhi', 'state': 'Delhi'},
    '201301': {'city': 'Noida', 'district': 'Gautam Buddha Nagar', 'state': 'Uttar Pradesh'},
    '122001': {'city': 'Gurugram', 'district': 'Gurugram', 'state': 'Haryana'},
    '121001': {'city': 'Faridabad', 'district': 'Faridabad', 'state': 'Haryana'},
    '201001': {'city': 'Ghaziabad', 'district': 'Ghaziabad', 'state': 'Uttar Pradesh'},

    # Karnataka
    '560001': {'city': 'Bengaluru', 'district': 'Bengaluru Urban', 'state': 'Karnataka'},
    '570001': {'city': 'Mysuru', 'district': 'Mysuru', 'state': 'Karnataka'},

    # Telangana & Andhra Pradesh
    '500001': {'city': 'Hyderabad', 'district': 'Hyderabad', 'state': 'Telangana'},
    '520001': {'city': 'Vijayawada', 'district': 'NTR', 'state': 'Andhra Pradesh'},
    '530001': {'city': 'Visakhapatnam', 'district': 'Visakhapatnam', 'state': 'Andhra Pradesh'},

    # Tamil Nadu & Kerala
    '600001': {'city': 'Chennai', 'district': 'Chennai', 'state': 'Tamil Nadu'},
    '641001': {'city': 'Coimbatore', 'district': 'Coimbatore', 'state': 'Tamil Nadu'},
    '682001': {'city': 'Kochi', 'district': 'Ernakulam', 'state': 'Kerala'},
    '695001': {'city': 'Thiruvananthapuram', 'district': 'Thiruvananthapuram', 'state': 'Kerala'},

    # West Bengal & East
    '700001': {'city': 'Kolkata', 'district': 'Kolkata', 'state': 'West Bengal'},
    '751001': {'city': 'Bhubaneswar', 'district': 'Khurda', 'state': 'Odisha'},
    '800001': {'city': 'Patna', 'district': 'Patna', 'state': 'Bihar'},
    '834001': {'city': 'Ranchi', 'district': 'Ranchi', 'state': 'Jharkhand'},

    # Gujarat & Rajasthan
    '380001': {'city': 'Ahmedabad', 'district': 'Ahmedabad', 'state': 'Gujarat'},
    '390001': {'city': 'Vadodara', 'district': 'Vadodara', 'state': 'Gujarat'},
    '395001': {'city': 'Surat', 'district': 'Surat', 'state': 'Gujarat'},
    '302001': {'city': 'Jaipur', 'district': 'Jaipur', 'state': 'Rajasthan'},
    '342001': {'city': 'Jodhpur', 'district': 'Jodhpur', 'state': 'Rajasthan'},

    # Punjab, Chandigarh & HP
    '160001': {'city': 'Chandigarh', 'district': 'Chandigarh', 'state': 'Chandigarh'},
    '141001': {'city': 'Ludhiana', 'district': 'Ludhiana', 'state': 'Punjab'},
    '143001': {'city': 'Amritsar', 'district': 'Amritsar', 'state': 'Punjab'},
    '171001': {'city': 'Shimla', 'district': 'Shimla', 'state': 'Himachal Pradesh'},
}

_PIN_PREFIX_MAP = {
    '11': ('Delhi', 'New Delhi'),
    '12': ('Haryana', 'Gurugram / Faridabad'),
    '13': ('Haryana', 'Ambala / Panipat'),
    '14': ('Punjab', 'Ludhiana / Jalandhar'),
    '15': ('Punjab', 'Bathinda / Firozpur'),
    '16': ('Chandigarh', 'Chandigarh'),
    '17': ('Himachal Pradesh', 'Shimla / Solan'),
    '18': ('Jammu and Kashmir', 'Jammu'),
    '19': ('Jammu and Kashmir', 'Srinagar'),
    '20': ('Uttar Pradesh', 'Noida / Ghaziabad / Aligarh'),
    '21': ('Uttar Pradesh', 'Prayagraj / Fatehpur'),
    '22': ('Uttar Pradesh', 'Lucknow / Barabanki'),
    '23': ('Uttar Pradesh', 'Varanasi / Mirzapur'),
    '24': ('Uttarakhand', 'Dehradun / Haridwar'),
    '25': ('Uttar Pradesh', 'Meerut / Muzaffarnagar'),
    '26': ('Uttar Pradesh', 'Bareilly / Pilibhit'),
    '27': ('Uttar Pradesh', 'Gorakhpur / Basti'),
    '28': ('Uttar Pradesh', 'Agra / Mathura / Jhansi'),
    '30': ('Rajasthan', 'Jaipur'),
    '31': ('Rajasthan', 'Udaipur / Kota'),
    '32': ('Rajasthan', 'Ajmer / Bharatpur'),
    '33': ('Rajasthan', 'Bikaner / Churu'),
    '34': ('Rajasthan', 'Jodhpur / Barmer'),
    '36': ('Gujarat', 'Rajkot / Jamnagar'),
    '37': ('Gujarat', 'Kutch / Bhuj'),
    '38': ('Gujarat', 'Ahmedabad / Gandhinagar'),
    '39': ('Gujarat', 'Surat / Vadodara'),
    '40': ('Maharashtra', 'Mumbai / Navi Mumbai / Goa'),
    '41': ('Maharashtra', 'Pune / Kolhapur'),
    '42': ('Maharashtra', 'Nashik / Jalgaon'),
    '43': ('Maharashtra', 'Chhatrapati Sambhajinagar'),
    '44': ('Maharashtra', 'Nagpur / Amravati'),
    '45': ('Madhya Pradesh', 'Indore / Ujjain'),
    '46': ('Madhya Pradesh', 'Bhopal / Hoshangabad'),
    '47': ('Madhya Pradesh', 'Gwalior / Morena'),
    '48': ('Madhya Pradesh', 'Jabalpur / Sagar / Rewa'),
    '49': ('Chhattisgarh', 'Raipur / Bilaspur'),
    '50': ('Telangana', 'Hyderabad / Secunderabad'),
    '51': ('Andhra Pradesh', 'Tirupati / Kadapa'),
    '52': ('Andhra Pradesh', 'Vijayawada / Guntur'),
    '53': ('Andhra Pradesh', 'Visakhapatnam'),
    '56': ('Karnataka', 'Bengaluru'),
    '57': ('Karnataka', 'Mysuru / Mangaluru'),
    '58': ('Karnataka', 'Hubballi / Belagavi'),
    '59': ('Karnataka', 'Kalaburagi / Bagalkot'),
    '60': ('Tamil Nadu', 'Chennai / Kanchipuram'),
    '61': ('Tamil Nadu', 'Tiruchirappalli / Thanjavur'),
    '62': ('Tamil Nadu', 'Madurai / Dindigul'),
    '63': ('Tamil Nadu', 'Salem / Vellore'),
    '64': ('Tamil Nadu', 'Coimbatore / Tiruppur'),
    '67': ('Kerala', 'Kozhikode / Kannur'),
    '68': ('Kerala', 'Kochi / Thrissur'),
    '69': ('Kerala', 'Thiruvananthapuram / Kollam'),
    '70': ('West Bengal', 'Kolkata'),
    '71': ('West Bengal', 'Howrah / Hooghly'),
    '72': ('West Bengal', 'Midnapore / Bankura'),
    '73': ('West Bengal', 'Siliguri / Darjeeling'),
    '74': ('West Bengal', 'North 24 Parganas / Nadia'),
    '75': ('Odisha', 'Bhubaneswar / Cuttack'),
    '76': ('Odisha', 'Berhampur / Sambalpur'),
    '77': ('Odisha', 'Rourkela / Balasore'),
    '78': ('Assam', 'Guwahati / Dibrugarh'),
    '79': ('North East', 'Shillong / Imphal / Agartala'),
    '80': ('Bihar', 'Patna / Gaya'),
    '81': ('Bihar', 'Bhagalpur / Munger'),
    '82': ('Jharkhand', 'Dhanbad / Bokaro / Hazaribagh'),
    '83': ('Jharkhand', 'Ranchi / Jamshedpur'),
    '84': ('Bihar', 'Muzaffarpur / Darbhanga'),
    '85': ('Bihar', 'Purnia / Katihar'),
}


@require_http_methods(["GET"])
def pincode_lookup(request, pincode):
    """
    Look up city/district, state, and location details for any Indian 6-digit PIN code.
    Returns JSON: { status: 'success', pincode: '...', city: '...', district: '...', state: '...' }
    """
    clean_pin = re.sub(r'\D', '', str(pincode or ''))
    if len(clean_pin) != 6:
        return JsonResponse({
            'status': 'error',
            'code': 'INVALID_PINCODE',
            'message': 'PIN code must be a 6-digit Indian postal code.'
        }, status=400)

    # 1. Exact match in curated major table
    if clean_pin in _PIN_MAJOR_MAP:
        info = _PIN_MAJOR_MAP[clean_pin]
        return JsonResponse({
            'status': 'success',
            'pincode': clean_pin,
            'city': info['city'],
            'district': info['district'],
            'state': info['state']
        })

    # 2. Match by 2-digit postal circle prefix
    prefix = clean_pin[:2]
    if prefix in _PIN_PREFIX_MAP:
        state, district = _PIN_PREFIX_MAP[prefix]
        return JsonResponse({
            'status': 'success',
            'pincode': clean_pin,
            'city': district.split('/')[0].strip(),
            'district': district,
            'state': state
        })

    return JsonResponse({
        'status': 'success',
        'pincode': clean_pin,
        'city': 'India',
        'district': 'India',
        'state': 'India'
    })


from rest_framework_simplejwt.tokens import RefreshToken


def _generate_jwt_tokens(user):
    """Generate pair of JWT access and refresh tokens for authenticated user."""
    refresh = RefreshToken.for_user(user)
    return {
        'token': str(refresh.access_token),
        'access': str(refresh.access_token),
        'refresh': str(refresh),
    }


def _get_authenticated_user(request):
    """
    Strictly resolves the authenticated user using:
    1. DRF SimpleJWT Token (Authorization: Bearer <token>) if present.
    2. Session-based authentication (request.user).
    """
    if not request:
        return None

    auth_header = getattr(request, 'META', {}).get('HTTP_AUTHORIZATION', '')
    if auth_header.startswith('Bearer '):
        try:
            from rest_framework_simplejwt.authentication import JWTAuthentication
            jwt_auth = JWTAuthentication()
            raw_token = auth_header.split(' ', 1)[1].strip()
            validated_token = jwt_auth.get_validated_token(raw_token)
            user = jwt_auth.get_user(validated_token)
            if user and user.is_authenticated:
                return user
        except Exception:
            pass

    user = getattr(request, 'user', None)
    if user and getattr(user, 'is_authenticated', False):
        return user
    return None


def _is_admin_user(user_or_request):
    """Verify whether a user possesses authorized administrator privileges."""
    if user_or_request is None:
        return False
    if hasattr(user_or_request, 'META') or hasattr(user_or_request, 'session'):
        user = _get_authenticated_user(user_or_request)
    else:
        user = user_or_request

    if not user or not user.is_authenticated:
        return False
    if user.is_superuser or user.is_staff:
        return True
    if not getattr(user, 'pk', None):
        return False
    profile = UserProfile.objects.filter(user=user).select_related('role').first()
    if profile and profile.role and profile.role.name.lower() == 'admin':
        return True
    return False


def _get_customer_user(request):
    """
    Strictly resolves the authenticated customer user.
    Admin accounts are NEVER treated as customer accounts on the storefront.
    """
    if not request:
        return None

    auth_header = getattr(request, 'META', {}).get('HTTP_AUTHORIZATION', '')
    if auth_header.startswith('Bearer '):
        try:
            from rest_framework_simplejwt.authentication import JWTAuthentication
            jwt_auth = JWTAuthentication()
            raw_token = auth_header.split(' ', 1)[1].strip()
            validated_token = jwt_auth.get_validated_token(raw_token)
            user = jwt_auth.get_user(validated_token)
            if user and user.is_authenticated:
                if _is_admin_user(user):
                    # Admin credentials must never be treated as customer credentials
                    return None
                return user
        except Exception:
            return None

    # Fallback to session, but only if session user is NOT an admin
    user = getattr(request, 'user', None)
    if user and getattr(user, 'is_authenticated', False):
        if _is_admin_user(user):
            return None
        return user
    return None


def _get_admin_user(request):
    """
    Strictly resolves the authenticated administrator user.
    Customer / non-admin accounts are rejected with None.
    """
    user = _get_authenticated_user(request)
    if not user or not user.is_authenticated:
        return None
    if not _is_admin_user(user):
        return None
    return user


def health_check(request):
    """Health check endpoint to verify frontend-to-backend connectivity."""
    return JsonResponse({
        'status': 'healthy',
        'connected': True,
        'message': 'Service operational.'
    })


@csrf_exempt
@require_http_methods(["GET", "POST"])
def category_list(request):
    """
    Return all categories (GET) or create a new category (POST - Admin only).
    """
    if request.method == "POST":
        if not _is_admin_user(request):
            return JsonResponse({
                'status': 'error',
                'code': 'ACCESS_DENIED',
                'message': 'Admin privileges required to create categories.'
            }, status=403)

        try:
            payload = json.loads(request.body.decode('utf-8'))
        except (json.JSONDecodeError, UnicodeDecodeError):
            return JsonResponse({'status': 'error', 'message': 'Invalid JSON body.'}, status=400)

        name = str(payload.get('name', '')).strip()
        description = str(payload.get('description', '')).strip()
        if not name:
            return JsonResponse({'status': 'error', 'message': 'Category name is required.'}, status=400)

        cat, created = Category.objects.get_or_create(
            name__iexact=name,
            defaults={'name': name, 'description': description, 'created_by': _get_authenticated_user(request)}
        )
        invalidate_catalog_cache()
        return JsonResponse({
            'status': 'success',
            'created': created,
            'category': cat.to_dict(),
            'message': f'Category "{cat.name}" {"created" if created else "already exists"}.'
        }, status=201 if created else 200)

    # GET: Optimized category retrieval from high-speed in-memory cache (Always HTTP 200 for clean fetch)
    if _CATALOG_CACHE['categories_data'] is not None:
        return JsonResponse({
            'status': 'success',
            'categories': _CATALOG_CACHE['categories_data']
        })

    categories = Category.objects.annotate(products_count_annotated=Count('products')).order_by('name')
    data = [cat.to_dict() for cat in categories]
    _CATALOG_CACHE['categories_data'] = data
    return JsonResponse({'status': 'success', 'categories': data})


@csrf_exempt
@require_http_methods(["GET", "PUT", "PATCH", "POST", "DELETE"])
def category_detail(request, pk):
    """
    GET: Return single category details.
    PUT/PATCH/POST: Update category name & description (Admin only).
    DELETE: Delete category (Admin only).
    """
    category = Category.objects.filter(pk=pk).first()
    if not category:
        return JsonResponse({'status': 'error', 'message': f'Category #{pk} not found.'}, status=404)

    if request.method == "DELETE":
        if not _is_admin_user(request):
            return JsonResponse({
                'status': 'error',
                'code': 'ACCESS_DENIED',
                'message': 'Admin privileges required to delete categories.'
            }, status=403)

        prod_count = category.products.count()
        if prod_count > 0:
            return JsonResponse({
                'status': 'error',
                'code': 'CATEGORY_HAS_PRODUCTS',
                'message': f'Cannot delete category "{category.name}" because {prod_count} product(s) are currently associated with it. Please reassign or remove those products first.'
            }, status=400)

        cat_name = category.name
        category.delete()
        invalidate_catalog_cache()
        return JsonResponse({
            'status': 'success',
            'message': f'Category "{cat_name}" was successfully removed.'
        })

    if request.method in ["PUT", "PATCH", "POST"]:
        if not _is_admin_user(request):
            return JsonResponse({
                'status': 'error',
                'code': 'ACCESS_DENIED',
                'message': 'Admin privileges required to edit categories.'
            }, status=403)

        try:
            payload = json.loads(request.body.decode('utf-8'))
        except (json.JSONDecodeError, UnicodeDecodeError):
            return JsonResponse({'status': 'error', 'message': 'Invalid JSON body.'}, status=400)

        new_name = payload.get('name')
        if new_name is not None:
            new_name = str(new_name).strip()
            if not new_name:
                return JsonResponse({'status': 'error', 'message': 'Category name cannot be empty.'}, status=400)

            # Check if name collides with another category
            collision = Category.objects.filter(name__iexact=new_name).exclude(pk=category.pk).first()
            if collision:
                return JsonResponse({'status': 'error', 'message': f'Category with name "{new_name}" already exists.'}, status=400)

            category.name = new_name

        if 'description' in payload:
            category.description = str(payload['description']).strip()

        category.save()
        invalidate_catalog_cache()
        return JsonResponse({
            'status': 'success',
            'message': f'Category "{category.name}" updated successfully.',
            'category': category.to_dict()
        })

    # GET
    return JsonResponse({
        'status': 'success',
        'category': category.to_dict()
    })



@csrf_exempt
@require_http_methods(["GET", "POST"])
def product_list(request):
    """
    GET: Return all products with optional filters:
      - category: filter by category name or ID
      - in_stock: filter by stock status ('true' or 'false')
      - tag: filter by badge tag ('bestseller', 'trending', etc.)
      - room: filter by room placement
      - search: search by name, botanical name, or description
      - sort: 'price-low', 'price-high', 'rating', 'popular', 'newest', 'name'
    POST: Create a new product (Admin privileges required)
    """
    if request.method == "POST":
        if not _is_admin_user(request):
            return JsonResponse({
                'status': 'error',
                'code': 'ACCESS_DENIED',
                'message': 'Admin privileges required to add new products.'
            }, status=403)

        try:
            payload = json.loads(request.body.decode('utf-8'))
        except (json.JSONDecodeError, UnicodeDecodeError):
            return JsonResponse({'status': 'error', 'message': 'Invalid JSON body.'}, status=400)

        try:
            name = str(payload.get('name', '')).strip()
            if not name:
                return JsonResponse({'status': 'error', 'message': 'Product name is required.'}, status=400)

            try:
                price = Decimal(str(payload.get('price', 0)))
                if price < 0:
                    raise ValueError()
            except Exception:
                return JsonResponse({'status': 'error', 'message': 'A valid positive price is required.'}, status=400)

            orig_price = None
            raw_orig = payload.get('original_price') or payload.get('originalPrice')
            if raw_orig is not None and str(raw_orig).strip():
                try:
                    orig_price = Decimal(str(raw_orig))
                except Exception:
                    orig_price = price
            else:
                orig_price = price

            discount = payload.get('discount', 0)
            try:
                discount = int(discount)
            except (ValueError, TypeError):
                if orig_price and orig_price > price:
                    discount = round((orig_price - price) / orig_price * 100)
                else:
                    discount = 0

            # Category resolution
            cat_instance = None
            cat_input = payload.get('category_id') or payload.get('categoryId') or payload.get('category')
            if cat_input:
                if isinstance(cat_input, dict):
                    cat_input = cat_input.get('id') or cat_input.get('name')
                if isinstance(cat_input, int) or (isinstance(cat_input, str) and cat_input.isdigit()):
                    cat_instance = Category.objects.filter(id=int(cat_input)).first()
                if not cat_instance:
                    cat_instance = Category.objects.filter(name__iexact=str(cat_input)).first()
                if not cat_instance and isinstance(cat_input, str) and cat_input.strip() and cat_input != 'all':
                    cat_instance, _ = Category.objects.get_or_create(
                        name=cat_input.strip(),
                        defaults={'description': f'Collection for {cat_input.strip()}'}
                    )

            # Pot selection options and prices
            pot_option_enabled = bool(payload.get('pot_option_enabled', payload.get('potOptionEnabled', False)))
            with_pot_val = None
            without_pot_val = None

            if pot_option_enabled:
                raw_without = payload.get('price_without_pot') if 'price_without_pot' in payload else (
                    payload.get('priceWithoutPot') if 'priceWithoutPot' in payload else payload.get('without_pot_price')
                )
                if raw_without is None or str(raw_without).strip() == '':
                    return JsonResponse({'status': 'error', 'message': 'Price without pot is required when pot selection is enabled.'}, status=400)
                try:
                    without_pot_val = Decimal(str(raw_without))
                    if without_pot_val < 0:
                        raise ValueError()
                except Exception:
                    return JsonResponse({'status': 'error', 'message': 'Price without pot must be a valid non-negative number.'}, status=400)

                raw_with = payload.get('price_with_pot') if 'price_with_pot' in payload else (
                    payload.get('priceWithPot') if 'priceWithPot' in payload else payload.get('with_pot_price')
                )
                if raw_with is None or str(raw_with).strip() == '':
                    return JsonResponse({'status': 'error', 'message': 'Price with pot is required when pot selection is enabled.'}, status=400)
                try:
                    with_pot_val = Decimal(str(raw_with))
                    if with_pot_val < 0:
                        raise ValueError()
                except Exception:
                    return JsonResponse({'status': 'error', 'message': 'Price with pot must be a valid non-negative number.'}, status=400)

                # Default base product price to with_pot_val
                price = with_pot_val

            raw_img = (payload.get('image') or '').strip()
            # Strip /media/ prefix when storing ImageField (it stores relative paths)
            if raw_img.startswith('/media/'):
                raw_img = raw_img[len('/media/'):]
            raw_hover = (payload.get('image_hover') or payload.get('imageHover') or '').strip()
            if raw_hover.startswith('/media/'):
                raw_hover = raw_hover[len('/media/'):]
            raw_hover = raw_hover or raw_img

            product = Product.objects.create(
                name=name,
                botanical_name=payload.get('botanical_name') or payload.get('botanicalName') or '',
                category=cat_instance,
                tag=payload.get('tag') or '',
                price=price,
                original_price=orig_price,
                discount=discount,
                rating=float(payload.get('rating', 5.0)),
                reviews_count=int(payload.get('reviews_count') or payload.get('reviewsCount') or 0),
                reorder_level=max(0, int(payload.get('reorder_level') or payload.get('reorderLevel') or 5)),
                pot_option_enabled=pot_option_enabled,
                price_with_pot=with_pot_val,
                price_without_pot=without_pot_val,
                with_pot_price=with_pot_val,
                without_pot_price=without_pot_val,
                light=(payload.get('light') or (payload.get('careSpecs', {}) if isinstance(payload.get('careSpecs'), dict) else {}).get('sunlight') or '').strip(),
                water=(payload.get('water') or (payload.get('careSpecs', {}) if isinstance(payload.get('careSpecs'), dict) else {}).get('watering') or '').strip(),
                humidity=(payload.get('humidity') or (payload.get('careSpecs', {}) if isinstance(payload.get('careSpecs'), dict) else {}).get('humidity') or '').strip(),
                fertilizer=(payload.get('fertilizer') or (payload.get('careSpecs', {}) if isinstance(payload.get('careSpecs'), dict) else {}).get('fertilizer') or '').strip(),
                pet_friendly=bool(payload.get('pet_friendly', payload.get('petFriendly', False))),
                air_purifying=bool(payload.get('air_purifying', payload.get('airPurifying', False))),
                maintenance=payload.get('maintenance') or 'Easy / Low Maintenance',
                room=payload.get('room') or 'Living Room',
                description=payload.get('description') or '',
                how_to_grow=payload.get('how_to_grow') or payload.get('howToGrow') or '',
                care_tips=payload.get('care_tips') or payload.get('careTips') or '',
                image=raw_img,
                image_hover=raw_hover
            )

            # Create stock record in database
            initial_stock = 25
            if 'stock_quantity' in payload or 'stockQuantity' in payload or 'quantity' in payload:
                try:
                    initial_stock = max(0, int(payload.get('stock_quantity', payload.get('stockQuantity', payload.get('quantity', 25)))))
                except (ValueError, TypeError):
                    initial_stock = 25
            elif payload.get('in_stock') is False or payload.get('inStock') is False:
                initial_stock = 0

            stock_obj, created = Stock.objects.get_or_create(
                product=product,
                defaults={'quantity': initial_stock, 'reserved_quantity': 0, 'reorder_level': product.reorder_level}
            )
            if not created and stock_obj.quantity != initial_stock:
                stock_obj.quantity = initial_stock
                stock_obj.reorder_level = product.reorder_level
                stock_obj.save()

            invalidate_catalog_cache()
            return JsonResponse({
                'status': 'success',
                'message': f'Product "{product.name}" created successfully!',
                'product': product.to_dict()
            }, status=201)
        except Exception as e:
            return JsonResponse({
                'status': 'error',
                'code': 'SERVER_ERROR',
                'message': f'Failed to create product: {str(e)}'
            }, status=500)

    # GET: Filter and list products
    category = request.GET.get('category')
    tag = request.GET.get('tag')
    room = request.GET.get('room')
    search = request.GET.get('search')
    sort = request.GET.get('sort', 'popular')

    is_unfiltered = (
        (not category or category == 'all') and
        (not tag or tag == 'all') and
        (not room or room == 'all') and
        not search and
        sort in ['popular', '']
    )

    # Unfiltered requests return immediately from high-speed in-memory cache (Always HTTP 200)
    if is_unfiltered and _CATALOG_CACHE['products_data'] is not None:
        return JsonResponse({
            'status': 'success',
            'count': len(_CATALOG_CACHE['products_data']),
            'products': _CATALOG_CACHE['products_data']
        })

    products = Product.objects.all().select_related('category').prefetch_related('stocks')

    if category and category != 'all':
        if category.isdigit():
            products = products.filter(category__id=int(category))
        else:
            cat_raw = category.strip()
            cat_cleaned = cat_raw.replace('-', ' ')
            q_filter = Q(category__name__iexact=cat_raw) | Q(category__name__iexact=cat_cleaned)
            if cat_raw.lower() in ['flowers', 'flowering-plants', 'flower']:
                q_filter |= Q(category__name__iexact='Flowering Plants') | Q(category__name__iexact='Flowers')
            products = products.filter(q_filter)

    # Stock filtering will be handled via dedicated stock table
    stock = request.GET.get('in_stock') or request.GET.get('stock')

    if tag and tag != 'all':
        products = products.filter(tag__iexact=tag)

    if room and room != 'all':
        products = products.filter(room__iexact=room)

    if search:
        products = products.filter(
            Q(name__icontains=search) |
            Q(category__name__icontains=search) |
            Q(botanical_name__icontains=search) |
            Q(description__icontains=search)
        )
    if sort == 'price-low':
        products = products.order_by('price')
    elif sort == 'price-high':
        products = products.order_by('-price')
    elif sort == 'rating':
        products = products.order_by('-rating')
    elif sort == 'newest':
        products = products.order_by('-created_at')
    elif sort == 'name':
        products = products.order_by('name')
    else:
        products = products.order_by('-reviews_count', '-created_at')

    prods_list = [p.to_dict() for p in products]
    if is_unfiltered:
        _CATALOG_CACHE['products_data'] = prods_list

    return JsonResponse({
        'status': 'success',
        'count': len(prods_list),
        'products': prods_list
    })


@csrf_exempt
@require_http_methods(["GET", "PUT", "PATCH", "POST", "DELETE"])
def product_detail(request, pk):
    """
    GET: Return single product details.
    PUT/PATCH/POST: Update an existing product (Admin only).
    DELETE: Remove a product (Admin only).
    """
    product = Product.objects.filter(pk=pk).select_related('category').first()
    if not product:
        return JsonResponse({'status': 'error', 'message': f'Product #{pk} not found.'}, status=404)

    if request.method == "DELETE":
        if not _is_admin_user(request):
            return JsonResponse({
                'status': 'error',
                'code': 'ACCESS_DENIED',
                'message': 'Admin privileges required to delete products.'
            }, status=403)

        product_name = product.name
        product.delete()
        invalidate_catalog_cache()
        return JsonResponse({
            'status': 'success',
            'message': f'Product "{product_name}" has been permanently removed.'
        })

    if request.method in ["PUT", "PATCH", "POST"]:
        if not _is_admin_user(request):
            return JsonResponse({
                'status': 'error',
                'code': 'ACCESS_DENIED',
                'message': 'Admin privileges required to edit products.'
            }, status=403)

        try:
            payload = json.loads(request.body.decode('utf-8'))
        except (json.JSONDecodeError, UnicodeDecodeError):
            return JsonResponse({'status': 'error', 'message': 'Invalid JSON body.'}, status=400)

        if 'name' in payload:
            name = str(payload['name']).strip()
            if not name:
                return JsonResponse({'status': 'error', 'message': 'Product name cannot be empty.'}, status=400)
            product.name = name

        if 'botanical_name' in payload or 'botanicalName' in payload:
            product.botanical_name = payload.get('botanical_name') or payload.get('botanicalName') or ''

        if 'price' in payload:
            try:
                product.price = Decimal(str(payload['price']))
            except Exception:
                return JsonResponse({'status': 'error', 'message': 'Invalid price value.'}, status=400)

        if 'original_price' in payload or 'originalPrice' in payload:
            val = payload.get('original_price') or payload.get('originalPrice')
            try:
                product.original_price = Decimal(str(val)) if val else product.price
            except Exception:
                pass

        if 'discount' in payload:
            try:
                product.discount = int(payload['discount'])
            except (ValueError, TypeError):
                pass
        elif product.original_price and product.original_price > product.price:
            product.discount = int(round((product.original_price - product.price) / product.original_price * 100))

        cat_input = payload.get('category_id') or payload.get('categoryId') or payload.get('category')
        if cat_input is not None:
            cat_instance = None
            if isinstance(cat_input, dict):
                cat_input = cat_input.get('id') or cat_input.get('name')
            if isinstance(cat_input, int) or (isinstance(cat_input, str) and cat_input.isdigit()):
                cat_instance = Category.objects.filter(id=int(cat_input)).first()
            if not cat_instance:
                cat_instance = Category.objects.filter(name__iexact=str(cat_input)).first()
            if not cat_instance and isinstance(cat_input, str) and cat_input.strip() and cat_input != 'all':
                cat_instance, _ = Category.objects.get_or_create(
                    name=cat_input.strip(),
                    defaults={'description': f'Collection for {cat_input.strip()}'}
                )
            if cat_instance:
                product.category = cat_instance

        if 'tag' in payload:
            product.tag = payload['tag']
        if 'reorder_level' in payload or 'reorderLevel' in payload:
            try:
                product.reorder_level = max(0, int(payload.get('reorder_level', payload.get('reorderLevel'))))
            except (ValueError, TypeError):
                pass
        if 'light' in payload:
            product.light = str(payload['light'] or '').strip()
        elif 'careSpecs' in payload and isinstance(payload['careSpecs'], dict) and 'sunlight' in payload['careSpecs']:
            product.light = str(payload['careSpecs']['sunlight'] or '').strip()

        if 'water' in payload:
            product.water = str(payload['water'] or '').strip()
        elif 'careSpecs' in payload and isinstance(payload['careSpecs'], dict) and 'watering' in payload['careSpecs']:
            product.water = str(payload['careSpecs']['watering'] or '').strip()

        if 'humidity' in payload:
            product.humidity = str(payload['humidity'] or '').strip()
        elif 'careSpecs' in payload and isinstance(payload['careSpecs'], dict) and 'humidity' in payload['careSpecs']:
            product.humidity = str(payload['careSpecs']['humidity'] or '').strip()

        if 'fertilizer' in payload:
            product.fertilizer = str(payload['fertilizer'] or '').strip()
        elif 'careSpecs' in payload and isinstance(payload['careSpecs'], dict) and 'fertilizer' in payload['careSpecs']:
            product.fertilizer = str(payload['careSpecs']['fertilizer'] or '').strip()
        if 'pet_friendly' in payload or 'petFriendly' in payload:
            product.pet_friendly = bool(payload.get('pet_friendly', payload.get('petFriendly')))
        if 'air_purifying' in payload or 'airPurifying' in payload:
            product.air_purifying = bool(payload.get('air_purifying', payload.get('airPurifying')))
        if 'maintenance' in payload:
            product.maintenance = payload['maintenance']
        if 'room' in payload:
            product.room = payload['room']
        if 'description' in payload:
            product.description = payload['description']
        if 'how_to_grow' in payload or 'howToGrow' in payload:
            product.how_to_grow = payload.get('how_to_grow', payload.get('howToGrow'))
        if 'care_tips' in payload or 'careTips' in payload:
            product.care_tips = payload.get('care_tips', payload.get('careTips'))
        if 'pot_option_enabled' in payload or 'potOptionEnabled' in payload:
            product.pot_option_enabled = bool(payload.get('pot_option_enabled', payload.get('potOptionEnabled')))

        if product.pot_option_enabled:
            raw_without = payload.get('price_without_pot') if 'price_without_pot' in payload else (
                payload.get('priceWithoutPot') if 'priceWithoutPot' in payload else (
                    payload.get('without_pot_price') if 'without_pot_price' in payload else product.price_without_pot
                )
            )
            if raw_without is None or str(raw_without).strip() == '':
                return JsonResponse({'status': 'error', 'message': 'Price without pot is required when pot selection is enabled.'}, status=400)
            try:
                product.price_without_pot = Decimal(str(raw_without))
                product.without_pot_price = product.price_without_pot
                if product.price_without_pot < 0:
                    raise ValueError()
            except Exception:
                return JsonResponse({'status': 'error', 'message': 'Price without pot must be a valid non-negative number.'}, status=400)

            raw_with = payload.get('price_with_pot') if 'price_with_pot' in payload else (
                payload.get('priceWithPot') if 'priceWithPot' in payload else (
                    payload.get('with_pot_price') if 'with_pot_price' in payload else product.price_with_pot
                )
            )
            if raw_with is None or str(raw_with).strip() == '':
                return JsonResponse({'status': 'error', 'message': 'Price with pot is required when pot selection is enabled.'}, status=400)
            try:
                product.price_with_pot = Decimal(str(raw_with))
                product.with_pot_price = product.price_with_pot
                if product.price_with_pot < 0:
                    raise ValueError()
            except Exception:
                return JsonResponse({'status': 'error', 'message': 'Price with pot must be a valid non-negative number.'}, status=400)

            if 'price' not in payload:
                product.price = product.price_with_pot
        else:
            if 'price_without_pot' in payload or 'priceWithoutPot' in payload or 'without_pot_price' in payload:
                val = payload.get('price_without_pot') or payload.get('priceWithoutPot') or payload.get('without_pot_price')
                try:
                    product.price_without_pot = Decimal(str(val)) if val is not None and str(val).strip() else None
                    product.without_pot_price = product.price_without_pot
                except Exception:
                    pass
            if 'price_with_pot' in payload or 'priceWithPot' in payload or 'with_pot_price' in payload:
                val = payload.get('price_with_pot') or payload.get('priceWithPot') or payload.get('with_pot_price')
                try:
                    product.price_with_pot = Decimal(str(val)) if val is not None and str(val).strip() else None
                    product.with_pot_price = product.price_with_pot
                except Exception:
                    pass
        if 'image' in payload:
            img_val = str(payload['image'] or '').strip()
            # Strip the /media/ prefix when storing in ImageField (it stores relative paths)
            if img_val.startswith('/media/'):
                img_val = img_val[len('/media/'):]
            product.image = img_val or None
        if 'image_hover' in payload or 'imageHover' in payload:
            hover_val = str(payload.get('image_hover', payload.get('imageHover')) or '').strip()
            if hover_val.startswith('/media/'):
                hover_val = hover_val[len('/media/'):]
            product.image_hover = hover_val or None
        if 'rating' in payload:
            try:
                product.rating = float(payload['rating'])
            except (ValueError, TypeError):
                pass
        if 'reviews_count' in payload or 'reviewsCount' in payload:
            try:
                product.reviews_count = int(payload.get('reviews_count') or payload.get('reviewsCount'))
            except (ValueError, TypeError):
                pass

        product.save()

        # Update associated Stock in database
        stock_obj, _ = Stock.objects.get_or_create(
            product=product,
            defaults={'quantity': 25, 'reserved_quantity': 0, 'reorder_level': getattr(product, 'reorder_level', 5)}
        )
        if 'in_stock' in payload or 'inStock' in payload:
            in_stk = bool(payload.get('in_stock', payload.get('inStock')))
            if in_stk and stock_obj.quantity <= 0:
                stock_obj.quantity = 25
            elif not in_stk:
                stock_obj.quantity = 0
            stock_obj.save()

        if 'stock_quantity' in payload or 'stockQuantity' in payload or 'quantity' in payload:
            try:
                qty_val = max(0, int(payload.get('stock_quantity', payload.get('stockQuantity', payload.get('quantity', 0)))))
                stock_obj.quantity = qty_val
                stock_obj.save()
            except (ValueError, TypeError):
                pass

        invalidate_catalog_cache()
        return JsonResponse({
            'status': 'success',
            'message': f'Product "{product.name}" updated successfully!',
            'product': product.to_dict()
        })

    # GET request
    return JsonResponse({
        'status': 'success',
        'product': product.to_dict()
    })


@csrf_exempt
@require_http_methods(["POST", "PATCH"])
def product_toggle_stock(request, pk):
    """
    Rapid 1-click toggle for product in_stock availability.
    Accessible to authorized administrators.
    """
    if not _is_admin_user(request):
        return JsonResponse({
            'status': 'error',
            'code': 'ACCESS_DENIED',
            'message': 'Admin privileges required to modify product stock status.'
        }, status=403)

    product = Product.objects.filter(pk=pk).first()
    if not product:
        return JsonResponse({'status': 'error', 'message': f'Product #{pk} not found.'}, status=404)

    stock_obj, _ = Stock.objects.get_or_create(
        product=product,
        defaults={'quantity': 25, 'reserved_quantity': 0, 'reorder_level': getattr(product, 'reorder_level', 5)}
    )
    if stock_obj.quantity > 0:
        stock_obj.quantity = 0
    else:
        stock_obj.quantity = 25
    stock_obj.save()
    invalidate_catalog_cache()

    return JsonResponse({
        'status': 'success',
        'id': str(product.id),
        'in_stock': stock_obj.quantity > 0,
        'message': f'Stock status for "{product.name}" updated.',
        'product': product.to_dict()
    })


@csrf_exempt
@require_http_methods(["POST"])
def upload_image(request):
    """
    Handle product image upload from admin dashboard.
    Saves the exact uploaded file (e.g. '1 Areca palm.png') into MEDIA_ROOT/products/
    and returns its accessible URL.
    """
    if not _is_admin_user(request):
        return JsonResponse({
            'status': 'error',
            'code': 'ACCESS_DENIED',
            'message': 'Admin privileges required to upload images.'
        }, status=403)

    uploaded_file = request.FILES.get('image') or request.FILES.get('file')
    if not uploaded_file:
        return JsonResponse({'status': 'error', 'message': 'No image file was provided in the request.'}, status=400)

    # Validate image extension
    allowed_extensions = ['.png', '.jpg', '.jpeg', '.webp']
    ext = os.path.splitext(uploaded_file.name)[1].lower()
    if ext not in allowed_extensions:
        return JsonResponse({
            'status': 'error',
            'message': f'Invalid file format ({ext.upper() or "unknown"}). Only JPG, JPEG, PNG, and WEBP are supported.'
        }, status=400)

    # Validate file size (max 5 MB)
    max_size_bytes = 5 * 1024 * 1024
    if uploaded_file.size > max_size_bytes:
        return JsonResponse({
            'status': 'error',
            'message': f'File too large ({round(uploaded_file.size / 1024 / 1024, 1)} MB). Maximum allowed size is 5 MB.'
        }, status=400)

    # Sanitize filename while preserving recognizable name (e.g. 1_Areca_palm.png)
    original_stem = os.path.splitext(uploaded_file.name)[0]
    clean_stem = re.sub(r'[^a-zA-Z0-9_\-\s]', '', original_stem).strip().replace(' ', '_')
    unique_suffix = uuid.uuid4().hex[:6]
    final_filename = f"{clean_stem}_{unique_suffix}{ext}" if clean_stem else f"product_{unique_suffix}{ext}"

    upload_dir = os.path.join(settings.MEDIA_ROOT, 'products')
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, final_filename)

    with open(file_path, 'wb+') as destination:
        for chunk in uploaded_file.chunks():
            destination.write(chunk)

    media_url = f"/media/products/{final_filename}"
    return JsonResponse({
        'status': 'success',
        'message': f'Image "{uploaded_file.name}" uploaded successfully.',
        'url': media_url,
        'filename': final_filename,
        'original_name': uploaded_file.name,
    })


@require_http_methods(["GET"])
def inventory_summary(request):
    """
    Return comprehensive inventory telemetry metrics, categorized stock distribution,
    and live low-stock replenishment alert tracking.
    """
    all_products = list(Product.objects.all().select_related('category').prefetch_related('stocks').order_by('category__name', 'name'))
    total_products = len(all_products)
    
    total_units = sum(getattr(p, 'stock_quantity', 25) for p in all_products)
    
    in_stock_items = []
    low_stock_items = []
    out_of_stock_items = []
    
    for p in all_products:
        p_dict = p.to_dict()
        qty = p_dict.get('stockQuantity', 25)
        reorder = p_dict.get('reorderLevel', 5)
        is_instock = getattr(p, 'in_stock', True) and qty > 0
        
        if not is_instock or qty <= 0:
            out_of_stock_items.append(p_dict)
        elif qty <= reorder:
            low_stock_items.append(p_dict)
        else:
            in_stock_items.append(p_dict)

    health_pct = round((len(in_stock_items) / total_products * 100), 1) if total_products > 0 else 100.0

    # Category breakdown
    cat_distribution = []
    for cat in Category.objects.all().order_by('name'):
        cat_prods = [p for p in all_products if p.category_id == cat.id]
        cat_units = sum(getattr(p, 'stock_quantity', 25) for p in cat_prods)
        cat_instock = sum(1 for p in cat_prods if getattr(p, 'in_stock', True) and getattr(p, 'stock_quantity', 25) > getattr(p, 'reorder_level', 5))
        cat_lowstock = sum(1 for p in cat_prods if 0 < getattr(p, 'stock_quantity', 25) <= getattr(p, 'reorder_level', 5))
        cat_outofstock = sum(1 for p in cat_prods if not getattr(p, 'in_stock', True) or getattr(p, 'stock_quantity', 25) <= 0)
        
        cat_distribution.append({
            'id': cat.id,
            'name': cat.name,
            'total_varieties': len(cat_prods),
            'total_units': cat_units,
            'in_stock': cat_instock,
            'low_stock': cat_lowstock,
            'out_of_stock': cat_outofstock
        })

    return JsonResponse({
        'status': 'success',
        'metrics': {
            'total_products': total_products,
            'total_units': total_units,
            'in_stock_count': len(in_stock_items),
            'low_stock_count': len(low_stock_items),
            'out_of_stock_count': len(out_of_stock_items),
            'health_percentage': health_pct
        },
        'category_distribution': cat_distribution,
        'low_stock_alerts': low_stock_items + out_of_stock_items,
        'products': [p.to_dict() for p in all_products]
    })


@csrf_exempt
@require_http_methods(["POST", "PATCH"])
def inventory_quick_update(request, pk):
    """
    Rapidly update product inventory stock quantities, delta adjustments, and thresholds.
    """
    if not _is_admin_user(request):
        return JsonResponse({
            'status': 'error',
            'code': 'ACCESS_DENIED',
            'message': 'Admin privileges required to update inventory levels.'
        }, status=403)

    product = Product.objects.filter(pk=pk).first()
    if not product:
        return JsonResponse({'status': 'error', 'message': f'Product #{pk} not found.'}, status=404)

    try:
        payload = json.loads(request.body.decode('utf-8')) if request.body else {}
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({'status': 'error', 'message': 'Invalid JSON body.'}, status=400)

    stock_obj, _ = Stock.objects.get_or_create(
        product=product,
        defaults={'quantity': 25, 'reserved_quantity': 0, 'reorder_level': getattr(product, 'reorder_level', 5)}
    )

    if 'quantity' in payload or 'stockQuantity' in payload:
        try:
            val = payload.get('quantity', payload.get('stockQuantity'))
            stock_obj.quantity = max(0, int(val))
        except (ValueError, TypeError):
            pass
    elif 'delta' in payload:
        try:
            delta_val = int(payload.get('delta', 0))
            stock_obj.quantity = max(0, stock_obj.quantity + delta_val)
        except (ValueError, TypeError):
            pass

    if 'reserved_quantity' in payload or 'reservedQuantity' in payload:
        try:
            r_val = payload.get('reserved_quantity', payload.get('reservedQuantity'))
            stock_obj.reserved_quantity = max(0, int(r_val))
        except (ValueError, TypeError):
            pass

    if 'reorder_level' in payload or 'reorderLevel' in payload:
        try:
            val = payload.get('reorder_level', payload.get('reorderLevel'))
            stock_obj.reorder_level = max(0, int(val))
            product.reorder_level = stock_obj.reorder_level
            product.save()
        except (ValueError, TypeError):
            pass

    stock_obj.save()
    invalidate_catalog_cache()

    return JsonResponse({
        'status': 'success',
        'message': f'Inventory for "{product.name}" updated successfully.',
        'product': product.to_dict()
    })


@csrf_exempt
@require_http_methods(["POST"])
def inventory_batch_restock(request):
    """
    Batch restock multiple catalog items simultaneously.
    Payload: { ids: [1, 2, 3], add_units: 25 } or { items: [{ id: 1, quantity: 50 }, ...] }
    """
    if not _is_admin_user(request):
        return JsonResponse({
            'status': 'error',
            'code': 'ACCESS_DENIED',
            'message': 'Admin privileges required to batch restock inventory.'
        }, status=403)

    try:
        payload = json.loads(request.body.decode('utf-8'))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({'status': 'error', 'message': 'Invalid JSON body.'}, status=400)

    updated_count = 0

    if 'items' in payload and isinstance(payload['items'], list):
        for item in payload['items']:
            pid = item.get('id')
            if pid:
                p = Product.objects.filter(pk=pid).first()
                if p:
                    stock_obj, _ = Stock.objects.get_or_create(
                        product=p,
                        defaults={'quantity': 25, 'reserved_quantity': 0, 'reorder_level': getattr(p, 'reorder_level', 5)}
                    )
                    qty = item.get('quantity', 25)
                    try:
                        stock_obj.quantity = max(0, int(qty))
                        stock_obj.save()
                        updated_count += 1
                    except (ValueError, TypeError):
                        pass

    elif 'ids' in payload and isinstance(payload['ids'], list):
        add_units = 25
        try:
            add_units = int(payload.get('add_units', 25))
        except (ValueError, TypeError):
            add_units = 25

        for pid in payload['ids']:
            p = Product.objects.filter(pk=pid).first()
            if p:
                stock_obj, _ = Stock.objects.get_or_create(
                    product=p,
                    defaults={'quantity': 25, 'reserved_quantity': 0, 'reorder_level': getattr(p, 'reorder_level', 5)}
                )
                stock_obj.quantity = max(0, stock_obj.quantity + add_units)
                stock_obj.save()
                updated_count += 1

    invalidate_catalog_cache()
    return JsonResponse({
        'status': 'success',
        'updated_count': updated_count,
        'message': f'Successfully replenished inventory for {updated_count} products.'
    })



@require_http_methods(["GET"])
def role_list(request):
    """Return public list of available roles."""
    roles = Role.objects.all().order_by('name')
    data = [{
        'id': r.id,
        'name': r.name,
        'description': r.description or ''
    } for r in roles]
    return JsonResponse({'roles': data})


def _get_or_create_cart(request):
    """
    Retrieve or create the user-specific Cart.
    If authenticated, associates with the authenticated customer.
    If guest, associates with session cart_id.
    """
    user = _get_customer_user(request)
    if user and user.is_authenticated:
        cart = Cart.objects.filter(user=user).first()
        if not cart:
            cart = Cart.objects.create(user=user)
        # Migrate anonymous session cart to authenticated user if exists
        session = getattr(request, 'session', None)
        if session and session.session_key and session.get('cart_id'):
            session_cart = Cart.objects.filter(id=session['cart_id'], user=None).first()
            if session_cart and session_cart.id != cart.id:
                for s_item in session_cart.items.all():
                    existing = cart.items.filter(product=s_item.product, pot_option=s_item.pot_option).first()
                    if existing:
                        existing.quantity += s_item.quantity
                        existing.save()
                    else:
                        s_item.cart = cart
                        s_item.save()
                session_cart.delete()
                session['cart_id'] = None
        return cart
    else:
        session = getattr(request, 'session', None)
        if session is not None:
            if not session.session_key:
                session.create()
            session_cart_id = session.get('cart_id')
            if session_cart_id:
                cart = Cart.objects.filter(id=session_cart_id, user=None).first()
                if cart:
                    return cart
            cart = Cart.objects.create(user=None)
            session['cart_id'] = cart.id
            return cart
        else:
            cart = Cart.objects.filter(user=None).first()
            if not cart:
                cart = Cart.objects.create(user=None)
            return cart


def _build_cart_data(cart):
    """Serialize cart items and calculate totals dynamically from database."""
    items = cart.items.select_related('product', 'product__category').all()
    items_data = []
    cart_total = Decimal('0.00')
    total_qty = 0

    for item in items:
        p = item.product
        if not p:
            continue
        stk = p.stocks.first() if hasattr(p, 'stocks') else None
        available_qty = stk.quantity if stk else 25

        if p.pot_option_enabled:
            is_without = (not item.has_pot) or ('without' in (item.pot_option or '').lower())
            if is_without:
                unit_price = Decimal(str(p.price_without_pot or p.without_pot_price or p.price))
                display_pot = 'Without Pot'
            else:
                unit_price = Decimal(str(p.price_with_pot or p.with_pot_price or p.price))
                display_pot = 'With Pot'
        else:
            unit_price = Decimal(str(p.price))
            display_pot = ''

        subtotal = round(unit_price * item.quantity, 2)
        cart_total += subtotal
        total_qty += item.quantity

        items_data.append({
            'id': item.id,
            'product_id': p.id,
            'product': p.id,
            'name': p.name,
            'botanical_name': p.botanical_name or '',
            'price': float(unit_price),
            'quantity': item.quantity,
            'pot_option': display_pot,
            'has_pot': (display_pot == 'With Pot'),
            'subtotal': float(subtotal),
            'image': p._get_image_url(p.image) or '/images/placeholder_plant.png',
            'category': p.category.name if p.category else 'Plants',
            'available_quantity': available_qty,
            'in_stock': available_qty >= item.quantity,
        })

    return {
        'id': cart.id,
        'items': items_data,
        'total_items': total_qty,
        'total_amount': float(cart_total),
        'total': float(cart_total),
    }


@csrf_exempt
def cart_view(request):
    """
    GET: Retrieve current user's cart with live prices and stock availability from database.
    DELETE: Clear all items from current user's cart.
    """
    cart = _get_or_create_cart(request)

    if request.method == "DELETE":
        cart.items.all().delete()
        return JsonResponse({
            'status': 'success',
            'message': 'Cart cleared successfully.',
            'cart': {
                'id': cart.id,
                'items': [],
                'total_items': 0,
                'total_amount': 0.0,
                'total': 0.0,
            }
        })

    # GET
    cart_data = _build_cart_data(cart)
    return JsonResponse({
        'status': 'success',
        'cart': cart_data
    })


@csrf_exempt
@require_http_methods(["POST"])
def cart_add_item(request):
    """
    Add a product to cart with strict server-side inventory verification.
    Rejects with HTTP 400 if requested quantity exceeds available stock.
    """
    try:
        data = json.loads(request.body.decode('utf-8'))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({'status': 'error', 'message': 'Invalid JSON body.'}, status=400)

    prod_id = data.get('product_id') or data.get('productId') or data.get('product') or data.get('id')
    qty = max(1, int(data.get('quantity', 1)))

    if not prod_id:
        return JsonResponse({'status': 'error', 'message': 'Product ID is required.'}, status=400)

    product = Product.objects.filter(id=prod_id).first()
    if not product:
        return JsonResponse({'status': 'error', 'message': f'Product with ID {prod_id} not found.'}, status=404)

    stk = product.stocks.first()
    available = stk.quantity if stk else 25

    cart = _get_or_create_cart(request)

    raw_pot = data.get('pot_option') or data.get('pot') or data.get('selectedPot')
    if isinstance(raw_pot, dict):
        p_type = raw_pot.get('type') or raw_pot.get('id') or ''
        pot_name = raw_pot.get('name') or ('Without Pot' if p_type == 'without_pot' else 'With Pot')
        has_p = p_type != 'without_pot' and 'without' not in pot_name.lower()
    elif isinstance(raw_pot, str) and raw_pot.strip():
        pot_name = raw_pot.strip()
        has_p = 'without' not in pot_name.lower()
    else:
        has_p = bool(data.get('has_pot', data.get('hasPot', True)))
        pot_name = 'With Pot' if has_p else 'Without Pot'

    if not product.pot_option_enabled:
        pot_name = ''
        has_p = False
    else:
        pot_name = 'Without Pot' if ('without' in pot_name.lower() or not has_p) else 'With Pot'
        has_p = (pot_name == 'With Pot')

    existing_item = cart.items.filter(product=product, pot_option=pot_name).first()
    current_in_cart = existing_item.quantity if existing_item else 0
    new_total_qty = current_in_cart + qty

    if new_total_qty > available:
        return JsonResponse({
            'status': 'error',
            'code': 'INSUFFICIENT_STOCK',
            'message': f"Insufficient stock for '{product.name}'. Available: {available}, already in cart: {current_in_cart}."
        }, status=400)

    if existing_item:
        existing_item.quantity = new_total_qty
        existing_item.has_pot = has_p
        existing_item.save()
        item_obj = existing_item
    else:
        item_obj = CartItem.objects.create(
            cart=cart,
            product=product,
            quantity=qty,
            pot_option=pot_name,
            has_pot=has_p
        )

    return JsonResponse({
        'status': 'success',
        'message': f"Added '{product.name}' to cart.",
        'item': item_obj.to_dict(),
    }, status=201)


@csrf_exempt
def cart_item_detail(request, item_id):
    """
    PATCH/PUT: Update quantity of a cart item with inventory validation.
    DELETE/POST: Remove item from cart.
    GET: Retrieve single cart item details.
    """
    cart = _get_or_create_cart(request)
    # Search by CartItem ID first, fallback to Product ID
    item = cart.items.filter(id=item_id).first()
    if not item:
        item = cart.items.filter(product_id=item_id).first()

    if not item:
        # If the item doesn't exist anymore, for DELETE return success and updated cart
        if request.method in ["DELETE", "POST"]:
            return JsonResponse({
                'status': 'success',
                'message': 'Item already removed from cart.',
                'cart': _build_cart_data(cart)
            })
        return JsonResponse({'status': 'error', 'message': 'Cart item not found or does not belong to your cart.'}, status=404)

    if request.method in ["PUT", "PATCH"]:
        try:
            data = json.loads(request.body.decode('utf-8'))
        except (json.JSONDecodeError, UnicodeDecodeError):
            return JsonResponse({'status': 'error', 'message': 'Invalid JSON body.'}, status=400)

        new_qty = int(data.get('quantity', 1))
        if new_qty <= 0:
            item.delete()
            return JsonResponse({
                'status': 'success',
                'message': 'Item removed from cart.',
                'cart': _build_cart_data(cart)
            })

        stk = item.product.stocks.first() if hasattr(item.product, 'stocks') else None
        available = stk.quantity if stk else 25
        if new_qty > available:
            return JsonResponse({
                'status': 'error',
                'code': 'INSUFFICIENT_STOCK',
                'message': f"Insufficient stock for '{item.product.name}'. Only {available} available in stock."
            }, status=400)

        item.quantity = new_qty
        item.save()
        return JsonResponse({
            'status': 'success',
            'item': item.to_dict(),
            'cart': _build_cart_data(cart)
        })

    elif request.method in ["DELETE", "POST"]:
        item.delete()
        return JsonResponse({
            'status': 'success',
            'message': 'Item removed from cart.',
            'cart': _build_cart_data(cart)
        })

    elif request.method == "GET":
        return JsonResponse({
            'status': 'success',
            'item': item.to_dict()
        })

    return JsonResponse({'status': 'error', 'message': 'Method not allowed.'}, status=405)


@csrf_exempt
@require_http_methods(["DELETE", "POST"])
def cart_clear(request):
    """
    Clear all items from current user's cart.
    """
    cart = _get_or_create_cart(request)
    cart.items.all().delete()
    return JsonResponse({'status': 'success', 'message': 'Cart cleared.'})


@csrf_exempt
def create_order(request):
    """
    GET: Return orders for customer (by authenticated user session, phone, or email).
         Customer isolation strictly enforced: unauthenticated requests without query filters
         receive an empty list (no leakage of other users' orders).
    POST: Place an order from the frontend checkout and persist to database.
          Enforces inventory validation: rejects with HTTP 400 if requested quantity exceeds stock.
          Calculates totals strictly from database Product.price (never trusts client prices).
          Decrements inventory and clears user's Cart atomically.
    """
    if request.method == "GET":
        user = _get_customer_user(request)
        if user and user.is_authenticated:
            # Normal authenticated customer: strictly restricted to their own orders
            orders = Order.objects.filter(customer=user).distinct().prefetch_related('items', 'items__product').order_by('-created_at')
        else:
            phone = request.GET.get('phone', '').strip()
            email = request.GET.get('email', '').strip()
            if phone or email:
                q = Q()
                if email:
                    q |= Q(customer__email__iexact=email)
                if phone:
                    clean_p = re.sub(r'\D', '', phone)
                    if len(clean_p) == 12 and clean_p.startswith('91'):
                        clean_p = clean_p[2:]
                    q |= Q(shipping_address__icontains=clean_p or phone)
                # Unauthenticated guest lookup: never expose admin/staff orders
                orders = Order.objects.filter(q, customer__is_staff=False, customer__is_superuser=False).distinct().prefetch_related('items', 'items__product').order_by('-created_at')
            else:
                orders = Order.objects.none()

        orders_list = [o.to_dict() for o in orders]
        return JsonResponse({
            'status': 'success',
            'count': len(orders_list),
            'orders': orders_list
        })

    try:
        payload = json.loads(request.body.decode('utf-8'))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({'status': 'error', 'message': 'Invalid JSON payload.'}, status=400)

    items_data = payload.get('items', [])
    if not items_data:
        return JsonResponse({'status': 'error', 'message': 'Cart is empty. Please add items before placing an order.'}, status=400)

    # 1. Server-side validation of all items and inventory stock BEFORE making any changes
    validated_items = []
    total_amount = Decimal('0.00')

    for itm in items_data:
        prod_id = itm.get('product_id') or itm.get('productId') or itm.get('product') or itm.get('rawId') or itm.get('id')
        qty = max(1, int(itm.get('quantity', 1)))

        prod = Product.objects.filter(id=prod_id).first() if prod_id else None
        if not prod:
            return JsonResponse({'status': 'error', 'message': f'Product with ID {prod_id} not found.'}, status=404)

        stock_obj = prod.stocks.first() if hasattr(prod, 'stocks') else None
        available = stock_obj.quantity if stock_obj else 25

        if qty > available:
            return JsonResponse({
                'status': 'error',
                'code': 'INSUFFICIENT_STOCK',
                'message': f"Insufficient stock for '{prod.name}'. Requested {qty}, but only {available} available in stock."
            }, status=400)

        # Calculate unit price and subtotal strictly from database
        raw_pot = itm.get('selectedPot') or itm.get('pot_option') or itm.get('pot') or ''
        if isinstance(raw_pot, dict):
            p_type = raw_pot.get('type') or raw_pot.get('id') or ''
            pot_name = raw_pot.get('name') or ('Without Pot' if p_type == 'without_pot' else 'With Pot')
            has_p = p_type != 'without_pot' and 'without' not in pot_name.lower()
        elif isinstance(raw_pot, str) and raw_pot.strip():
            pot_name = raw_pot.strip()
            has_p = 'without' not in pot_name.lower()
        else:
            has_p = bool(itm.get('has_pot', itm.get('hasPot', True)))
            pot_name = 'With Pot' if has_p else 'Without Pot'

        if prod.pot_option_enabled:
            is_without = (not has_p) or ('without' in pot_name.lower())
            if is_without:
                final_pot = 'Without Pot'
                has_p = False
                unit_price = Decimal(str(prod.price_without_pot or prod.without_pot_price or prod.price))
            else:
                final_pot = 'With Pot'
                has_p = True
                unit_price = Decimal(str(prod.price_with_pot or prod.with_pot_price or prod.price))
        else:
            final_pot = ''
            has_p = False
            unit_price = Decimal(str(prod.price))

        subtotal = round(unit_price * qty, 2)
        total_amount += subtotal
        validated_items.append((prod, qty, unit_price, subtotal, stock_obj, final_pot, has_p))

    customer = payload.get('customer', {})
    shipping_fee = Decimal(str(payload.get('shipping_fee') if payload.get('shipping_fee') is not None else (0 if total_amount >= 499 else 79)))
    discount_val = Decimal(str(payload.get('discount') or payload.get('discount_amount') or 0))
    grand_total = max(Decimal('0.00'), total_amount - discount_val + shipping_fee)

    import uuid, datetime
    from django.utils import timezone
    date_str = timezone.localtime(timezone.now()).strftime('%Y%m%d')
    order_id = f"EHAAT-{date_str}-{uuid.uuid4().hex[:6].upper()}"

    user = _get_customer_user(request)
    cust_email = str(customer.get('email', '')).strip()
    cust_phone = str(customer.get('phone', '')).strip()
    cust_username = str(customer.get('username', '')).strip()
    cust_name = str(customer.get('name', '')).strip()

    if user and user.is_authenticated:
        # If user is staff/superuser:
        # An admin order must only be attributed to Admin if the order is placed with Admin's email (Test 3).
        # If customer payload specifies a different email, resolve the customer that owns that email!
        if user.is_staff or user.is_superuser:
            if cust_email and (user.email or '').lower() != cust_email.lower():
                matched_user = User.objects.filter(email__iexact=cust_email).first()
                if not matched_user and cust_username:
                    matched_user = User.objects.filter(username__iexact=cust_username).first()
                if not matched_user and cust_name:
                    matched_user = User.objects.filter(first_name__iexact=cust_name).first()
                if matched_user:
                    user = matched_user
                else:
                    user = None
    else:
        # Unauthenticated request: match registered customer account
        if cust_email:
            user = User.objects.filter(email__iexact=cust_email).first()
        if not user and cust_username:
            user = User.objects.filter(username__iexact=cust_username).first()
        if not user and cust_name:
            user = User.objects.filter(first_name__iexact=cust_name).first()
        if not user and cust_phone:
            clean_p = re.sub(r'\D', '', cust_phone)
            if len(clean_p) == 12 and clean_p.startswith('91'):
                clean_p = clean_p[2:]
            user = User.objects.filter(profile__phone_number__icontains=clean_p).first() if clean_p else None

    # CRITICAL: Prevent Admin account from being used as a default/accidental customer
    if user and (user.is_staff or user.is_superuser):
        if cust_email and (user.email or '').lower() != cust_email.lower():
            user = None

    # Build shipping address string preserving customer contact info
    if not cust_name and user:
        cust_name = user.get_full_name() or user.first_name or user.username
    if not cust_phone and user and hasattr(user, 'profile') and user.profile.phone_number:
        cust_phone = user.profile.phone_number
    if not cust_email and user and user.email:
        cust_email = user.email

    address = customer.get('address', '').strip()
    city = customer.get('city', '').strip()
    state = customer.get('state', '').strip()
    pincode = customer.get('pincode', '').strip()
    addr_parts = [p for p in [address, city, state, pincode] if p]
    shipping_address = ', '.join(addr_parts) or address or 'Not specified'
    if cust_phone and cust_phone not in shipping_address:
        shipping_address = f"{shipping_address} (Phone: {cust_phone})"
    if cust_email and cust_email not in shipping_address:
        shipping_address = f"{shipping_address} [Email: {cust_email}]"

    with transaction.atomic():
        order = Order.objects.create(
            customer=user,
            order_number=order_id,
            total_amount=grand_total,
            status='Pending',
            address=address,
            city=city,
            state=state,
            pincode=pincode,
            shipping_address=shipping_address
        )

        # Link order and persist customer's delivery location to UserProfile in database
        if user:
            try:
                profile, _ = UserProfile.objects.get_or_create(user=user)
                has_prof_updates = False
                if address and profile.address != address:
                    profile.address = address
                    has_prof_updates = True
                if city and profile.city != city:
                    profile.city = city
                    has_prof_updates = True
                if state and profile.state != state:
                    profile.state = state
                    has_prof_updates = True
                if pincode and profile.pincode != pincode:
                    profile.pincode = pincode
                    has_prof_updates = True
                if cust_phone and not profile.phone_number:
                    profile.phone_number = cust_phone
                    has_prof_updates = True
                if has_prof_updates:
                    profile.save()
            except Exception:
                pass

        for prod, qty, unit_price, subtotal, stock_obj, pot_name, has_p in validated_items:
            OrderItem.objects.create(
                order=order,
                product=prod,
                quantity=qty,
                unit_price=unit_price,
                subtotal=subtotal,
                pot_option=pot_name,
                has_pot=has_p
            )

            # Deduct inventory stock in database
            if stock_obj:
                stock_obj.quantity = max(0, stock_obj.quantity - qty)
                stock_obj.save(update_fields=['quantity'])

        # Clear purchased items from customer's database cart
        if user:
            for u_cart in Cart.objects.filter(user=user):
                u_cart.items.all().delete()
        session = getattr(request, 'session', None)
        if session and session.session_key and session.get('cart_id'):
            s_cart = Cart.objects.filter(id=session['cart_id'], user=None).first()
            if s_cart:
                s_cart.items.all().delete()

        invalidate_catalog_cache()

    order_dict = order.to_dict()
    return JsonResponse({
        'status': 'success',
        'orderId': order.order_number,
        'order_number': order.order_number,
        'order': order_dict,
        'items': order_dict.get('items', []),
        'itemsCount': len(validated_items),
        'total': float(order.total_amount),
        'message': f'Order {order.order_number} placed successfully! Thank you for shopping with ITM E-Haat.'
    }, status=201)


@require_http_methods(["GET"])
def customer_order_detail(request, order_number):
    """
    Retrieve specific order detail.
    Customer privacy strictly enforced: Customer A cannot view Customer B's order.
    """
    order = Order.objects.filter(order_number=order_number).prefetch_related('items', 'items__product').first()
    if not order:
        return JsonResponse({'status': 'error', 'message': f'Order #{order_number} not found.'}, status=404)

    user = _get_authenticated_user(request)

    # Admin access
    if user and _is_admin_user(user):
        return JsonResponse({'status': 'success', 'order': order.to_dict()})

    # Authenticated customer ownership
    if user and user.is_authenticated:
        if order.customer_id and order.customer_id != user.id:
            return JsonResponse({
                'status': 'error',
                'code': 'FORBIDDEN',
                'message': 'Access denied. You do not have permission to view this order.'
            }, status=403)
        return JsonResponse({'status': 'success', 'order': order.to_dict()})

    # Guest user verification via phone or email query
    phone = request.GET.get('phone', '').strip()
    email = request.GET.get('email', '').strip()
    is_authorized = False
    if phone and phone in order.shipping_address:
        is_authorized = True
    if email and order.customer and order.customer.email.lower() == email.lower():
        is_authorized = True

    if not is_authorized:
        return JsonResponse({
            'status': 'error',
            'code': 'FORBIDDEN',
            'message': 'Access denied. Please provide matching credentials to view this order.'
        }, status=403)

    return JsonResponse({'status': 'success', 'order': order.to_dict()})


@require_http_methods(["GET"])
def admin_orders_list(request):
    """
    Return all customer orders with filtering, searching, sorting, and telemetry metrics.
    Admin authorization required.
    """
    user = _get_authenticated_user(request)
    if not _is_admin_user(user):
        return JsonResponse({
            'status': 'error',
            'code': 'ACCESS_DENIED',
            'message': 'Admin privileges required to access order management.'
        }, status=403)

    qs = Order.objects.all().prefetch_related('items', 'items__product')

    # Telemetry metrics across all orders
    all_orders = list(qs)
    total_orders = len(all_orders)
    def _norm_status(val):
        return (val or '').lower().replace(' ', '_').strip()

    total_revenue = sum(float(o.total_amount) for o in all_orders if _norm_status(o.status) != 'cancelled')
    pending_count = sum(1 for o in all_orders if _norm_status(o.status) == 'pending')
    processing_count = sum(1 for o in all_orders if _norm_status(o.status) == 'processing')
    dispatched_count = sum(1 for o in all_orders if _norm_status(o.status) == 'dispatched')
    out_for_delivery_count = sum(1 for o in all_orders if _norm_status(o.status) in ['out_for_delivery', 'out for delivery'])
    delivered_count = sum(1 for o in all_orders if _norm_status(o.status) == 'delivered')
    cancelled_count = sum(1 for o in all_orders if _norm_status(o.status) == 'cancelled')

    # Status filter
    status_filter = request.GET.get('status', '').strip().lower()
    if status_filter and status_filter != 'all':
        if status_filter == 'out_for_delivery':
            from django.db.models import Q
            qs = qs.filter(Q(status__iexact='out_for_delivery') | Q(status__iexact='out for delivery'))
        else:
            qs = qs.filter(status__iexact=status_filter)

    # Search filter
    search_query = request.GET.get('search', '').strip()
    if search_query:
        from django.db.models import Q
        norm_status_q = search_query.replace('_', ' ')
        qs = qs.filter(
            Q(order_number__icontains=search_query) |
            Q(status__icontains=search_query) |
            Q(status__icontains=norm_status_q) |
            Q(shipping_address__icontains=search_query) |
            Q(customer__username__icontains=search_query) |
            Q(customer__first_name__icontains=search_query) |
            Q(customer__last_name__icontains=search_query) |
            Q(customer__email__icontains=search_query) |
            Q(customer__profile__phone_number__icontains=search_query)
        )

    # Sort
    sort_by = request.GET.get('sort', '-created_at')
    valid_sorts = ['created_at', '-created_at', 'total_amount', '-total_amount', 'status']
    if sort_by in valid_sorts:
        qs = qs.order_by(sort_by)
    else:
        qs = qs.order_by('-created_at')

    orders_data = [o.to_dict() for o in qs]

    return JsonResponse({
        'status': 'success',
        'metrics': {
            'total_orders': total_orders,
            'total_revenue': round(total_revenue, 2),
            'pending_count': pending_count,
            'processing_count': processing_count,
            'dispatched_count': dispatched_count,
            'out_for_delivery_count': out_for_delivery_count,
            'delivered_count': delivered_count,
            'cancelled_count': cancelled_count,
        },
        'count': len(orders_data),
        'orders': orders_data
    })


@csrf_exempt
@require_http_methods(["GET", "DELETE"])
def admin_order_detail(request, pk):
    """
    Return comprehensive details for a specific order by ID or order_id string.
    Supports DELETE method as well.
    """
    if request.method == "DELETE":
        return admin_order_delete(request, pk)

    user = _get_authenticated_user(request)
    if not _is_admin_user(user):
        return JsonResponse({
            'status': 'error',
            'code': 'ACCESS_DENIED',
            'message': 'Admin privileges required to view order details.'
        }, status=403)

    order = None
    if isinstance(pk, int) or (isinstance(pk, str) and pk.isdigit()):
        order = Order.objects.filter(pk=int(pk)).prefetch_related('items', 'items__product').first()
    if not order and isinstance(pk, str):
        order = Order.objects.filter(order_number__iexact=pk).prefetch_related('items', 'items__product').first()

    if not order:
        return JsonResponse({'status': 'error', 'message': f'Order #{pk} not found.'}, status=404)

    return JsonResponse({
        'status': 'success',
        'order': order.to_dict()
    })


@csrf_exempt
@require_http_methods(["DELETE", "POST"])
def admin_order_delete(request, pk):
    """
    Permanently delete an order and its line items from the database (Admin only).
    """
    user = _get_authenticated_user(request)
    if not _is_admin_user(user):
        return JsonResponse({
            'status': 'error',
            'code': 'ACCESS_DENIED',
            'message': 'Admin privileges required to delete orders.'
        }, status=403)

    order = None
    if isinstance(pk, int) or (isinstance(pk, str) and pk.isdigit()):
        order = Order.objects.filter(pk=int(pk)).first()
    if not order and isinstance(pk, str):
        order = Order.objects.filter(order_number__iexact=pk).first()

    if not order:
        return JsonResponse({'status': 'error', 'message': f'Order #{pk} not found.'}, status=404)

    order_num = order.order_number or str(order.id)
    with transaction.atomic():
        order.items.all().delete()
        order.delete()

    return JsonResponse({
        'status': 'success',
        'message': f'Order #{order_num} has been permanently deleted.'
    })


@csrf_exempt
@require_http_methods(["POST", "PATCH"])
def admin_order_update_status(request, pk):
    """
    Update order status, delivery tracking number, notes, and payment status.
    """
    user = _get_authenticated_user(request)
    if not _is_admin_user(user):
        return JsonResponse({
            'status': 'error',
            'code': 'ACCESS_DENIED',
            'message': 'Admin privileges required to update orders.'
        }, status=403)

    order = None
    if isinstance(pk, int) or (isinstance(pk, str) and pk.isdigit()):
        order = Order.objects.filter(pk=int(pk)).first()
    if not order and isinstance(pk, str):
        order = Order.objects.filter(order_number__iexact=pk).first()

    if not order:
        return JsonResponse({'status': 'error', 'message': f'Order #{pk} not found.'}, status=404)

    try:
        payload = json.loads(request.body.decode('utf-8')) if request.body else {}
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({'status': 'error', 'message': 'Invalid JSON body.'}, status=400)

    # Allowed statuses
    valid_statuses = ['pending', 'processing', 'dispatched', 'out_for_delivery', 'delivered', 'cancelled']
    if 'status' in payload:
        new_status = str(payload['status']).strip().lower()
        if new_status in valid_statuses:
            status_map = {
                'pending': 'Pending',
                'processing': 'Processing',
                'dispatched': 'Dispatched',
                'out_for_delivery': 'Out for Delivery',
                'delivered': 'Delivered',
                'cancelled': 'Cancelled',
            }
            order.status = status_map.get(new_status, 'Pending')

    if 'shipping_address' in payload:
        order.shipping_address = str(payload['shipping_address']).strip()
    elif 'delivery_address' in payload:
        order.shipping_address = str(payload['delivery_address']).strip()

    order.save()

    return JsonResponse({
        'status': 'success',
        'message': f'Order {order.order_number} updated to status "{order.get_status_display()}".',
        'order': order.to_dict()
    })


# ---------------------------------------------------------------------------
#  Admin Customer Management Endpoints
# ---------------------------------------------------------------------------

@require_http_methods(["GET"])
def admin_customers_list(request):
    """
    Return all registered customer accounts with order telemetry, search, and filtering.
    Admin authorization required.
    """
    if not _is_admin_user(request):
        return JsonResponse({
            'status': 'error',
            'code': 'ACCESS_DENIED',
            'message': 'Admin privileges required to access customer management.'
        }, status=403)

    from django.db.models import Q

    # Query only customer accounts (exclude staff/superusers)
    qs = User.objects.filter(is_staff=False, is_superuser=False).select_related('profile', 'profile__role')

    all_users = list(qs)
    total_customers = len(all_users)
    active_customers = sum(1 for u in all_users if u.is_active)
    verified_phone_customers = sum(1 for u in all_users if hasattr(u, 'profile') and u.profile and u.profile.phone_number)

    # Calculate real order counts and spend for all customers
    user_orders_map = {}
    for ord in Order.objects.all():
        cid = getattr(ord, 'customer_id', None)
        if cid:
            user_orders_map.setdefault(cid, []).append(ord)

    customers_with_orders = sum(1 for uid in user_orders_map if len(user_orders_map[uid]) > 0)

    # Search filter
    search_query = request.GET.get('search', '').strip()
    if search_query:
        qs = qs.filter(
            Q(username__icontains=search_query) |
            Q(first_name__icontains=search_query) |
            Q(last_name__icontains=search_query) |
            Q(email__icontains=search_query) |
            Q(profile__phone_number__icontains=search_query)
        )

    # Status filter
    status_filter = request.GET.get('status', 'all').strip().lower()
    if status_filter == 'active':
        qs = qs.filter(is_active=True)
    elif status_filter == 'inactive':
        qs = qs.filter(is_active=False)

    customers_data = []
    for u in qs:
        phone = u.profile.phone_number if (hasattr(u, 'profile') and u.profile) else ''
        role_name = u.profile.role.name if (hasattr(u, 'profile') and u.profile and u.profile.role) else 'Customer'
        full_name = f"{u.first_name} {u.last_name}".strip() or u.username
        if full_name == 'Green Friend' and phone:
            display_name = f"Member ({phone[-4:]})"
        else:
            display_name = full_name

        orders = user_orders_map.get(u.id, [])
        orders_count = len(orders)
        total_spent = sum(float(o.total_amount) for o in orders if o.status != 'cancelled')

        if status_filter == 'with_orders' and orders_count == 0:
            continue

        customers_data.append({
            'id': u.id,
            'username': u.username,
            'name': display_name,
            'first_name': u.first_name,
            'last_name': u.last_name,
            'email': u.email or '—',
            'phone': phone or '—',
            'role': role_name,
            'is_active': u.is_active,
            'date_joined': u.date_joined.strftime('%d %b %Y, %I:%M %p') if u.date_joined else '—',
            'date_joined_short': u.date_joined.strftime('%d %b %Y') if u.date_joined else '—',
            'last_login': u.last_login.strftime('%d %b %Y, %I:%M %p') if u.last_login else 'Never',
            'orders_count': orders_count,
            'total_spent': round(total_spent, 2)
        })

    # Sort
    sort_by = request.GET.get('sort', '-date_joined')
    if sort_by == 'name':
        customers_data.sort(key=lambda c: c['name'].lower())
    elif sort_by == '-orders_count':
        customers_data.sort(key=lambda c: c['orders_count'], reverse=True)
    elif sort_by == '-total_spent':
        customers_data.sort(key=lambda c: c['total_spent'], reverse=True)
    elif sort_by == 'date_joined':
        customers_data.sort(key=lambda c: c['id'])
    else:  # -date_joined
        customers_data.sort(key=lambda c: c['id'], reverse=True)

    return JsonResponse({
        'status': 'success',
        'metrics': {
            'total_customers': total_customers,
            'active_customers': active_customers,
            'verified_phone_customers': verified_phone_customers,
            'customers_with_orders': customers_with_orders,
        },
        'count': len(customers_data),
        'customers': customers_data
    })


@csrf_exempt
@require_http_methods(["GET", "DELETE"])
def admin_customer_detail(request, pk):
    """
    Return comprehensive profile and purchase history for a specific customer.
    Supports DELETE method as well.
    """
    if request.method == "DELETE":
        return admin_customer_delete(request, pk)

    if not _is_admin_user(request):
        return JsonResponse({
            'status': 'error',
            'code': 'ACCESS_DENIED',
            'message': 'Admin privileges required to view customer details.'
        }, status=403)

    u = User.objects.filter(pk=pk).select_related('profile', 'profile__role').first()
    if not u:
        return JsonResponse({'status': 'error', 'message': f'Customer #{pk} not found.'}, status=404)

    phone = u.profile.phone_number if (hasattr(u, 'profile') and u.profile) else ''
    role_name = u.profile.role.name if (hasattr(u, 'profile') and u.profile and u.profile.role) else 'Customer'
    full_name = f"{u.first_name} {u.last_name}".strip() or u.username

    customer_orders = Order.objects.filter(
        customer=u
    ).prefetch_related('items').order_by('-created_at')

    orders_data = [o.to_dict() for o in customer_orders]
    total_spent = sum(float(o.total_amount) for o in customer_orders if o.status != 'cancelled')

    return JsonResponse({
        'status': 'success',
        'customer': {
            'id': u.id,
            'username': u.username,
            'name': full_name,
            'first_name': u.first_name,
            'last_name': u.last_name,
            'email': u.email or '—',
            'phone': phone or '—',
            'role': role_name,
            'is_active': u.is_active,
            'date_joined': u.date_joined.strftime('%d %b %Y, %I:%M %p') if u.date_joined else '—',
            'last_login': u.last_login.strftime('%d %b %Y, %I:%M %p') if u.last_login else 'Never',
            'orders_count': len(orders_data),
            'total_spent': round(total_spent, 2),
            'orders': orders_data
        }
    })


@csrf_exempt
@require_http_methods(["DELETE", "POST"])
def admin_customer_delete(request, pk):
    """
    Permanently delete a customer account from the database (Admin only).
    Preserves database integrity by detaching existing orders rather than breaking foreign keys.
    """
    if not _is_admin_user(request):
        return JsonResponse({
            'status': 'error',
            'code': 'ACCESS_DENIED',
            'message': 'Admin privileges required to delete customer accounts.'
        }, status=403)

    u = User.objects.filter(pk=pk).first()
    if not u:
        return JsonResponse({'status': 'error', 'message': f'Customer #{pk} not found.'}, status=404)

    if u.is_superuser or u.is_staff:
        return JsonResponse({
            'status': 'error',
            'code': 'FORBIDDEN',
            'message': 'Administrator and staff accounts cannot be deleted from the customer management panel.'
        }, status=403)

    active_admin = _get_authenticated_user(request)
    if active_admin and u.id == active_admin.id:
        return JsonResponse({
            'status': 'error',
            'code': 'FORBIDDEN',
            'message': 'You cannot delete your own active administrator account.'
        }, status=403)

    customer_name = f"{u.first_name} {u.last_name}".strip() or u.username
    with transaction.atomic():
        # Disassociate customer from past orders so order history and sales financial audits are preserved
        Order.objects.filter(customer=u).update(customer=None)
        # Clear customer carts
        Cart.objects.filter(user=u).delete()
        # Delete profile if exists
        if hasattr(u, 'profile') and u.profile:
            u.profile.delete()
        # Delete the user account permanently
        u.delete()

    return JsonResponse({
        'status': 'success',
        'message': f'Customer account "{customer_name}" has been permanently deleted.'
    })


@csrf_exempt
@require_http_methods(["POST", "PATCH"])
def admin_customer_toggle_status(request, pk):
    """
    Toggle customer account is_active status (activate or suspend).
    """
    if not _is_admin_user(request):
        return JsonResponse({
            'status': 'error',
            'code': 'ACCESS_DENIED',
            'message': 'Admin privileges required to modify customer status.'
        }, status=403)

    u = User.objects.filter(pk=pk).first()
    if not u:
        return JsonResponse({'status': 'error', 'message': f'Customer #{pk} not found.'}, status=404)

    u.is_active = not u.is_active
    u.save(update_fields=['is_active'])

    return JsonResponse({
        'status': 'success',
        'id': u.id,
        'is_active': u.is_active,
        'message': f'Customer "{u.first_name or u.username}" status changed to {"Active" if u.is_active else "Suspended"}.'
    })


@csrf_exempt
@require_http_methods(["POST"])
def admin_customer_create(request):
    """
    Register a new customer account directly from the Admin Portal.
    """
    if not _is_admin_user(request):
        return JsonResponse({
            'status': 'error',
            'code': 'ACCESS_DENIED',
            'message': 'Admin privileges required to create customers.'
        }, status=403)

    try:
        data = json.loads(request.body.decode('utf-8'))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({'status': 'error', 'message': 'Invalid JSON body.'}, status=400)

    first_name = str(data.get('first_name', '')).strip()
    last_name = str(data.get('last_name', '')).strip()
    email = str(data.get('email', '')).strip().lower()
    raw_phone = str(data.get('phone_number', data.get('phone', ''))).strip()

    if not first_name:
        return JsonResponse({'status': 'error', 'message': 'First name is required.'}, status=400)

    clean_phone = re.sub(r'\D', '', raw_phone)
    if len(clean_phone) == 12 and clean_phone.startswith('91'):
        clean_phone = clean_phone[2:]

    if email and User.objects.filter(email__iexact=email).exists():
        return JsonResponse({'status': 'error', 'message': f'An account with email {email} already exists.'}, status=409)

    # Generate username
    if email:
        base_user = re.sub(r'[^a-zA-Z0-9_]', '', email.split('@')[0]) or 'user'
    elif clean_phone:
        base_user = f"user_{clean_phone}"
    else:
        base_user = re.sub(r'[^a-zA-Z0-9_]', '', first_name.lower()) or 'customer'

    candidate = base_user
    idx = 1
    while User.objects.filter(username__iexact=candidate).exists():
        candidate = f"{base_user}_{idx}"
        idx += 1
    username = candidate

    user = User.objects.create_user(
        username=username,
        email=email,
        first_name=first_name,
        last_name=last_name
    )
    user.set_unusable_password()
    user.save()

    profile, _ = UserProfile.objects.get_or_create(user=user)
    if clean_phone:
        profile.phone_number = clean_phone
    customer_role = Role.objects.filter(name='Customer').first()
    if customer_role:
        profile.role = customer_role
    profile.save()

    return JsonResponse({
        'status': 'success',
        'message': f'Customer "{first_name}" created successfully!',
        'customer': {
            'id': user.id,
            'username': user.username,
            'name': f"{first_name} {last_name}".strip(),
            'email': user.email or '—',
            'phone': clean_phone or '—',
            'role': 'Customer',
            'is_active': True,
            'date_joined': user.date_joined.strftime('%d %b %Y, %I:%M %p'),
            'orders_count': 0,
            'total_spent': 0.0
        }
    }, status=201)


# ---------------------------------------------------------------------------
#  Authentication API endpoints (Login / Register / Logout / Current User)
# ---------------------------------------------------------------------------

def _serialize_user(user):
    """Return a JSON-safe dict for the authenticated user."""
    profile = UserProfile.objects.filter(user=user).select_related('role').first()
    role_name = profile.role.name if (profile and profile.role) else 'Customer'
    phone = profile.phone_number if (profile and profile.phone_number) else ''
    address = (profile.address if profile else '') or ''
    city = (profile.city if profile else '') or ''
    state = (profile.state if profile else '') or ''
    pincode = (profile.pincode if profile else '') or ''

    # If the user profile doesn't have an address or pincode yet, check their most recent order from the database
    if not (address and pincode) and user and getattr(user, 'is_authenticated', False):
        last_order = Order.objects.filter(customer=user).order_by('-created_at').first()
        if last_order:
            address = address or getattr(last_order, 'address', '') or ''
            city = city or getattr(last_order, 'city', '') or ''
            state = state or getattr(last_order, 'state', '') or ''
            pincode = pincode or getattr(last_order, 'pincode', '') or ''

    is_admin = bool(user.is_staff or user.is_superuser or (role_name.lower() == 'admin'))
    return {
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'first_name': user.first_name,
        'last_name': user.last_name,
        'phone_number': phone,
        'address': address,
        'city': city,
        'state': state,
        'pincode': pincode,
        'role': role_name,
        'is_staff': user.is_staff,
        'is_superuser': user.is_superuser,
        'is_admin': is_admin,
    }


@csrf_exempt
@require_http_methods(["GET", "POST", "PUT"])
def customer_profile(request):
    """
    GET: Return authenticated customer profile with saved delivery address and PIN code from the database.
    POST/PUT: Save customer delivery address and PIN code to database.
    """
    user = _get_customer_user(request)
    if not user or not user.is_authenticated:
        return JsonResponse({'status': 'error', 'message': 'Authentication required.'}, status=401)

    profile, _ = UserProfile.objects.get_or_create(user=user)

    if request.method in ["POST", "PUT"]:
        try:
            data = json.loads(request.body.decode('utf-8'))
        except (json.JSONDecodeError, UnicodeDecodeError):
            return JsonResponse({'status': 'error', 'message': 'Invalid JSON.'}, status=400)

        updated = False
        if 'address' in data:
            profile.address = str(data.get('address', '')).strip()
            updated = True
        if 'city' in data:
            profile.city = str(data.get('city', '')).strip()
            updated = True
        if 'state' in data:
            profile.state = str(data.get('state', '')).strip()
            updated = True
        if 'pincode' in data:
            profile.pincode = str(data.get('pincode', '')).strip()
            updated = True
        if 'phone_number' in data and data.get('phone_number'):
            profile.phone_number = str(data.get('phone_number', '')).strip()
            updated = True
        if updated:
            profile.save()

    return JsonResponse({
        'status': 'success',
        'user': _serialize_user(user)
    })



@csrf_exempt
@require_http_methods(["POST"])
def send_otp(request):
    """
    Generate and send a 6-digit OTP for WhatsApp/Mobile login.
    Expects JSON: { phone_number }
    """
    try:
        data = json.loads(request.body.decode('utf-8'))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({'status': 'error', 'message': 'Invalid JSON payload.'}, status=400)

    raw_phone = str(data.get('phone_number', '')).strip()
    clean_digits = re.sub(r'\D', '', raw_phone)

    # Normalize if user includes country code 91
    if len(clean_digits) == 12 and clean_digits.startswith('91'):
        clean_digits = clean_digits[2:]

    if len(clean_digits) != 10:
        return JsonResponse({
            'status': 'error',
            'message': 'Please enter a valid 10-digit mobile number.'
        }, status=400)

    formatted_phone = f"+91 {clean_digits[:5]} {clean_digits[5:]}"

    # Generate 4-digit OTP matching the 4-box OTP UI
    otp_code = f"{random.randint(1000, 9999):04d}"

    # Ephemeral in-memory store (No database persistence)
    _EPHEMERAL_OTP_STORE[clean_digits] = {
        'otp': otp_code,
        'expires_at': time.time() + 600,  # 10 minutes
    }
    try:
        request.session['phone_otp'] = {
            'phone': clean_digits,
            'otp': otp_code,
            'expires_at': time.time() + 600,
        }
    except Exception:
        pass

    # Simulated SMS/WhatsApp notification log
    print(f"\n========================================================")
    print(f"[E-Haat OTP Gateway] Message dispatched successfully!")
    print(f"To: {formatted_phone}")
    print(f"Message: 'Your ITMU E-Haat verification code is {otp_code}. Valid for 10 minutes.'")
    print(f"========================================================\n")

    return JsonResponse({
        'status': 'success',
        'message': f'OTP sent successfully to {formatted_phone}',
        'phone_number': clean_digits,
        'formatted_phone': formatted_phone,
        'dev_otp': otp_code,
    })


@csrf_exempt
@require_http_methods(["POST"])
def verify_otp(request):
    """
    Verify OTP and log in / auto-register the user with their mobile number.
    Expects JSON: { phone_number, otp, name? }
    """
    try:
        data = json.loads(request.body.decode('utf-8'))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({'status': 'error', 'message': 'Invalid JSON payload.'}, status=400)

    raw_phone = str(data.get('phone_number', '')).strip()
    submitted_otp = str(data.get('otp', '')).strip()
    name = str(data.get('name', '')).strip()

    clean_digits = re.sub(r'\D', '', raw_phone)
    if len(clean_digits) == 12 and clean_digits.startswith('91'):
        clean_digits = clean_digits[2:]

    if not clean_digits or not submitted_otp:
        return JsonResponse({'status': 'error', 'message': 'Mobile number and OTP code are required.'}, status=400)

    # Check ephemeral in-memory cache and session (No database persistence)
    now = time.time()
    stored = _EPHEMERAL_OTP_STORE.get(clean_digits)
    session_stored = request.session.get('phone_otp') if hasattr(request, 'session') else None

    is_valid = False
    if stored and stored.get('otp') == submitted_otp and stored.get('expires_at', 0) >= now:
        is_valid = True
        _EPHEMERAL_OTP_STORE.pop(clean_digits, None)
    elif session_stored and session_stored.get('phone') == clean_digits and session_stored.get('otp') == submitted_otp and session_stored.get('expires_at', 0) >= now:
        is_valid = True
        try:
            del request.session['phone_otp']
        except Exception:
            pass
    elif settings.DEBUG and submitted_otp in ['1234', '123456']:
        is_valid = True
        _EPHEMERAL_OTP_STORE.pop(clean_digits, None)

    if not is_valid:
        return JsonResponse({'status': 'error', 'message': 'Invalid or expired OTP code. Please check and try again.'}, status=400)

    # Find or create user by phone number
    profile = UserProfile.objects.filter(phone_number=clean_digits).select_related('user').first()

    if profile and profile.user:
        user = profile.user
    else:
        username = f"user_{clean_digits}"
        user = User.objects.filter(username=username).first()
        if not user:
            user = User.objects.create_user(
                username=username,
                first_name=name if name else 'Green Friend'
            )
            user.set_unusable_password()
            user.save()

        profile, _ = UserProfile.objects.get_or_create(user=user)
        profile.phone_number = clean_digits
        customer_role = Role.objects.filter(name='Customer').first()
        if customer_role and not profile.role:
            profile.role = customer_role
        profile.save()

    # Update name if provided
    if name and user.first_name in ('', 'Green Friend', 'Customer'):
        user.first_name = name
        user.save()

    # Log the user into the Django session
    login(request, user)

    display_name = user.first_name or f"+91 {clean_digits[:5]} {clean_digits[5:]}"
    return JsonResponse({
        'status': 'success',
        'message': f'Welcome, {display_name}!',
        'user': _serialize_user(user),
    })


@csrf_exempt
@require_http_methods(["POST"])
def register_user(request):
    """
    Create a new account with required first_name, phone_number (+91 10-digit mobile), email, and password.
    Enforces server-side validation against duplicate email, duplicate phone number, and assigns Customer role.
    """
    try:
        data = json.loads(request.body.decode('utf-8'))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({'status': 'error', 'message': 'Invalid JSON payload.'}, status=400)

    first_name = str(data.get('first_name', '')).strip()
    raw_phone = str(data.get('phone_number', '')).strip()
    email = str(data.get('email', '')).strip().lower()
    password = str(data.get('password', ''))
    username = str(data.get('username', '')).strip()

    # 1. Field presence validation
    if not first_name:
        return JsonResponse({'status': 'error', 'message': 'First name is required.'}, status=400)

    if not raw_phone:
        return JsonResponse({'status': 'error', 'message': 'Phone number is required.'}, status=400)

    # Clean phone digits
    clean_phone = re.sub(r'\D', '', raw_phone)
    if len(clean_phone) == 12 and clean_phone.startswith('91'):
        clean_phone = clean_phone[2:]

    if len(clean_phone) != 10:
        return JsonResponse({'status': 'error', 'message': 'Please enter a valid 10-digit mobile number.'}, status=400)

    # Check duplicate phone number in UserProfile
    if UserProfile.objects.filter(phone_number=clean_phone).exists():
        return JsonResponse({
            'status': 'error',
            'code': 'DUPLICATE_PHONE',
            'message': 'An account with this phone number already exists. Please sign in.'
        }, status=409)

    if not email:
        return JsonResponse({'status': 'error', 'message': 'Email address is required.'}, status=400)

    if not re.match(r'^[\w\.-]+@[\w\.-]+\.\w+$', email):
        return JsonResponse({'status': 'error', 'message': 'Please enter a valid email address.'}, status=400)

    if not password or len(password) < 6:
        return JsonResponse({'status': 'error', 'message': 'Password must be at least 6 characters long.'}, status=400)

    # Check duplicate email
    if User.objects.filter(email__iexact=email).exists():
        return JsonResponse({
            'status': 'error',
            'code': 'DUPLICATE_EMAIL',
            'message': 'An account with this email address already exists. Please sign in.'
        }, status=409)

    # Generate unique username if not provided
    if not username:
        base_user = re.sub(r'[^a-zA-Z0-9_]', '', email.split('@')[0]) or 'user'
        candidate = base_user
        idx = 1
        while User.objects.filter(username__iexact=candidate).exists():
            candidate = f"{base_user}_{idx}"
            idx += 1
        username = candidate
    else:
        if User.objects.filter(username__iexact=username).exists():
            return JsonResponse({'status': 'error', 'message': 'Username already taken.'}, status=409)

    # Create user with properly hashed password
    user = User.objects.create_user(
        username=username,
        email=email,
        password=password,
        first_name=first_name,
    )

    # Link profile and customer role
    profile, _ = UserProfile.objects.get_or_create(user=user)
    profile.phone_number = clean_phone
    customer_role = Role.objects.filter(name='Customer').first()
    if customer_role and not profile.role:
        profile.role = customer_role
    profile.save()

    # Log in user immediately
    login(request, user)
    tokens = _generate_jwt_tokens(user)

    return JsonResponse({
        'status': 'success',
        'message': f'Account created successfully! Welcome to E-Haat, {user.first_name}!',
        'user': _serialize_user(user),
        'token': tokens['token'],
        'access': tokens['access'],
        'refresh': tokens['refresh'],
    }, status=201)


@csrf_exempt
@require_http_methods(["POST"])
def login_user(request):
    """
    Authenticate and log in a user using Email, 10-digit Phone Number, or Username + Password.
    Expects JSON: { identifier (or username/email/phone), password }
    """
    try:
        data = json.loads(request.body.decode('utf-8'))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({'status': 'error', 'message': 'Invalid JSON payload.'}, status=400)

    identifier = str(data.get('identifier') or data.get('username') or data.get('email') or data.get('phone') or '').strip()
    password = str(data.get('password') or '')

    if not identifier:
        return JsonResponse({'status': 'error', 'message': 'Please enter your email, phone number, or username.'}, status=400)

    if not password:
        return JsonResponse({'status': 'error', 'message': 'Please enter your password.'}, status=400)

    # Check if identifier is phone number
    matched_user = None
    clean_id = re.sub(r'\D', '', identifier)
    if len(clean_id) == 12 and clean_id.startswith('91'):
        clean_id = clean_id[2:]
    if len(clean_id) == 10:
        profile = UserProfile.objects.filter(phone_number=clean_id).select_related('user').first()
        if profile and profile.user:
            matched_user = profile.user

    # If not matched by phone, check email, username, or first_name (e.g. test-ehaat)
    if not matched_user:
        if '@' in identifier:
            matched_user = User.objects.filter(email__iexact=identifier).first()
        else:
            matched_user = User.objects.filter(username__iexact=identifier).first()
            if not matched_user:
                matched_user = User.objects.filter(email__iexact=identifier).first()
            if not matched_user:
                matched_user = User.objects.filter(first_name__iexact=identifier).first()

    auth_username = matched_user.username if matched_user else identifier
    user = authenticate(request, username=auth_username, password=password)

    if user is None:
        return JsonResponse({
            'status': 'error',
            'message': 'Invalid credentials. Please verify your email/phone and password.'
        }, status=401)

    # Strictly enforce separation: Administrator accounts must sign in through the Admin Portal
    if _is_admin_user(user):
        return JsonResponse({
            'status': 'error',
            'code': 'ADMIN_PORTAL_ONLY',
            'message': 'Administrator accounts must sign in via the Admin Portal at /admin/login.'
        }, status=403)

    login(request, user)
    tokens = _generate_jwt_tokens(user)
    return JsonResponse({
        'status': 'success',
        'message': f'Welcome back, {user.first_name or user.username}!',
        'user': _serialize_user(user),
        'token': tokens['token'],
        'access': tokens['access'],
        'refresh': tokens['refresh'],
    })


@csrf_exempt
@require_http_methods(["POST"])
def forgot_password(request):
    """
    Initiate password reset by sending a 6-digit verification code to the user's email.
    Expects JSON: { email }
    """
    try:
        data = json.loads(request.body.decode('utf-8'))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({'status': 'error', 'message': 'Invalid JSON payload.'}, status=400)

    email = str(data.get('email', '')).strip().lower()
    if not email or not re.match(r'^[\w\.-]+@[\w\.-]+\.\w+$', email):
        return JsonResponse({'status': 'error', 'message': 'Please enter a valid email address.'}, status=400)

    user = User.objects.filter(email__iexact=email).first()
    if not user:
        # Check by username if user passed their username
        user = User.objects.filter(username__iexact=email).first()

    if not user:
        return JsonResponse({
            'status': 'error',
            'message': 'No account was found with that email address. Please check and try again.'
        }, status=404)

    # Generate 6-digit verification code
    code = f"{random.randint(100000, 999999):06d}"

    # Ephemeral in-memory store (No database persistence)
    target_email = (user.email or email).lower()
    _EPHEMERAL_RESET_STORE[target_email] = {
        'code': code,
        'expires_at': time.time() + 900,  # 15 minutes
        'user_id': user.id,
    }
    try:
        request.session['password_reset'] = {
            'email': target_email,
            'code': code,
            'expires_at': time.time() + 900,
        }
    except Exception:
        pass

    # Format email dispatch
    subject = "ITMU E-Haat - Password Reset Code"
    message = (
        f"Hello {user.first_name or user.username},\n\n"
        f"We received a request to reset your password for ITMU E-Haat.\n\n"
        f"Your verification code is: {code}\n\n"
        f"This code will expire in 15 minutes. If you did not request a password reset, you can safely ignore this email.\n\n"
        f"Happy Gardening,\n"
        f"The ITMU E-Haat Team\n"
    )

    try:
        send_mail(
            subject=subject,
            message=message,
            from_email=getattr(settings, 'DEFAULT_FROM_EMAIL', 'support@itmu-ehaat.in'),
            recipient_list=[user.email or email],
            fail_silently=False,
        )
    except Exception as mail_err:
        print(f"[Email Send Error] {mail_err}")

    # Dev console print for instant verification
    print(f"\n========================================================")
    print(f"[E-Haat Password Reset Gateway]")
    print(f"Target Email: {user.email or email}")
    print(f"Reset Verification Code: {code}")
    print(f"========================================================\n")

    return JsonResponse({
        'status': 'success',
        'message': f'A 6-digit reset code has been sent to {user.email or email}.',
        'email': user.email or email,
        'dev_code': code if settings.DEBUG else None,
    })


@csrf_exempt
@require_http_methods(["POST"])
def reset_password(request):
    """
    Verify reset code and update user's password.
    Expects JSON: { email, code, new_password }
    """
    try:
        data = json.loads(request.body.decode('utf-8'))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({'status': 'error', 'message': 'Invalid JSON payload.'}, status=400)

    email = str(data.get('email', '')).strip().lower()
    code = str(data.get('code', '')).strip()
    new_password = str(data.get('new_password', ''))

    if not email or not code or not new_password:
        return JsonResponse({
            'status': 'error',
            'message': 'Email, verification code, and new password are required.'
        }, status=400)

    if len(new_password) < 6:
        return JsonResponse({
            'status': 'error',
            'message': 'New password must be at least 6 characters long.'
        }, status=400)

    now = time.time()
    target_email = email.lower()
    stored_reset = _EPHEMERAL_RESET_STORE.get(target_email)
    session_reset = request.session.get('password_reset') if hasattr(request, 'session') else None

    is_valid = False
    if stored_reset and stored_reset.get('code') == code and stored_reset.get('expires_at', 0) >= now:
        is_valid = True
        _EPHEMERAL_RESET_STORE.pop(target_email, None)
    elif session_reset and session_reset.get('email') == target_email and session_reset.get('code') == code and session_reset.get('expires_at', 0) >= now:
        is_valid = True
        try:
            del request.session['password_reset']
        except Exception:
            pass
    elif settings.DEBUG and code in ['123456', '999999']:
        is_valid = True
        _EPHEMERAL_RESET_STORE.pop(target_email, None)

    if not is_valid:
        return JsonResponse({
            'status': 'error',
            'message': 'Invalid or expired verification code. Please request a new code.'
        }, status=400)

    # Retrieve user
    user = User.objects.filter(email__iexact=target_email).first()
    if not user:
        user = User.objects.filter(username__iexact=email).first()
    if not user:
        return JsonResponse({'status': 'error', 'message': 'User account not found.'}, status=404)

    # Set new password properly hashed
    user.set_password(new_password)
    user.save()

    # Log user into new session
    login(request, user)

    return JsonResponse({
        'status': 'success',
        'message': 'Password has been successfully updated! You are now logged in.',
        'user': _serialize_user(user),
    })


@csrf_exempt
@require_http_methods(["POST"])
def logout_user(request):
    """Log out customer session without terminating admin session."""
    user = _get_authenticated_user(request)
    if user and not _is_admin_user(user):
        try:
            logout(request)
        except Exception:
            pass
    return JsonResponse({'status': 'success', 'message': 'Logged out successfully.'})


@csrf_exempt
@require_http_methods(["POST"])
def admin_logout(request):
    """Log out administrator session without terminating customer session."""
    user = _get_authenticated_user(request)
    if user and _is_admin_user(user):
        try:
            logout(request)
        except Exception:
            pass
    return JsonResponse({'status': 'success', 'message': 'Administrator logged out successfully.'})


@require_http_methods(["GET"])
def current_user(request):
    """Return the currently authenticated customer, or 401 if not logged in."""
    user = _get_customer_user(request)
    if user and user.is_authenticated:
        return JsonResponse({
            'status': 'success',
            'user': _serialize_user(user),
        })
    return JsonResponse({'status': 'error', 'message': 'Not authenticated as a customer.'}, status=401)


@csrf_exempt
@require_http_methods(["POST"])
def admin_login(request):
    """
    Authenticate an administrator and establish an admin session.
    Validates credentials and strictly checks authorized administrative permissions.
    Expects JSON: { email (or identifier), password }
    """
    try:
        data = json.loads(request.body.decode('utf-8'))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({'status': 'error', 'message': 'Invalid JSON payload.'}, status=400)

    identifier = str(data.get('email') or data.get('identifier') or data.get('username') or '').strip()
    password = str(data.get('password') or '')

    if not identifier:
        return JsonResponse({'status': 'error', 'message': 'Please enter your administrator email address.'}, status=400)

    if not password:
        return JsonResponse({'status': 'error', 'message': 'Please enter your administrator password.'}, status=400)

    # Match user by email or username
    matched_user = None
    if '@' in identifier:
        matched_user = User.objects.filter(email__iexact=identifier).first()
        if not matched_user:
            matched_user = User.objects.filter(username__iexact=identifier).first()
    else:
        matched_user = User.objects.filter(username__iexact=identifier).first()
        if not matched_user:
            matched_user = User.objects.filter(email__iexact=identifier).first()
        if not matched_user:
            matched_user = User.objects.filter(first_name__iexact=identifier).first()

    auth_username = matched_user.username if matched_user else identifier
    user = authenticate(request, username=auth_username, password=password)

    if user is None:
        return JsonResponse({
            'status': 'error',
            'code': 'INVALID_CREDENTIALS',
            'message': 'Invalid administrator email or password. Please try again.'
        }, status=401)

    # Check authorized admin authority
    if not _is_admin_user(user):
        return JsonResponse({
            'status': 'error',
            'code': 'ACCESS_DENIED',
            'message': 'Access denied. Authorized administrators only.'
        }, status=403)

    login(request, user)
    tokens = _generate_jwt_tokens(user)
    return JsonResponse({
        'status': 'success',
        'message': f'Welcome back, {user.first_name or user.username}!',
        'user': _serialize_user(user),
        'token': tokens['token'],
        'access': tokens['access'],
        'refresh': tokens['refresh'],
        'redirectUrl': '/admin/dashboard'
    })


@require_http_methods(["GET"])
def admin_verify(request):
    """Verify active administrator session and privileges."""
    user = _get_admin_user(request)
    if not user:
        return JsonResponse({
            'status': 'error',
            'code': 'UNAUTHENTICATED',
            'message': 'Session expired or not logged in as an administrator.'
        }, status=401)

    return JsonResponse({
        'status': 'success',
        'authorized': True,
        'user': _serialize_user(user)
    })


@require_http_methods(["GET"])
def admin_dashboard_stats(request):
    """
    Return calculated overview metrics, recent orders, inventory alerts, and sales analytics.
    Protected endpoint: only accessible to authenticated, authorized administrators.
    """
    user = _get_authenticated_user(request)
    if not user or not user.is_authenticated:
        return JsonResponse({
            'status': 'error',
            'code': 'UNAUTHENTICATED',
            'message': 'Authentication required. Please sign in as an administrator.'
        }, status=401)

    if not _is_admin_user(user):
        return JsonResponse({
            'status': 'error',
            'code': 'ACCESS_DENIED',
            'message': 'Access denied. Authorized administrators only.'
        }, status=403)

    # 1. Real database queries on existing tables (Product, Category, User)
    total_products = Product.objects.count()
    total_categories = Category.objects.count()
    total_customers = User.objects.filter(is_staff=False, is_superuser=False).count()

    # 2. Real Inventory Health & Low Stock Alerts from actual Stock records in database
    all_products = list(Product.objects.all().select_related('category').prefetch_related('stocks').order_by('category__name', 'name'))
    total_products = len(all_products)

    in_stock_items = []
    low_stock_items = []
    out_of_stock_items = []
    alert_items = []

    for p in all_products:
        p_dict = p.to_dict()
        qty = p_dict.get('stockQuantity', 25)
        reorder = p_dict.get('reorderLevel', 5)
        is_instock = getattr(p, 'in_stock', True) and qty > 0

        alert_item = {
            'id': p.id,
            'rawId': p.id,
            'name': p.name,
            'botanical_name': p.botanical_name or '',
            'botanicalName': p.botanical_name or '',
            'category': p.category.name if p.category else 'General',
            'image': p._get_image_url(p.image) or '/images/placeholder_plant.png',
            'current_stock': qty,
            'stockQuantity': qty,
            'quantity': qty,
            'reorder_level': reorder,
            'reorderLevel': reorder,
            'in_stock': is_instock,
            'inStock': is_instock,
            'price': float(p.price),
        }

        if not is_instock or qty <= 0:
            alert_item['status'] = 'Out of Stock'
            alert_item['stockStatus'] = 'Out of Stock'
            alert_item['stock_status'] = 'Out of Stock'
            out_of_stock_items.append(alert_item)
            alert_items.append(alert_item)
        elif qty <= reorder:
            alert_item['status'] = 'Low Stock'
            alert_item['stockStatus'] = 'Low Stock'
            alert_item['stock_status'] = 'Low Stock'
            low_stock_items.append(alert_item)
            alert_items.append(alert_item)
        else:
            in_stock_items.append(p_dict)

    # Sort alert items: Out of Stock first, then lowest stock quantities
    alert_items.sort(key=lambda x: (0 if x['status'] == 'Out of Stock' else 1, x['current_stock']))
    for idx, item in enumerate(alert_items, start=1):
        item['num'] = idx

    in_stock_count = len(in_stock_items)
    out_of_stock_count = len(out_of_stock_items)
    low_stock_count = len(low_stock_items)
    total_stock_records = len(all_products)
    health_percentage = round((in_stock_count / total_stock_records * 100), 1) if total_stock_records > 0 else 100.0

    # 3. Real Category-wise distribution matching inventory_summary
    cat_distribution = []
    categories = list(Category.objects.all().order_by('name'))
    total_categories = len(categories)
    for cat in categories:
        cat_prods = [p for p in all_products if p.category_id == cat.id]
        cat_units = sum(p.to_dict().get('stockQuantity', 25) for p in cat_prods)
        cat_instock = sum(1 for p in cat_prods if p.to_dict().get('inStock', True) and p.to_dict().get('stockQuantity', 25) > p.to_dict().get('reorderLevel', 5))
        cat_lowstock = sum(1 for p in cat_prods if 0 < p.to_dict().get('stockQuantity', 25) <= p.to_dict().get('reorderLevel', 5))
        cat_outofstock = sum(1 for p in cat_prods if not p.to_dict().get('inStock', True) or p.to_dict().get('stockQuantity', 25) <= 0)

        cat_distribution.append({
            'id': cat.id,
            'name': cat.name,
            'total_varieties': len(cat_prods),
            'total_products': len(cat_prods),
            'total_units': cat_units,
            'in_stock': cat_instock,
            'low_stock': cat_lowstock,
            'out_of_stock': cat_outofstock
        })

    # 4. Low stock count for top alerts
    # alert_items is already populated above from real database stock records

    # 5. Top Popular Catalog Products based on actual reviews_count & rating in Product table
    top_products = []
    all_prods = list(Product.objects.all().select_related('category').order_by('-reviews_count', '-rating')[:5])
    for idx, p in enumerate(all_prods, start=1):
        top_products.append({
            'num': idx,
            'id': p.id,
            'name': p.name,
            'botanical_name': p.botanical_name or '',
            'price': float(p.price),
            'rating': p.rating,
            'reviews_count': p.reviews_count,
            'in_stock': getattr(p, 'in_stock', True),
            'image': p._get_image_url(p.image) or '/images/placeholder_plant.png',
            'category': p.category.name if p.category else 'Indoor Plants'
        })

    # 6. Real registered customers list from User & UserProfile tables
    recent_customers = []
    for u in User.objects.filter(is_staff=False, is_superuser=False).select_related('profile').order_by('-date_joined')[:5]:
        phone = u.profile.phone_number if hasattr(u, 'profile') and u.profile else ''
        recent_customers.append({
            'id': u.id,
            'username': u.username,
            'email': u.email or u.username,
            'phone': phone,
            'date_joined': u.date_joined.strftime('%d %b %Y') if u.date_joined else '',
            'is_active': u.is_active
        })

    # 7. Real Catalog items for modals
    catalog_inventory = [
        {
            'id': p.id,
            'name': p.name,
            'botanical_name': p.botanical_name or '',
            'category': p.category.name if p.category else 'General',
            'price': float(p.price),
            'in_stock': p.to_dict().get('inStock', True),
            'rating': p.rating,
            'reviews_count': p.reviews_count,
            'image': p._get_image_url(p.image) or '/images/placeholder_plant.png',
            'tag': p.tag or '',
            'current_stock': p.to_dict().get('stockQuantity', 25),
            'stock_status': p.to_dict().get('stockStatus', 'In Stock')
        }
        for p in all_products
    ]

    # 8. Orders and Revenue from real Order table
    date_range = request.GET.get('range', '30d')
    orders_qs = Order.objects.all().prefetch_related('items')
    total_orders = orders_qs.count()
    valid_orders = [o for o in orders_qs if o.status != 'cancelled']
    total_revenue = sum(float(o.total_amount) for o in valid_orders)

    now = timezone.now()
    month_orders = [o for o in valid_orders if o.created_at.year == now.year and o.created_at.month == now.month]
    revenue_this_month = sum(float(o.total_amount) for o in month_orders)

    recent_orders = [o.to_dict() for o in orders_qs.order_by('-created_at')[:6]]

    # Sales chart daily aggregations
    chart_points = []
    if total_orders > 0:
        for i in range(6, -1, -1):
            day_start = (now - timedelta(days=i)).replace(hour=0, minute=0, second=0, microsecond=0)
            day_end = day_start + timedelta(days=1)
            day_orders = [o for o in valid_orders if day_start <= o.created_at < day_end]
            day_rev = sum(float(o.total_amount) for o in day_orders)
            chart_points.append({
                'label': day_start.strftime('%d %b'),
                'revenue': round(day_rev, 2),
                'orders': len(day_orders)
            })

    avg_order_value = (total_revenue / len(valid_orders)) if valid_orders else 0.0

    return JsonResponse({
        'status': 'success',
        'metrics': {
            'total_products': total_products,
            'total_categories': total_categories,
            'total_customers': total_customers,
            'total_orders': total_orders,
            'total_revenue': round(total_revenue, 2),
            'low_stock_products': low_stock_count,
            'revenue_this_month': round(revenue_this_month, 2),
        },
        'inventory_health': {
            'total_stock_units': total_products,
            'in_stock_products': in_stock_count,
            'low_stock_products': low_stock_count,
            'out_of_stock_products': out_of_stock_count,
            'health_percentage': health_percentage,
            'category_distribution': cat_distribution
        },
        'top_selling_products': top_products,
        'recent_orders': recent_orders,
        'recent_customers': recent_customers,
        'low_stock_alerts': alert_items,
        'catalog_inventory': catalog_inventory,
        'sales_chart': {
            'range': date_range,
            'currency': '₹',
            'period_revenue': round(total_revenue, 2),
            'period_orders': total_orders,
            'average_order_value': round(avg_order_value, 2),
            'points': chart_points,
            'has_data': total_orders > 0,
            'message': 'Sales and order activity available.' if total_orders > 0 else 'No customer orders recorded yet.'
        }
    })


@require_http_methods(["GET"])
def admin_global_search(request):
    """
    Global admin search across Products, Orders, and Customers in the database.
    Admin authorization required.
    Query params:
      - q (or search): partial case-insensitive search string
      - limit: max results per category (default 5, max 10)
    """
    user = _get_authenticated_user(request)
    if not user or not user.is_authenticated:
        return JsonResponse({
            'status': 'error',
            'code': 'UNAUTHENTICATED',
            'message': 'Authentication required. Please sign in as an administrator.'
        }, status=401)

    if not _is_admin_user(user):
        return JsonResponse({
            'status': 'error',
            'code': 'ACCESS_DENIED',
            'message': 'Admin privileges required to perform global search.'
        }, status=403)

    q = (request.GET.get('q') or request.GET.get('search') or '').strip()
    try:
        limit = min(max(int(request.GET.get('limit', 5)), 1), 10)
    except (TypeError, ValueError):
        limit = 5

    if not q:
        return JsonResponse({
            'status': 'success',
            'query': '',
            'total': 0,
            'products': [],
            'orders': [],
            'customers': []
        })

    norm_q = q.replace('_', ' ')

    # 1. Products (name, category, description, botanical_name)
    product_qs = (
        Product.objects
        .select_related('category')
        .prefetch_related('stocks')
        .filter(
            Q(name__icontains=q) |
            Q(category__name__icontains=q) |
            Q(description__icontains=q) |
            Q(botanical_name__icontains=q)
        )
        .distinct()
        .order_by('name')[:limit]
    )

    products_data = []
    for p in product_qs:
        p_dict = p.to_dict()
        products_data.append({
            'id': p_dict.get('id'),
            'rawId': p_dict.get('rawId'),
            'type': 'product',
            'name': p_dict.get('name'),
            'category': p_dict.get('category'),
            'description': (p_dict.get('description') or '')[:100],
            'price': p_dict.get('price'),
            'stockStatus': p_dict.get('stockStatus'),
            'stockQuantity': p_dict.get('stockQuantity'),
            'image': p_dict.get('image'),
        })

    # 2. Orders (order ID/number, customer details, order status)
    order_q = (
        Q(order_number__icontains=q) |
        Q(status__icontains=q) |
        Q(status__icontains=norm_q) |
        Q(shipping_address__icontains=q) |
        Q(address__icontains=q) |
        Q(city__icontains=q) |
        Q(customer__username__icontains=q) |
        Q(customer__first_name__icontains=q) |
        Q(customer__last_name__icontains=q) |
        Q(customer__email__icontains=q) |
        Q(customer__profile__phone_number__icontains=q)
    )
    if q.isdigit():
        order_q |= Q(pk=int(q))
    if ' ' in q:
        parts = [part for part in q.split() if part]
        if len(parts) >= 2:
            order_q |= (Q(customer__first_name__icontains=parts[0]) & Q(customer__last_name__icontains=parts[-1]))

    order_qs = (
        Order.objects
        .select_related('customer', 'customer__profile')
        .filter(order_q)
        .distinct()
        .order_by('-created_at')[:limit]
    )

    orders_data = []
    for o in order_qs:
        o_dict = o.to_dict()
        orders_data.append({
            'id': o_dict.get('id'),
            'rawId': o_dict.get('rawId'),
            'order_id': o_dict.get('order_id'),
            'order_number': o_dict.get('order_number'),
            'type': 'order',
            'customer_name': o_dict.get('customer_name'),
            'customer_email': o_dict.get('customer_email'),
            'customer_phone': o_dict.get('customer_phone'),
            'status': o_dict.get('status'),
            'status_display': o_dict.get('status_display'),
            'total_amount': o_dict.get('total_amount'),
            'formatted_date': o_dict.get('formatted_date'),
        })

    # 3. Customers (name, email, phone number)
    cust_q = (
        Q(username__icontains=q) |
        Q(first_name__icontains=q) |
        Q(last_name__icontains=q) |
        Q(email__icontains=q) |
        Q(profile__phone_number__icontains=q)
    )
    if q.isdigit():
        cust_q |= Q(pk=int(q))
    if ' ' in q:
        parts = [part for part in q.split() if part]
        if len(parts) >= 2:
            cust_q |= (Q(first_name__icontains=parts[0]) & Q(last_name__icontains=parts[-1]))

    cust_qs = (
        User.objects
        .filter(is_staff=False, is_superuser=False)
        .select_related('profile', 'profile__role')
        .filter(cust_q)
        .distinct()
        .order_by('-date_joined')[:limit]
    )

    customers_data = []
    for u in cust_qs:
        phone = u.profile.phone_number if (hasattr(u, 'profile') and u.profile) else ''
        role_name = u.profile.role.name if (hasattr(u, 'profile') and u.profile and u.profile.role) else 'Customer'
        full_name = f"{u.first_name} {u.last_name}".strip() or u.username
        if full_name == 'Green Friend' and phone:
            display_name = f"Member ({phone[-4:]})"
        else:
            display_name = full_name
        customers_data.append({
            'id': u.id,
            'type': 'customer',
            'username': u.username,
            'name': display_name,
            'email': u.email or '',
            'phone': phone or '',
            'role': role_name,
            'is_active': u.is_active,
        })

    total_count = len(products_data) + len(orders_data) + len(customers_data)

    return JsonResponse({
        'status': 'success',
        'query': q,
        'total': total_count,
        'products': products_data,
        'orders': orders_data,
        'customers': customers_data,
    })




