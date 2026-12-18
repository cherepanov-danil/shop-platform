import re

from django.db.models import Q
from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from rest_framework.routers import DefaultRouter
from .models import Category, Product
from .serializers import CategorySerializer, ProductSerializer


class ProductPagination(PageNumberPagination):
    page_size = 8
    page_size_query_param = "page_size"
    max_page_size = 32


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = ProductPagination

    def get_queryset(self):
        qs = Product.objects.filter(is_active=True).select_related("category")
        params = self.request.query_params

        category = params.get("category")
        if category:
            qs = qs.filter(category__slug=category)

        search = params.get("search")
        if search:
            pattern = re.escape(search)
            qs = qs.filter(
                Q(name__iregex=pattern) | Q(description__iregex=pattern)
            )

        in_stock = params.get("stock")
        if in_stock == "1":
            qs = qs.filter(stock__gt=0)

        sort = params.get("sort")
        if sort == "price_asc":
            qs = qs.order_by("price")
        elif sort == "price_desc":
            qs = qs.order_by("-price")
        elif sort == "title":
            qs = qs.order_by("name")
        else:
            qs = qs.order_by("id")

        return qs

    @action(detail=False, methods=["post"], url_path="by-ids")
    def by_ids(self, request):
        ids = request.data.get("ids", [])
        if not isinstance(ids, list):
            return Response({"detail": "ids должен быть списком"}, status=400)
        qs = Product.objects.filter(is_active=True, id__in=ids).select_related("category")
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)


router = DefaultRouter()
router.register("categories", CategoryViewSet, basename="category")
router.register("products", ProductViewSet, basename="product")
urlpatterns = router.urls