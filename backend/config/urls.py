from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),

    # стандартные страницы входа/выхода Django (нужны старым шаблонам из лабы 0.3)
    path("accounts/", include("django.contrib.auth.urls")),
    path("accounts/", include("accounts.urls")),

    # шаблонный сайт из лабы 0.3
    path("", include("catalog.urls")),
    path("cart/", include("cart.urls")),
    path("orders/", include("orders.urls")),

    # REST API итогового проекта
    path("api/catalog/", include("catalog.api")),
    path("api/manager/", include("catalog.manager_api")),
    path("api/auth/", include("accounts.api")),
    path("api/", include("orders.api")),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)