from django.utils.text import slugify
from rest_framework import viewsets
from rest_framework.routers import DefaultRouter

from accounts.permissions import IsManager
from .models import Product
from .serializers import ProductSerializer, ProductWriteSerializer


class ManagerProductViewSet(viewsets.ModelViewSet):
    permission_classes = [IsManager]
    pagination_class = None

    def get_queryset(self):
        return Product.objects.all().select_related("category").order_by("id")

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return ProductWriteSerializer
        return ProductSerializer

    def perform_create(self, serializer):
        slug = serializer.validated_data.get("slug")
        if not slug:
            base = slugify(serializer.validated_data.get("name", ""), allow_unicode=True) or "product"
            slug = base
            i = 1
            while Product.objects.filter(slug=slug).exists():
                i += 1
                slug = f"{base}-{i}"
            serializer.save(slug=slug)
        else:
            serializer.save()


router = DefaultRouter()
router.register("products", ManagerProductViewSet, basename="manager-product")
urlpatterns = router.urls