from django.db import transaction
from django.db.models import F

from catalog.models import Product

from .models import Order, OrderItem


class OutOfStockError(Exception):
    """Товара на складе меньше, чем в корзине."""


@transaction.atomic
def place_order(user, order_data, cart_lines):
    """Создаёт заказ из строк корзины и списывает товар со склада.
    order_data — словарь с полями заказа (full_name, phone, address, comment).
    Всё выполняется в одной транзакции.
    """
    # 1. Создаем сам заказ с переданными данными (full_name, phone и т.д.)
    order = Order.objects.create(user=user, **order_data)
    
    # 2. Проходим по корзине, проверяем остатки, создаем позиции
    for line in cart_lines:
        product = line.product
        # Проверка остатка (если у тебя эта проверка была в другом месте, оставь как было)
        if product.stock < line.quantity:
            raise OutOfStockError(
                f"Товара «{product.name}» на складе {product.stock} шт., а в корзине {line.quantity}."
            )
        
        # Создаем позицию заказа
        OrderItem.objects.create(
            order=order,
            product=product,
            price=product.price,
            quantity=line.quantity
        )
        
        # Списываем остаток
        product.stock -= line.quantity
        product.save()
        
    return order


@transaction.atomic
def cancel_order(order):
    """Отменяет заказ и возвращает товары на склад."""
    # Если у тебя статусы называются иначе (например, 'new' и 'cancelled'), 
    # поменяй их на те, что используются в твоей модели Order.
    if order.status != 'new':
        raise ValueError("Можно отменить только новый заказ.")
    
    # Возвращаем товары на склад
    for item in order.items.all():
        product = item.product
        product.stock += item.quantity
        product.save()
        
    order.status = 'cancelled'
    order.save()
    return order