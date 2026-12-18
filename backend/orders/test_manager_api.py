from decimal import Decimal

from django.contrib.auth.models import Group
from rest_framework.test import APITestCase

from accounts.models import User
from catalog.models import Category, Product
from .models import Order
from .services import MAX_QUANTITY_PER_PRODUCT


class ManagerApiTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.managers_group, _ = Group.objects.get_or_create(name="Менеджеры")

        cls.buyer = User.objects.create_user("buyer_m", password="BuyerPass2026!")
        cls.other = User.objects.create_user("other_m", password="BuyerPass2026!")
        cls.manager = User.objects.create_user("manager_m", password="ManagerPass2026!")
        cls.manager.groups.add(cls.managers_group)

        cls.category = Category.objects.create(name="Периферия", slug="peripherals")
        cls.product = Product.objects.create(
            category=cls.category,
            name="Мышь",
            slug="mouse",
            price=Decimal("1000"),
            stock=10,
        )

    def create_order(self, user, quantity=1):
        self.client.force_authenticate(user)
        data = {
            "full_name": "Тест Тестов",
            "phone": "+7 900 000-00-00",
            "address": "Самовывоз",
            "items": [{"product_id": self.product.pk, "quantity": quantity}],
        }
        return self.client.post("/api/orders/", data, format="json")

    def test_buyer_cannot_list_manager_orders(self):
        self.client.force_authenticate(self.buyer)
        response = self.client.get("/api/manager/orders/")
        self.assertEqual(response.status_code, 403)

    def test_manager_lists_and_filters_orders(self):
        self.create_order(self.buyer, 1)
        self.client.force_authenticate(self.manager)
        response = self.client.get("/api/manager/orders/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

        response_new = self.client.get("/api/manager/orders/?status=new")
        self.assertEqual(len(response_new.data), 1)
        response_done = self.client.get("/api/manager/orders/?status=done")
        self.assertEqual(len(response_done.data), 0)

    def test_manager_valid_transition(self):
        order_id = self.create_order(self.buyer, 1).data["id"]
        self.client.force_authenticate(self.manager)
        response = self.client.post(
            f"/api/manager/orders/{order_id}/status/",
            {"status": "confirmed"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["status"], "confirmed")

    def test_manager_invalid_transition(self):
        order_id = self.create_order(self.buyer, 1).data["id"]
        self.client.force_authenticate(self.manager)
        response = self.client.post(
            f"/api/manager/orders/{order_id}/status/",
            {"status": "done"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        order = Order.objects.get(pk=order_id)
        self.assertEqual(order.status, "new")

    def test_manager_cancel_returns_stock(self):
        order_id = self.create_order(self.buyer, 3).data["id"]
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 7)

        self.client.force_authenticate(self.manager)
        response = self.client.post(
            f"/api/manager/orders/{order_id}/status/",
            {"status": "cancelled"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["status"], "cancelled")
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 10)

    def test_buyer_cannot_manage_products(self):
        self.client.force_authenticate(self.buyer)
        response = self.client.get("/api/manager/products/")
        self.assertEqual(response.status_code, 403)

    def test_manager_creates_product(self):
        self.client.force_authenticate(self.manager)
        response = self.client.post(
            "/api/manager/products/",
            {
                "name": "Клавиатура",
                "category": self.category.pk,
                "description": "Механическая",
                "price": "500.00",
                "stock": "5",
                "is_active": True,
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        self.assertTrue(Product.objects.filter(name="Клавиатура").exists())

    def test_manager_updates_product(self):
        self.client.force_authenticate(self.manager)
        response = self.client.patch(
            f"/api/manager/products/{self.product.pk}/",
            {"price": "1200.00", "stock": "15"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 15)
        self.assertEqual(self.product.price, Decimal("1200.00"))

    def test_order_quantity_rule(self):
        response = self.create_order(self.buyer, MAX_QUANTITY_PER_PRODUCT + 1)
        self.assertEqual(response.status_code, 400)
        self.assertFalse(Order.objects.exists())

    def test_allowed_transitions_in_order_response(self):
        order_id = self.create_order(self.buyer, 1).data["id"]
        response = self.client.get(f"/api/orders/{order_id}/")
        self.assertEqual(response.status_code, 200)
        self.assertIn("confirmed", response.data["allowed_transitions"])
        self.assertIn("cancelled", response.data["allowed_transitions"])