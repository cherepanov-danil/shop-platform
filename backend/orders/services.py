from decimal import Decimal

from django.db import transaction

from catalog.models import Product
from .models import Order, OrderItem, PromoCode


class OutOfStockError(Exception):
    pass


class OrderRuleError(Exception):
    pass


class PromoError(Exception):
    pass


MAX_QUANTITY_PER_PRODUCT = 5

PROMO_FORBIDDEN_CATEGORY_SLUGS = ("laptops",)

# Допустимые переходы статусов заказа
STATUS_TRANSITIONS = {
    "new": ["confirmed", "cancelled"],
    "confirmed": ["shipped"],
    "shipped": ["done"],
    "done": [],
    "cancelled": [],
}


def check_promo(code, cart_lines, lock=False):
    """Проверяет промокод и возвращает (PromoCode|None, discount)."""
    code = (code or "").strip().upper()
    if not code:
        return None, Decimal("0")

    qs = PromoCode.objects
    if lock:
        qs = qs.select_for_update()
    promo = qs.filter(code=code).first()

    if promo is None:
        raise PromoError("Промокод не найден.")
    if not promo.is_active:
        raise PromoError("Промокод неактивен.")

    for line in cart_lines:
        category = line.product.category
        if category and category.slug in PROMO_FORBIDDEN_CATEGORY_SLUGS:
            raise PromoError("Промокод не действует на ноутбуки.")

    subtotal = sum(
        (line.product.price * line.quantity for line in cart_lines),
        Decimal("0"),
    )
    if subtotal < promo.min_total:
        raise PromoError(f"Промокод действует при заказе от {promo.min_total} ₽.")

    discount = (subtotal * promo.discount_percent / Decimal("100")).quantize(
        Decimal("0.01")
    )
    return promo, discount


@transaction.atomic
def place_order(user, order_data, cart_lines, promo_code=""):
    """Создаёт заказ из строк корзины и списывает товар со склада."""
    product_ids = [line.product.pk for line in cart_lines]
    products = Product.objects.select_for_update().in_bulk(product_ids)

    for line in cart_lines:
        if line.quantity > MAX_QUANTITY_PER_PRODUCT:
            raise OrderRuleError(
                f"Нельзя заказать больше {MAX_QUANTITY_PER_PRODUCT} шт. одного товара."
            )

    for line in cart_lines:
        product = products[line.product.pk]
        if product.stock < line.quantity:
            raise OutOfStockError(
                f"Товара «{product.name}» на складе {product.stock} шт., а в корзине {line.quantity}."
            )

    discount = Decimal("0")
    applied_code = ""
    if promo_code:
        promo, discount = check_promo(promo_code, cart_lines, lock=True)
        if promo is not None:
            promo.usage_count += 1
            promo.save(update_fields=["usage_count"])
            applied_code = promo.code

    order = Order.objects.create(
        user=user,
        promo_code=applied_code,
        discount_amount=discount,
        **order_data,
    )

    for line in cart_lines:
        product = products[line.product.pk]
        OrderItem.objects.create(
            order=order,
            product=product,
            price=product.price,
            quantity=line.quantity,
        )
        product.stock -= line.quantity
        product.save(update_fields=["stock"])

    return order


@transaction.atomic
def cancel_order(order):
    if order.status != "new":
        raise ValueError("Можно отменить только новый заказ.")
    for item in order.items.all():
        product = item.product
        product.stock += item.quantity
        product.save(update_fields=["stock"])
    order.status = "cancelled"
    order.save(update_fields=["status"])
    return order


@transaction.atomic
def change_order_status(order, new_status):
    allowed = STATUS_TRANSITIONS.get(order.status, [])
    if new_status not in allowed:
        raise ValueError(
            f"Нельзя перевести заказ из статуса «{order.get_status_display()}» в «{new_status}»."
        )
    if new_status == "cancelled":
        return cancel_order(order)
    order.status = new_status
    order.save(update_fields=["status"])
    return order