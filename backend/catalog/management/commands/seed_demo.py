from decimal import Decimal

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.core.management.base import BaseCommand

from catalog.models import Category, Product

User = get_user_model()


CATEGORIES = [
    ("Ноутбуки", "laptops"),
    ("Периферия", "peripherals"),
    ("Мониторы", "monitors"),
    ("Комплектующие", "components"),
    ("Планшеты", "tablets"),
]

PRODUCTS = [
    # slug, name, category_slug, price, stock, description
    ("laptop-aquarius-ns685", "Ноутбук Aquarius Cmp NS685", "laptops", 74990, 4,
     "Ноутбук 15,6\" для работы и учёбы: Intel Core i5, 16 ГБ памяти, SSD 512 ГБ."),
    ("laptop-lenovo-ideapad-3", "Ноутбук Lenovo IdeaPad 3", "laptops", 49990, 6,
     "Универсальный ноутбук для дома и офиса: Ryzen 5, 8 ГБ, SSD 256 ГБ."),
    ("laptop-asus-vivobook-15", "Ноутбук ASUS VivoBook 15", "laptops", 59990, 5,
     "Тонкий корпус, Full HD-экран, Intel Core i3, 8 ГБ памяти."),
    ("laptop-hp-pavilion-14", "Ноутбук HP Pavilion 14", "laptops", 67990, 3,
     "Компактный ноутбук 14\" с IPS-экраном и долгим временем работы."),

    ("mouse-defender-wireless", "Мышь беспроводная Defender", "peripherals", 1290, 25,
     "Беспроводная мышь с USB-приёмником, 1600 dpi, тихие кнопки."),
    ("keyboard-mechanical", "Клавиатура механическая", "peripherals", 5490, 7,
     "Механическая клавиатура с переключателями Red, русская раскладка."),
    ("webcam-full-hd", "Веб-камера Full HD", "peripherals", 3190, 11,
     "Веб-камера 1920×1080 со встроенным микрофоном."),
    ("headset-microphone", "Гарнитура с микрофоном", "peripherals", 2490, 9,
     "Накладные наушники с микрофоном, подключение USB."),

    ("monitor-27-ips", "Монитор 27\" IPS", "monitors", 21990, 0,
     "Монитор 27\" с матрицей IPS, 2560×1440, 75 Гц."),
    ("monitor-24-full-hd", "Монитор 24\" Full HD", "monitors", 12990, 8,
     "Монитор 24\" с IPS-матрицей и тонкими рамками."),
    ("monitor-32-4k", "Монитор 32\" 4K", "monitors", 34990, 2,
     "Монитор 32\" с разрешением 4K, 60 Гц, HDMI 2.1."),

    ("ssd-1tb-nvme", "SSD 1 ТБ NVMe", "components", 8990, 2,
     "M.2 NVMe PCIe 4.0, чтение до 7000 МБ/с."),
    ("ram-16gb-ddr5", "Оперативная память 16 ГБ DDR5", "components", 4790, 6,
     "Модуль памяти DDR5 5600 МГц объёмом 16 ГБ."),
    ("gpu-rtx-4060", "Видеокарта RTX 4060", "components", 39990, 3,
     "Видеокарта 8 ГБ GDDR6 с поддержкой трассировки лучей."),
    ("cpu-ryzen-7-7700", "Процессор Ryzen 7 7700", "components", 28990, 4,
     "8 ядер, 16 потоков, базовая частота 3,8 ГГц."),
    ("psu-750w", "Блок питания 750 Вт", "components", 6990, 10,
     "Сертификат 80+ Bronze, модульная кабельная система."),

    ("tablet-galaxy-tab-a9", "Планшет Galaxy Tab A9", "tablets", 18990, 5,
     "Планшет 8,7\" с IPS-экраном и батареей 5100 мА·ч."),
    ("tablet-ipad-102", "Планшет iPad 10.2", "tablets", 32990, 4,
     "Планшет Apple с дисплеем Retina и поддержкой Apple Pencil."),
    ("tablet-xiaomi-pad-6", "Планшет Xiaomi Pad 6", "tablets", 27990, 3,
     "Планшет 11\" с экраном 144 Гц и быстрой зарядкой."),
    ("tablet-case", "Чехол-книжка для планшета", "tablets", 1990, 15,
     "Универсальный чехол-подставка для планшетов 10–11\"."),
]


class Command(BaseCommand):
    help = "Заполняет базу демонстрационными данными (категории, товары, пользователи)"

    def handle(self, *args, **options):
        # Категории
        category_by_slug = {}
        for name, slug in CATEGORIES:
            category, _ = Category.objects.update_or_create(
                slug=slug, defaults={"name": name}
            )
            category_by_slug[slug] = category

        # Товары
        for slug, name, cat_slug, price, stock, description in PRODUCTS:
            Product.objects.update_or_create(
                slug=slug,
                defaults={
                    "name": name,
                    "category": category_by_slug[cat_slug],
                    "price": Decimal(price),
                    "stock": stock,
                    "description": description,
                    "is_active": True,
                },
            )

        # Группа «Менеджеры»
        managers_group, _ = Group.objects.get_or_create(name="Менеджеры")

        # Демо-покупатель
        buyer, buyer_created = User.objects.get_or_create(
            username="buyer",
            defaults={
                "email": "buyer@example.com",
                "first_name": "Анна",
                "last_name": "Покупатель",
            },
        )
        if buyer_created:
            buyer.set_password("BuyerPass2026!")
            buyer.save()

        # Демо-менеджер
        manager, manager_created = User.objects.get_or_create(
            username="manager",
            defaults={
                "email": "manager@example.com",
                "first_name": "Михаил",
                "last_name": "Менеджеров",
            },
        )
        if manager_created:
            manager.set_password("ManagerPass2026!")
            manager.save()
        manager.groups.add(managers_group)

        # Суперпользователь (для admin panel)
        if not User.objects.filter(username="admin").exists():
            User.objects.create_superuser(
                "admin", "admin@example.com", "AdminPass2026!"
            )

        self.stdout.write(self.style.SUCCESS(
            f"Готово: {len(CATEGORIES)} категорий, {len(PRODUCTS)} товаров, "
            f"пользователи buyer / manager / admin"
        ))