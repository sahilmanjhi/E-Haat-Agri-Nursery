from django.db import models
from django.conf import settings


class Category(models.Model):
    name = models.CharField(max_length=255, unique=True)
    description = models.TextField(blank=True, null=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_categories'
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='updated_categories'
    )
    edited_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='edited_categories'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = models.Manager()

    class Meta:
        verbose_name = 'Category'
        verbose_name_plural = 'Categories'
        ordering = ['name']

    def __str__(self):
        return self.name

    def to_dict(self):
        prod_count = getattr(self, 'products_count_annotated', None)
        if prod_count is None:
            if getattr(self, 'pk', None) is not None:
                products_mgr = getattr(self, 'products', None)
                if products_mgr is not None:
                    try:
                        prod_count = products_mgr.count()
                    except Exception:
                        prod_count = 0
                else:
                    prod_count = 0
            else:
                prod_count = 0
        raw_id = getattr(self, 'id', getattr(self, 'pk', None))
        return {
            'id': self.name,
            'rawId': raw_id,
            'name': self.name,
            'description': self.description or '',
            'productsCount': prod_count
        }


class Product(models.Model):
    name = models.CharField(max_length=255)
    botanical_name = models.CharField(max_length=255, blank=True, null=True)
    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='products'
    )
    tag = models.CharField(max_length=50, blank=True, null=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    original_price = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    discount = models.IntegerField(default=0)
    rating = models.FloatField(default=5.0)
    reviews_count = models.IntegerField(default=0)
    reorder_level = models.IntegerField(default=5)
    light = models.CharField(max_length=100, blank=True, null=True)
    water = models.CharField(max_length=100, blank=True, null=True)
    pet_friendly = models.BooleanField(default=False)
    air_purifying = models.BooleanField(default=False)
    maintenance = models.CharField(max_length=100, blank=True, null=True)
    room = models.CharField(max_length=100, blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    how_to_grow = models.TextField(blank=True, null=True)
    care_tips = models.TextField(blank=True, null=True)
    pot_option_enabled = models.BooleanField(default=False)
    price_without_pot = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    price_with_pot = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    with_pot_price = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    without_pot_price = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    image = models.ImageField(upload_to='products/', blank=True, null=True)
    image_hover = models.ImageField(upload_to='products/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = models.Manager()

    class Meta:
        verbose_name = 'Product'
        verbose_name_plural = 'Products'
        ordering = ['-created_at']

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if self.price_with_pot is not None:
            self.with_pot_price = self.price_with_pot
        elif self.with_pot_price is not None:
            self.price_with_pot = self.with_pot_price

        if self.price_without_pot is not None:
            self.without_pot_price = self.price_without_pot
        elif self.without_pot_price is not None:
            self.price_without_pot = self.without_pot_price

        super().save(*args, **kwargs)

    category_id: int | None

    @property
    def stock(self):
        if getattr(self, 'pk', None) is None:
            return None
        # Check prefetch cache first to eliminate N+1 queries
        if hasattr(self, '_prefetched_objects_cache') and 'stocks' in self._prefetched_objects_cache:
            stocks_list = self._prefetched_objects_cache['stocks']
            return stocks_list[0] if stocks_list else None
        stocks_mgr = getattr(self, 'stocks', None)
        if stocks_mgr is not None:
            try:
                return stocks_mgr.first()
            except Exception:
                return None
        return None

    @property
    def stock_quantity(self):
        stk = self.stock
        return getattr(stk, 'quantity', 25) if stk is not None else 25

    @property
    def in_stock(self):
        stk = self.stock
        return (getattr(stk, 'quantity', 0) > 0) if stk is not None else True

    def _get_image_url(self, field):
        """Return a proper URL for an ImageField value."""
        if not field:
            return ''
        name = getattr(field, 'name', None) or str(field)
        if not name:
            return ''
        if name.startswith('http') or name.startswith('/'):
            return name
        return f'/media/{name}'

    def to_dict(self):
        cat = getattr(self, 'category', None)
        cat_name = getattr(cat, 'name', 'Indoor Plants') if cat is not None else 'Indoor Plants'
        prod_id = getattr(self, 'id', getattr(self, 'pk', 1))
        price_val = float(str(self.price))
        orig_price_val = float(str(self.original_price)) if self.original_price else price_val

        created_at_dt = getattr(self, 'created_at', None)
        created_at_str = created_at_dt.strftime('%Y-%m-%d') if hasattr(created_at_dt, 'strftime') else None

        stk = self.stock
        stk_qty = getattr(stk, 'quantity', 25) if stk is not None else 25
        stk_reorder = getattr(stk, 'reorder_level', None) if stk is not None else None
        eff_reorder = stk_reorder if stk_reorder is not None else getattr(self, 'reorder_level', 5)
        in_stock_val = stk_qty > 0 if stk is not None else True
        if not in_stock_val or stk_qty <= 0:
            stock_status_str = 'Out of Stock'
        elif stk_qty <= eff_reorder:
            stock_status_str = 'Low Stock'
        else:
            stock_status_str = 'In Stock'

        with_pot_val = float(str(self.price_with_pot or self.with_pot_price)) if (self.price_with_pot is not None or self.with_pot_price is not None) else price_val
        without_pot_val = float(str(self.price_without_pot or self.without_pot_price)) if (self.price_without_pot is not None or self.without_pot_price is not None) else None

        if self.pot_option_enabled and with_pot_val is not None and without_pot_val is not None:
            pot_options = [
                {
                    'id': 'with_pot',
                    'name': 'With Pot',
                    'type': 'with_pot',
                    'price': with_pot_val,
                    'extraPrice': 0,
                    'description': 'Live healthy plant in planter pot'
                },
                {
                    'id': 'without_pot',
                    'name': 'Without Pot',
                    'type': 'without_pot',
                    'price': without_pot_val,
                    'extraPrice': round(without_pot_val - with_pot_val, 2),
                    'description': 'Live healthy plant in eco grow bag'
                }
            ]
            display_price = with_pot_val
        else:
            pot_options = []
            display_price = price_val

        how_to_grow_val = self.how_to_grow or (
            f"1. Placement: Position your {self.name} in a spot with {self.light or 'bright, indirect sunlight'}.\n"
            f"2. Potting Soil: Use well-draining, aerated botanical potting mix enriched with organic compost.\n"
            f"3. Initial Watering: {self.water or 'Water thoroughly when the top 1-2 inches of soil feel dry'}. Ensure the drainage hole is free of blockage.\n"
            "4. Acclimatization: Keep in gentle partial shade for 3 to 5 days after delivery before repotting."
        )

        care_tips_val = self.care_tips or (
            f"• Sunlight Routine: {self.light or 'Bright indirect light'}; protect foliage from scorching direct afternoon heat.\n"
            f"• Watering Frequency: {self.water or 'Water once weekly'}; avoid stagnant standing water in the saucer.\n"
            "• Leaf Care: Gently wipe leaves with a soft damp cloth every month to remove dust and boost photosynthesis.\n"
            "• Feeding Schedule: Feed with organic seaweed or vermicompost once every 4 weeks during active growth seasons."
        )

        return {
            'id': str(prod_id),
            'rawId': prod_id,
            'name': self.name,
            'botanicalName': self.botanical_name or '',
            'category': cat_name,
            'categoryId': getattr(self, 'category_id', None),
            'tag': self.tag or '',
            'price': display_price,
            'potOptionEnabled': self.pot_option_enabled,
            'pot_option_enabled': self.pot_option_enabled,
            'priceWithPot': with_pot_val,
            'price_with_pot': with_pot_val,
            'withPotPrice': with_pot_val,
            'priceWithoutPot': without_pot_val,
            'price_without_pot': without_pot_val,
            'withoutPotPrice': without_pot_val,
            'originalPrice': orig_price_val,
            'discount': self.discount,
            'createdAt': created_at_str,
            'rating': self.rating,
            'reviewsCount': self.reviews_count,
            'inStock': in_stock_val,
            'stockQuantity': stk_qty,
            'reorderLevel': eff_reorder,
            'stockStatus': stock_status_str,
            'light': self.light or 'Bright Indirect Sunlight',
            'water': self.water or 'Once a week',
            'petFriendly': self.pet_friendly,
            'airPurifying': self.air_purifying,
            'maintenance': self.maintenance or 'Easy / Low Maintenance',
            'room': self.room or 'Living Room',
            'description': self.description or '',
            'howToGrow': how_to_grow_val,
            'careTips': care_tips_val,
            'image': self._get_image_url(self.image) or '/images/placeholder_plant.png',
            'imageHover': self._get_image_url(self.image_hover) or self._get_image_url(self.image) or '/images/placeholder_plant.png',
            'gallery': [
                self._get_image_url(self.image) or '/images/placeholder_plant.png',
                self._get_image_url(self.image_hover) or self._get_image_url(self.image) or '/images/placeholder_plant.png'
            ],
            'potOptions': pot_options,
            'sizeOptions': ['Small (6")', 'Medium (8")', 'Large (10")'],
            'careSpecs': {
                'sunlight': 'Thrives in indirect sunlight. Can handle dark corners as well as bright spots.',
                'watering': 'Water only when top soil is dry. Overwatering is harmful.',
                'humidity': 'Tolerates normal room humidity.',
                'fertilizer': 'Feed with organic liquid fertilizer once a month.'
            }
        }



class Stock(models.Model):

    id = models.BigAutoField(primary_key=True)
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='stocks',
        db_column='product_id'
    )
    quantity = models.IntegerField(default=0)
    reserved_quantity = models.IntegerField(default=0)
    reorder_level = models.IntegerField(default=5)
    updated_at = models.DateTimeField(auto_now=True)

    objects = models.Manager()

    class Meta:
        verbose_name = 'Stock'
        verbose_name_plural = 'Stocks'
        ordering = ['-updated_at']

    def __str__(self):
        prod = getattr(self, 'product', None)
        prod_name = prod.name if prod else f"Product #{getattr(self, 'product_id', 'Unknown')}"
        qty = getattr(self, 'quantity', 0)
        reserved = getattr(self, 'reserved_quantity', 0)
        return f"Stock for {prod_name}: {qty} units (Reserved: {reserved})"

    @property
    def available_quantity(self):
        qty = int(getattr(self, 'quantity', 0) or 0)
        reserved = int(getattr(self, 'reserved_quantity', 0) or 0)
        return max(0, qty - reserved)

    @property
    def is_low_stock(self):
        qty = int(getattr(self, 'quantity', 0) or 0)
        reorder = int(getattr(self, 'reorder_level', 5) or 5)
        return qty <= reorder

    @property
    def is_out_of_stock(self):
        qty = int(getattr(self, 'quantity', 0) or 0)
        return qty <= 0

    def _get_image_url(self, field):
        """Return a proper URL for an ImageField value."""
        if not field:
            return ''
        name = getattr(field, 'name', None) or str(field)
        if not name:
            return ''
        if name.startswith('http') or name.startswith('/'):
            return name
        return f'/media/{name}'

    def to_dict(self):
        stock_pk = getattr(self, 'id', getattr(self, 'pk', None))
        prod_id = getattr(self, 'product_id', None)
        updated_at_dt = getattr(self, 'updated_at', None)
        updated_at_str = updated_at_dt.isoformat() if hasattr(updated_at_dt, 'isoformat') else (str(updated_at_dt) if updated_at_dt else None)
        qty = int(getattr(self, 'quantity', 0) or 0)
        reserved = int(getattr(self, 'reserved_quantity', 0) or 0)
        reorder = int(getattr(self, 'reorder_level', 5) or 5)
        avail = int(getattr(self, 'available_quantity', max(0, qty - reserved)) or 0)

        return {
            'id': stock_pk,
            'product_id': prod_id,
            'productId': prod_id,
            'quantity': qty,
            'reserved_quantity': reserved,
            'reservedQuantity': reserved,
            'reorder_level': reorder,
            'reorderLevel': reorder,
            'available_quantity': avail,
            'availableQuantity': avail,
            'is_low_stock': self.is_low_stock,
            'is_out_of_stock': self.is_out_of_stock,
            'updated_at': updated_at_str,
            'updatedAt': updated_at_str,
        }


class Role(models.Model):
    name = models.CharField(max_length=50, unique=True)
    description = models.TextField(blank=True, null=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_roles'
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='updated_roles'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = models.Manager()

    class Meta:
        verbose_name = 'Role'
        verbose_name_plural = 'Roles'
        ordering = ['name']

    def __str__(self):
        return self.name


class UserProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='profile'
    )
    role = models.ForeignKey(
        Role,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='user_profiles'
    )
    phone_number = models.CharField(max_length=20, blank=True, null=True, db_index=True)
    address = models.TextField(blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    state = models.CharField(max_length=100, blank=True, null=True)
    pincode = models.CharField(max_length=20, blank=True, null=True)

    objects = models.Manager()

    class Meta:
        verbose_name = 'User Profile'
        verbose_name_plural = 'User Profiles'

    def __str__(self):
        role_obj = getattr(self, 'role', None)
        role_name = getattr(role_obj, 'name', 'No Role') if role_obj else 'No Role'
        phone_val = getattr(self, 'phone_number', '') or ''
        phone = f" - {phone_val}" if phone_val else ""
        user_val = getattr(self, 'user', 'Unknown')
        return f"{user_val} ({role_name}){phone}"

class Order(models.Model):
    customer_id: int | None

    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Confirmed', 'Confirmed'),
        ('Processing', 'Processing'),
        ('Shipped', 'Shipped'),
        ('Dispatched', 'Dispatched'),
        ('Out for Delivery', 'Out for Delivery'),
        ('Delivered', 'Delivered'),
        ('Cancelled', 'Cancelled'),
    ]

    id = models.BigAutoField(primary_key=True)
    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name='orders',
        db_column='customer_id'
    )
    order_number = models.CharField(max_length=64, unique=True, db_index=True)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='Pending')
    shipping_address = models.TextField(blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    state = models.CharField(max_length=100, blank=True, null=True)
    pincode = models.CharField(max_length=20, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    objects = models.Manager()

    class Meta:
        verbose_name = 'Order'
        verbose_name_plural = 'Orders'
        ordering = ['-created_at']

    def __str__(self):
        cust_id = getattr(self, 'customer_id', None)
        cust_name = self.customer.username if self.customer else (f"Customer #{cust_id}" if cust_id else "Guest Customer")
        return f"{self.order_number} - {cust_name} (₹{self.total_amount})"

    @property
    def order_id(self):
        return self.order_number

    @order_id.setter
    def order_id(self, val):
        self.order_number = val

    @property
    def user(self):
        return self.customer

    @user.setter
    def user(self, val):
        self.customer = val

    @property
    def delivery_address(self):
        return self.shipping_address

    @delivery_address.setter
    def delivery_address(self, val):
        self.shipping_address = val

    def to_dict(self):
        item_list = []
        if getattr(self, 'pk', None) is not None:
            items_mgr = getattr(self, 'items', None)
            if items_mgr is not None:
                try:
                    item_list = [item.to_dict() for item in items_mgr.all()]
                except Exception:
                    item_list = []
        created_at_dt = getattr(self, 'created_at', None)
        if hasattr(created_at_dt, 'strftime'):
            from django.utils import timezone
            try:
                local_dt = timezone.localtime(created_at_dt)
            except Exception:
                local_dt = created_at_dt
            formatted_dt = local_dt.strftime('%d %b %Y, %I:%M %p')
            created_at_iso = local_dt.strftime('%Y-%m-%d %H:%M:%S')
        else:
            formatted_dt = str(created_at_dt or '')
            created_at_iso = str(created_at_dt or '')

        status_val = str(getattr(self, 'status', 'Pending') or 'Pending')
        stat_lower = status_val.lower().replace(' ', '_')
        stat_display = self.get_status_display() if hasattr(self, 'get_status_display') else status_val
        order_pk = getattr(self, 'id', getattr(self, 'pk', None))
        total_amount_val = float(str(getattr(self, 'total_amount', 0) or 0))

        cust = getattr(self, 'customer', None)
        cust_id = getattr(self, 'customer_id', None)
        cust_name = ''
        cust_email = ''
        cust_phone = ''
        if cust:
            cust_name = getattr(cust, 'get_full_name', lambda: '')() or cust.first_name or cust.username
            cust_email = cust.email or ''
            if hasattr(cust, 'profile') and cust.profile:
                cust_phone = getattr(cust.profile, 'phone_number', '') or ''

        ship_addr = str(getattr(self, 'shipping_address', '') or '')
        if not cust_phone:
            import re
            m = re.search(r'Phone:\s*([^\)\,\s]+)', ship_addr)
            if m:
                cust_phone = m.group(1).strip()
        if not cust_email:
            import re
            m = re.search(r'\[Email:\s*([^\]]+)\]', ship_addr)
            if m:
                cust_email = m.group(1).strip()

        if not cust_name:
            cust_name = f"Customer #{cust_id}" if cust_id else "Guest Customer"

        ord_num = str(getattr(self, 'order_number', order_pk))
        ship_addr = str(getattr(self, 'shipping_address', '') or '')

        ord_addr = getattr(self, 'address', '') or ''
        ord_city = getattr(self, 'city', '') or ''
        ord_state = getattr(self, 'state', '') or ''
        ord_pin = getattr(self, 'pincode', '') or ''

        # Dynamic fallback parsing from shipping_address if fields are blank
        if not ord_pin and ship_addr:
            import re
            m = re.search(r'\b([1-9][0-9]{5})\b', ship_addr)
            if m:
                ord_pin = m.group(1)
        if not ord_addr and ship_addr:
            clean_s = ship_addr.split('(Phone:')[0].split('[Email:')[0].strip()
            ord_addr = clean_s

        delivery_display = ord_addr or ship_addr or 'No address provided'
        if ord_city or ord_state or ord_pin:
            loc_parts = [p for p in [ord_city, ord_state] if p]
            loc_str = ', '.join(loc_parts)
            if ord_pin:
                loc_str = f"{loc_str} - {ord_pin}" if loc_str else ord_pin
            if loc_str and loc_str not in delivery_display:
                delivery_display = f"{delivery_display}, {loc_str}"

        return {
            'id': order_pk,
            'rawId': order_pk,
            'order_id': ord_num,
            'orderId': ord_num,
            'order_number': ord_num,
            'orderNumber': ord_num,
            'customer_id': cust_id,
            'customerId': cust_id,
            'customer_name': cust_name,
            'customerName': cust_name,
            'customer': cust_name,
            'customer_email': cust_email,
            'customerEmail': cust_email,
            'customer_phone': cust_phone,
            'customerPhone': cust_phone,
            'shipping_address': ship_addr or delivery_display,
            'shippingAddress': ship_addr or delivery_display,
            'delivery_address': delivery_display,
            'deliveryAddress': delivery_display,
            'address': ord_addr,
            'city': ord_city,
            'state': ord_state,
            'pincode': ord_pin,
            'payment_method': 'Online',
            'paymentMethod': 'Online',
            'payment_status': 'paid',
            'paymentStatus': 'Paid',
            'status': stat_lower,
            'status_display': stat_display,
            'subtotal': total_amount_val,
            'shipping_fee': 0.0,
            'shippingFee': 0.0,
            'total_amount': total_amount_val,
            'total': total_amount_val,
            'tracking_number': '',
            'trackingNumber': '',
            'estimated_delivery': '',
            'estimatedDelivery': '',
            'notes': '',
            'created_at': created_at_iso,
            'createdAt': created_at_iso,
            'formatted_date': formatted_dt,
            'dateFormatted': formatted_dt,
            'items_count': len(item_list),
            'itemsCount': len(item_list),
            'items': item_list,
        }


class OrderItem(models.Model):
    id = models.BigAutoField(primary_key=True)
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items',
        db_column='order_id'
    )
    product = models.ForeignKey(
        Product,
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name='order_items',
        db_column='product_id'
    )
    quantity = models.PositiveIntegerField(default=1)
    pot_option = models.CharField(max_length=150, blank=True, null=True, default=None)
    has_pot = models.BooleanField(default=True)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    subtotal = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)

    objects = models.Manager()

    class Meta:
        verbose_name = 'Order Item'
        verbose_name_plural = 'Order Items'

    order_id: int | None
    product_id: int | None

    def __str__(self):
        prod_id = getattr(self, 'product_id', None)
        prod = getattr(self, 'product', None)
        prod_name = getattr(prod, 'name', None) if prod else f"Product #{prod_id or 'Unknown'}"
        ord_id = getattr(self, 'order_id', None)
        ord_obj = getattr(self, 'order', None)
        ord_num = getattr(ord_obj, 'order_number', None) if ord_obj else f"Order #{ord_id or 'Unknown'}"
        return f"{self.quantity}x {prod_name} in {ord_num}"

    @property
    def total_price(self):
        return self.subtotal

    @total_price.setter
    def total_price(self, val):
        self.subtotal = val

    @property
    def product_name(self):
        return self.product.name if self.product else 'Plant'

    @property
    def product_image(self):
        prod = self.product
        if prod and prod.image:
            img = prod.image
            # ImageField returns file object; name is the relative path
            img_name = getattr(img, 'name', None) or str(img)
            if img_name and not img_name.startswith('/') and not img_name.startswith('http'):
                return f'/media/{img_name}'
            return img_name
        return '/images/placeholder_plant.png'

    def to_dict(self):
        item_pk = getattr(self, 'id', getattr(self, 'pk', None))
        ord_id_val = getattr(self, 'order_id', None)
        prod_id_val = getattr(self, 'product_id', None)
        unit_price_val = float(str(getattr(self, 'unit_price', 0) or 0))
        subtotal_val = float(str(getattr(self, 'subtotal', getattr(self, 'total_price', 0)) or 0))

        prod = getattr(self, 'product', None)
        p_name = prod.name if prod else f'Product #{prod_id_val}'
        p_img = prod._get_image_url(prod.image) if (prod and getattr(prod, 'image', None)) else '/images/placeholder_plant.png'

        return {
            'id': item_pk,
            'order_id': ord_id_val,
            'orderId': ord_id_val,
            'productId': prod_id_val,
            'product_id': prod_id_val,
            'name': p_name,
            'product_name': p_name,
            'image': p_img,
            'product_image': p_img,
            'pot': getattr(self, 'pot_option', 'With Pot') or 'With Pot',
            'pot_option': getattr(self, 'pot_option', 'With Pot') or 'With Pot',
            'has_pot': getattr(self, 'has_pot', True),
            'size': 'Medium',
            'size_option': 'Medium',
            'price': unit_price_val,
            'unit_price': unit_price_val,
            'quantity': self.quantity,
            'subtotal': subtotal_val,
            'total': subtotal_val,
            'total_price': subtotal_val,
        }


class Cart(models.Model):
    user_id: int | None

    id = models.BigAutoField(primary_key=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='carts',
        db_column='user_id',
        null=True,
        blank=True
    )

    objects = models.Manager()

    class Meta:
        verbose_name = 'Cart'
        verbose_name_plural = 'Carts'
        ordering = ['-id']

    def __str__(self):
        user_obj = getattr(self, 'user', None)
        user_identifier = getattr(user_obj, 'username', 'Anonymous') if user_obj else 'Anonymous'
        return f"Cart #{self.id} - {user_identifier}"

    def to_dict(self):
        user_val = getattr(self, 'user_id', None)
        user_obj = getattr(self, 'user', None)
        if user_val is None and user_obj:
            user_val = getattr(user_obj, 'id', getattr(user_obj, 'pk', None))

        items_list = []
        if getattr(self, 'pk', None) is not None:
            items_mgr = getattr(self, 'items', None)
            if items_mgr is not None:
                try:
                    items_list = [item.to_dict() for item in items_mgr.all()]
                except Exception:
                    items_list = []

        return {
            'id': self.id,
            'user': user_val,
            'user_id': user_val,
            'userId': user_val,
            'items': items_list,
            'items_count': len(items_list),
            'itemsCount': len(items_list),
        }


class CartItem(models.Model):
    cart_id: int | None
    product_id: int | None

    id = models.BigAutoField(primary_key=True)
    cart = models.ForeignKey(
        Cart,
        on_delete=models.CASCADE,
        related_name='items',
        db_column='cart_id'
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='cart_items',
        db_column='product_id'
    )
    quantity = models.PositiveIntegerField(default=1)
    pot_option = models.CharField(max_length=150, blank=True, null=True, default='With Pot (White Self-Watering Planter)')
    has_pot = models.BooleanField(default=True)

    objects = models.Manager()

    class Meta:
        verbose_name = 'Cart Item'
        verbose_name_plural = 'Cart Items'
        ordering = ['-id']

    def __str__(self):
        prod = getattr(self, 'product', None)
        prod_name = getattr(prod, 'name', 'Unknown Product') if prod else 'Unknown Product'
        cart_obj = getattr(self, 'cart', None)
        cart_id = getattr(self, 'cart_id', None) or (getattr(cart_obj, 'id', 'None') if cart_obj else 'None')
        qty = int(getattr(self, 'quantity', 1) or 1)
        return f"{qty}x {prod_name} in Cart #{cart_id}"

    @property
    def subtotal(self) -> float:
        prod = getattr(self, 'product', None)
        if not prod:
            return 0.0
        qty = int(getattr(self, 'quantity', 1) or 1)
        pot_opt = getattr(self, 'pot_option', '') or ''
        has_p = getattr(self, 'has_pot', True)

        if getattr(prod, 'pot_option_enabled', False):
            if not has_p or 'without' in pot_opt.lower():
                w_out = getattr(prod, 'price_without_pot', None) or getattr(prod, 'without_pot_price', None)
                unit_p = float(str(w_out)) if w_out is not None else float(str(getattr(prod, 'price', 0) or 0))
            else:
                w_pot = getattr(prod, 'price_with_pot', None) or getattr(prod, 'with_pot_price', None)
                unit_p = float(str(w_pot)) if w_pot is not None else float(str(getattr(prod, 'price', 0) or 0))
        else:
            unit_p = float(str(getattr(prod, 'price', 0) or 0))

        return round(unit_p * qty, 2)

    def to_dict(self):
        item_pk = getattr(self, 'id', getattr(self, 'pk', None))
        cart_id_val = getattr(self, 'cart_id', None)
        prod_id_val = getattr(self, 'product_id', None)
        qty = int(getattr(self, 'quantity', 1) or 1)
        pot_opt = getattr(self, 'pot_option', 'With Pot') or 'With Pot'
        has_p = getattr(self, 'has_pot', True)

        prod = getattr(self, 'product', None)
        product_data = prod.to_dict() if prod and hasattr(prod, 'to_dict') else None
        p_name = getattr(prod, 'name', 'Plant') if prod else 'Plant'
        subtotal_val = self.subtotal
        unit_p = round(subtotal_val / qty, 2) if qty > 0 else 0.0
        p_img = prod._get_image_url(prod.image) if (prod and getattr(prod, 'image', None)) else '/images/placeholder_plant.png'

        return {
            'id': item_pk,
            'cart': cart_id_val,
            'cart_id': cart_id_val,
            'cartId': cart_id_val,
            'product': prod_id_val,
            'product_id': prod_id_val,
            'productId': prod_id_val,
            'quantity': qty,
            'pot_option': pot_opt,
            'has_pot': has_p,
            'name': p_name,
            'price': unit_p,
            'image': p_img,
            'subtotal': subtotal_val,
            'product_details': product_data,
        }


# Compatibility alias for cartItem
cartItem = CartItem


from django.db.models.signals import post_save
from django.dispatch import receiver


@receiver(post_save, sender=settings.AUTH_USER_MODEL)
def create_or_update_user_profile(sender, instance, created, **kwargs):
    if created:
        UserProfile.objects.get_or_create(user=instance)

@receiver(post_save, sender=Product)
def create_or_update_product_stock(sender, instance, created, **kwargs):
    if created:
        Stock.objects.get_or_create(
            product=instance,
            defaults={
                'quantity': 25,
                'reserved_quantity': 0,
                'reorder_level': getattr(instance, 'reorder_level', 5),
            }
        )

