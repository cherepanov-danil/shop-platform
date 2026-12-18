from rest_framework import mixins, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.routers import DefaultRouter
from accounts.permissions import IsManager
from .models import Order
from .serializers import OrderSerializer
from .services import cancel_order, change_order_status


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


router = DefaultRouter()
router.register("orders", OrderViewSet, basename="order")
router.register("manager/orders", ManagerOrderViewSet, basename="manager-order")
urlpatterns = router.urls