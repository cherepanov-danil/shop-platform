from decimal import Decimal

from django.contrib.auth.models import Group
from rest_framework.test import APITestCase

from accounts.models import User
from catalog.models import Category, Product
from .models import Order, PromoCode


class PromoApiTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.managers_group, _ = Group.objects.get_or_create(name="Менеджеры")

        cls.buyer = User.objects.create_user("promo_buyer", password="BuyerPass2026!")
        cls.manager = User.objects.create_user("promo_manager", password="ManagerPass2026!")
        cls.manager.groups.add(cls.managers_group)

        cls.cat_laptop = Category.objects.create(name="Ноутбуки", slug="laptops")
        cls.cat_per = Category.objects.create(name="Периферия", slug="peripherals")

        cls.mouse = Product.objects.create(
            category=cls.cat_per,
            name="Мышь",
            slug="mouse-promo",
            price=Decimal("1000"),
            stock=10,
        )
        cls.laptop = Product.objects.create(
            category=cls.cat_laptop,
            name="Ноутбук",
            slug="laptop-promo",
            price=Decimal("50000"),
            stock=5,
        )
        cls.promo = PromoCode.objects.create(
            code="SALE10", discount_percent=10, min_total=Decimal("0")
        )

    def test_check_promo_endpoint(self):
        response = self.client.post(
            "/api/promo/check/",
            {
                "code": "sale10",
                "items": [{"product_id": self.mouse.pk, "quantity": 2}],
            },
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["discount_percent"], 10)
        self.assertEqual(Decimal(str(response.data["discount"])), Decimal("200.00"))

    def test_check_promo_laptops_forbidden(self):
        response = self.client.post(
            "/api/promo/check/",
            {
                "code": "SALE10",
                "items": [{"product_id": self.laptop.pk, "quantity": 1}],
            },
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("detail", response.data)

    def test_check_promo_inactive(self):
        self.promo.is_active = False
        self.promo.save(update_fields=["is_active"])
        response = self.client.post(
            "/api/promo/check/",
            {
                "code": "SALE10",
                "items": [{"product_id": self.mouse.pk, "quantity": 1}],
            },
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_check_promo_min_total(self):
        self.promo.min_total = Decimal("5000")
        self.promo.save(update_fields=["min_total"])
        response = self.client.post(
            "/api/promo/check/",
            {
                "code": "SALE10",
                "items": [{"product_id": self.mouse.pk, "quantity": 1}],
            },
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_order_applies_promo_and_increments_usage(self):
        self.client.force_authenticate(self.buyer)
        response = self.client.post(
            "/api/orders/",
            {
                "full_name": "Тест",
                "phone": "+7 900 000-00-00",
                "address": "Самовывоз",
                "items": [{"product_id": self.mouse.pk, "quantity": 2}],
                "promo_code": "sale10",
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(
            Decimal(str(response.data["discount_amount"])), Decimal("200.00")
        )
        self.assertEqual(Decimal(str(response.data["total_price"])), Decimal("1800.00"))
        self.promo.refresh_from_db()
        self.assertEqual(self.promo.usage_count, 1)
        order = Order.objects.first()
        self.assertEqual(order.promo_code, "SALE10")

    def test_order_with_promo_on_laptop_returns_400(self):
        self.client.force_authenticate(self.buyer)
        response = self.client.post(
            "/api/orders/",
            {
                "full_name": "Тест",
                "phone": "+7 900 000-00-00",
                "address": "Самовывоз",
                "items": [{"product_id": self.laptop.pk, "quantity": 1}],
                "promo_code": "SALE10",
            },
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertFalse(Order.objects.exists())

    def test_manager_creates_and_deactivates_promo(self):
        self.client.force_authenticate(self.manager)
        resp = self.client.post(
            "/api/manager/promos/",
            {"code": "new15", "discount_percent": 15, "min_total": "1000.00"},
            format="json",
        )
        self.assertEqual(resp.status_code, 201)
        promo_id = resp.data["id"]
        patch = self.client.patch(
            f"/api/manager/promos/{promo_id}/", {"is_active": False}, format="json"
        )
        self.assertEqual(patch.status_code, 200)
        self.assertFalse(PromoCode.objects.get(pk=promo_id).is_active)

    def test_buyer_cannot_manage_promos(self):
        self.client.force_authenticate(self.buyer)
        self.assertEqual(self.client.get("/api/manager/promos/").status_code, 403)