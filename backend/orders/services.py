from django.db import transaction
from catalog.models import Product
from .models import Order, OrderItem


class OutOfStockError(Exception):
    pass


class OrderRuleError(Exception):
    pass


MAX_QUANTITY_PER_PRODUCT = 5

# Допустимые переходы статусов заказа
STATUS_TRANSITIONS = {
    "new": ["confirmed", "cancelled"],
    "confirmed": ["shipped"],
    "shipped": ["done"],
    "done": [],
    "cancelled": [],
}


@transaction.atomic
def place_order(user, order_data, cart_lines):
    """Создаёт заказ из строк корзины и списывает товар со склада."""
    product_ids = [line.product.pk for line in cart_lines]
    products = Product.objects.select_for_update().in_bulk(product_ids)

    for line in cart_lines:
        if line.quantity > MAX_QUANTITY_PER_PRODUCT:
            raise OrderRuleError(
                f"Нельзя заказать больше {MAX_QUANTITY_PER_PRODUCT} шт. одного товара."
            )

    order = Order.objects.create(user=user, **order_data)

    for line in cart_lines:
        product = products[line.product.pk]
        if product.stock < line.quantity:
            raise OutOfStockError(
                f"Товара «{product.name}» на складе {product.stock} шт., а в корзине {line.quantity}."
            )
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