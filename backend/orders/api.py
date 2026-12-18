from decimal import Decimal

from django.urls import path
from rest_framework import mixins, permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.routers import DefaultRouter
from rest_framework.views import APIView

from accounts.permissions import IsManager
from cart.cart import CartLine
from catalog.models import Product
from .models import Order, PromoCode
from .serializers import (
    OrderSerializer,
    PromoCheckSerializer,
    PromoCodeSerializer,
)
from .services import (
    PromoError,
    cancel_order,
    change_order_status,
    check_promo,
)


class OrderViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.CreateModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = OrderSerializer
    pagination_class = None

    def get_queryset(self):
        return self.request.user.orders.prefetch_related("items__product")

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        order = self.get_object()
        try:
            cancel_order(order)
        except ValueError as error:
            return Response({"detail": str(error)}, status=400)
        return Response(self.get_serializer(order).data)


class ManagerOrderViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [IsManager]
    pagination_class = None

    def get_queryset(self):
        qs = Order.objects.all().select_related("user").prefetch_related("items__product")
        status_param = self.request.query_params.get("status")
        if status_param:
            qs = qs.filter(status=status_param)
        return qs

    @action(detail=True, methods=["post"], url_path="status")
    def set_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get("status")
        if not new_status:
            return Response({"detail": "Поле status обязательно."}, status=400)
        try:
            change_order_status(order, new_status)
        except ValueError as error:
            return Response({"detail": str(error)}, status=400)
        return Response(self.get_serializer(order).data)


class ManagerPromoViewSet(viewsets.ModelViewSet):
    serializer_class = PromoCodeSerializer
    permission_classes = [IsManager]
    queryset = PromoCode.objects.all()
    pagination_class = None


class PromoCheckView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PromoCheckSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        items = serializer.validated_data["items"]

        ids = [item["product_id"] for item in items]
        products = Product.objects.filter(is_active=True).in_bulk(ids)
        cart_lines = []
        for item in items:
            product = products.get(item["product_id"])
            if product is None:
                return Response(
                    {"detail": f"Товара с id {item['product_id']} нет в каталоге."},
                    status=400,
                )
            cart_lines.append(CartLine(product, item["quantity"]))

        try:
            promo, discount = check_promo(serializer.validated_data["code"], cart_lines)
        except PromoError as error:
            return Response({"detail": str(error)}, status=400)

        subtotal = sum(
            (line.product.price * line.quantity for line in cart_lines),
            Decimal("0"),
        )
        return Response(
            {
                "code": promo.code if promo else "",
                "discount_percent": promo.discount_percent if promo else 0,
                "subtotal": subtotal,
                "discount": discount,
                "total": subtotal - discount,
            }
        )


router = DefaultRouter()
router.register("orders", OrderViewSet, basename="order")
router.register("manager/orders", ManagerOrderViewSet, basename="manager-order")
router.register("manager/promos", ManagerPromoViewSet, basename="manager-promo")

urlpatterns = router.urls + [
    path("promo/check/", PromoCheckView.as_view(), name="promo-check"),
]