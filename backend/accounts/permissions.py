from rest_framework.permissions import BasePermission


class IsManager(BasePermission):
    """Доступ только для группы «Менеджеры» и администраторов."""

    def has_permission(self, request, view):
        user = request.user
        return user.is_authenticated and (
            user.is_superuser or user.groups.filter(name="Менеджеры").exists()
        )