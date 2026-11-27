from rest_framework import serializers
from .models import Category, Product, Order, OrderItem, Cart, CartItem


class CategorySerializer(serializers.ModelSerializer):
    productsCount = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'productsCount']

    def get_productsCount(self, obj):
        return getattr(obj, 'products_count_annotated', obj.products.count() if hasattr(obj, 'products') else 0)


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    pot_options = serializers.SerializerMethodField()
    stock_quantity = serializers.IntegerField(read_only=True)
    in_stock = serializers.BooleanField(read_only=True)

    class Meta:
        model = Product
        fields = [
            'id',
            'name',
            'botanical_name',
            'category',
            'category_name',
            'tag',
            'price',
            'original_price',
            'discount',
            'rating',
            'reviews_count',
            'reorder_level',
            'stock_quantity',
            'in_stock',
            'pot_option_enabled',
            'price_without_pot',
            'price_with_pot',
            'with_pot_price',
            'without_pot_price',
            'pot_options',
            'light',
            'water',
            'pet_friendly',
            'air_purifying',
            'maintenance',
            'room',
            'description',
            'how_to_grow',
            'care_tips',
            'image',
            'image_hover',
            'created_at',
            'updated_at',
        ]

    def get_pot_options(self, obj):
        return obj.to_dict().get('potOptions', [])

    def validate(self, data):
        """Validate prices according to pot selection toggle."""
        pot_enabled = data.get('pot_option_enabled', getattr(self.instance, 'pot_option_enabled', False))
        if pot_enabled:
            price_without = data.get('price_without_pot', getattr(self.instance, 'price_without_pot', None))
            price_with = data.get('price_with_pot', getattr(self.instance, 'price_with_pot', None))

            if price_without is None:
                raise serializers.ValidationError({'price_without_pot': 'Price without pot is required when pot selection is enabled.'})
            if price_without < 0:
                raise serializers.ValidationError({'price_without_pot': 'Price without pot cannot be negative.'})

            if price_with is None:
                raise serializers.ValidationError({'price_with_pot': 'Price with pot is required when pot selection is enabled.'})
            if price_with < 0:
                raise serializers.ValidationError({'price_with_pot': 'Price with pot cannot be negative.'})

        return data


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)

    class Meta:
        model = OrderItem
        fields = [
            'id',
            'order',
            'product',
            'product_name',
            'quantity',
            'pot_option',
            'has_pot',
            'unit_price',
            'subtotal',
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            'id',
            'order_number',
            'customer',
            'total_amount',
            'status',
            'shipping_address',
            'items',
            'created_at',
        ]


class CartItemSerializer(serializers.ModelSerializer):
    product_details = ProductSerializer(source='product', read_only=True)
    subtotal = serializers.FloatField(read_only=True)

    class Meta:
        model = CartItem
        fields = [
            'id',
            'cart',
            'product',
            'quantity',
            'pot_option',
            'has_pot',
            'subtotal',
            'product_details',
        ]


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)

    class Meta:
        model = Cart
        fields = ['id', 'user', 'items']
