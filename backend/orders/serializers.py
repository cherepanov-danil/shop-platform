from rest_framework import serializers

from cart.cart import CartLine
from catalog.models import Product
from .models import Order, OrderItem, PromoCode
from .services import (
    MAX_QUANTITY_PER_PRODUCT,
    OrderRuleError,
    OutOfStockError,
    PromoError,
    STATUS_TRANSITIONS,
    place_order,
)


class PromoCodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = PromoCode
        fields = [
            "id",
            "code",
            "discount_percent",
            "min_total",
            "is_active",
            "usage_count",
            "created_at",
        ]
        read_only_fields = ["id", "usage_count", "created_at"]


class OrderItemSerializer(serializers.ModelSerializer):
    product_id = serializers.IntegerField()
    title = serializers.CharField(source="product.name", read_only=True)
    quantity = serializers.IntegerField(min_value=1, max_value=99)

    class Meta:
        model = OrderItem
        fields = ["product_id", "title", "price", "quantity"]
        read_only_fields = ["price"]


class PromoCheckItemSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, max_value=99)


class PromoCheckSerializer(serializers.Serializer):
    code = serializers.CharField(allow_blank=True)
    items = PromoCheckItemSerializer(many=True)


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    total_price = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    discount_amount = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )
    promo_code = serializers.CharField(required=False, allow_blank=True, max_length=30)
    allowed_transitions = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            "id",
            "status",
            "status_display",
            "allowed_transitions",
            "full_name",
            "phone",
            "address",
            "comment",
            "created_at",
            "items",
            "promo_code",
            "discount_amount",
            "total_price",
        ]
        read_only_fields = ["status", "created_at"]

    def get_allowed_transitions(self, order):
        return STATUS_TRANSITIONS.get(order.status, [])

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError("Корзина пуста.")
        ids = [item["product_id"] for item in items]
        if len(ids) != len(set(ids)):
            raise serializers.ValidationError("Товар повторяется в заказе.")
        for item in items:
            if item["quantity"] > MAX_QUANTITY_PER_PRODUCT:
                raise serializers.ValidationError(
                    f"Нельзя заказать больше {MAX_QUANTITY_PER_PRODUCT} шт. одного товара."
                )
        products = Product.objects.filter(is_active=True).in_bulk(ids)
        missing = sorted(set(ids) - set(products))
        if missing:
            raise serializers.ValidationError(f"Товаров с id {missing} нет в каталоге.")
        return [
            CartLine(products[item["product_id"]], item["quantity"]) for item in items
        ]

    def create(self, validated_data):
        cart_lines = validated_data.pop("items")
        promo_code = validated_data.pop("promo_code", "")
        user = self.context["request"].user
        try:
            return place_order(user, validated_data, cart_lines, promo_code=promo_code)
        except (OutOfStockError, OrderRuleError, PromoError) as error:
            raise serializers.ValidationError({"detail": str(error)})