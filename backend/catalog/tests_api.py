from decimal import Decimal
from rest_framework.test import APITestCase
from accounts.models import User
from catalog.models import Category, Product


class CatalogApiTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.cat_per = Category.objects.create(name="Периферия", slug="peripherals")
        cls.cat_mon = Category.objects.create(name="Мониторы", slug="monitors")

        cls.mouse = Product.objects.create(
            category=cls.cat_per, name="Мышь беспроводная Defender",
            slug="mouse-defender", price=Decimal("1290"), stock=25,
        )
        cls.keyboard = Product.objects.create(
            category=cls.cat_per, name="Клавиатура механическая",
            slug="keyboard-mech", price=Decimal("5490"), stock=7,
        )
        cls.monitor = Product.objects.create(
            category=cls.cat_mon, name="Монитор 27 IPS",
            slug="monitor-27", price=Decimal("21990"), stock=0,
        )
        Product.objects.create(
            category=cls.cat_mon, name="Скрытый монитор",
            slug="hidden-monitor", price=Decimal("999"), stock=5, is_active=False,
        )
        for i in range(16):
            Product.objects.create(
                category=cls.cat_per, name=f"Товар {i}",
                slug=f"extra-{i}", price=Decimal("100") + i, stock=1,
            )

    def test_pagination(self):
        response = self.client.get("/api/catalog/products/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 19)
        self.assertEqual(len(response.data["results"]), 8)
        self.assertIsNotNone(response.data["next"])

    def test_filter_by_category(self):
        response = self.client.get("/api/catalog/products/?category=monitors")
        self.assertEqual(response.status_code, 200)
        titles = [p["title"] for p in response.data["results"]]
        self.assertEqual(titles, ["Монитор 27 IPS"])

    def test_search_cyrillic_case_insensitive(self):
        response = self.client.get("/api/catalog/products/?search=мышь")
        self.assertEqual(response.status_code, 200)
        titles = [p["title"] for p in response.data["results"]]
        self.assertIn("Мышь беспроводная Defender", titles)

    def test_sort_by_price_asc(self):
        response = self.client.get("/api/catalog/products/?sort=price_asc&page_size=32")
        prices = [float(p["price"]) for p in response.data["results"]]
        self.assertEqual(prices, sorted(prices))

    def test_by_ids(self):
        response = self.client.post(
            "/api/catalog/products/by-ids/",
            {"ids": [self.mouse.pk, self.keyboard.pk]},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        titles = {p["title"] for p in response.data}
        self.assertEqual(titles, {"Мышь беспроводная Defender", "Клавиатура механическая"})

    def test_register_validates_password(self):
        response = self.client.post(
            "/api/auth/register/", {"username": "ivan", "password": "123"}
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("password", response.data)

    def test_is_manager_field(self):
        from django.contrib.auth.models import Group
        managers, _ = Group.objects.get_or_create(name="Менеджеры")
        buyer = User.objects.create_user("buyer_t", password="TestPass2026!")
        manager = User.objects.create_user("manager_t", password="TestPass2026!")
        manager.groups.add(managers)

        self.client.force_authenticate(buyer)
        self.assertFalse(self.client.get("/api/auth/me/").data["is_manager"])

        self.client.force_authenticate(manager)
        self.assertTrue(self.client.get("/api/auth/me/").data["is_manager"])