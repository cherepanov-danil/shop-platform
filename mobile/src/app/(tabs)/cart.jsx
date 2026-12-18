// src/app/(tabs)/cart.jsx
import { useRouter } from 'expo-router'
import { useState } from 'react'
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import Button from '../../components/Button.jsx'
import ProductImage from '../../components/ProductImage.jsx'
import ScreenMessage from '../../components/ScreenMessage.jsx'
import { useAuth } from '../../context/AuthContext.js'
import { useCart } from '../../context/CartContext.js'
import { colors, TOUCH_SIZE } from '../../theme.js'
import { formatPrice } from '../../utils/format.js'

export default function CartScreen() {
  const router = useRouter()
  const { user } = useAuth()
  const {
    lines,
    discount,
    finalTotal,
    appliedPromo,
    promoError,
    maxQuantity,
    changeQuantity,
    removeFromCart,
    clearCart,
    applyPromo,
    removePromo,
  } = useCart()
  const [promoInput, setPromoInput] = useState('')
  const [promoSubmitting, setPromoSubmitting] = useState(false)

  if (lines.length === 0) {
    return (
      <ScreenMessage
        text="Корзина пуста"
        actionTitle="Перейти в каталог"
        onAction={() => router.navigate('/')}
      />
    )
  }

  function confirmClear() {
    Alert.alert('Очистить корзину?', 'Все товары будут удалены из корзины.', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Очистить', style: 'destructive', onPress: clearCart },
    ])
  }

  function checkout() {
    if (user) {
      router.push('/checkout')
    } else {
      router.push({ pathname: '/login', params: { next: '/checkout' } })
    }
  }

  async function handleApplyPromo() {
    if (!promoInput.trim() || promoSubmitting) return
    setPromoSubmitting(true)
    await applyPromo(promoInput)
    setPromoSubmitting(false)
    setPromoInput('')
  }

  const promoBlock = appliedPromo ? (
    <View style={styles.promoApplied}>
      <Text style={styles.promoAppliedText}>
        Промокод {appliedPromo.code}: −{appliedPromo.discount_percent}% (−
        {formatPrice(discount)})
      </Text>
      <Pressable onPress={removePromo} hitSlop={8}>
        <Text style={styles.promoRemove}>Убрать</Text>
      </Pressable>
    </View>
  ) : (
    <View style={styles.promoRow}>
      <TextInput
        style={styles.promoInput}
        placeholder="Промокод"
        placeholderTextColor={colors.muted}
        autoCapitalize="characters"
        autoCorrect={false}
        value={promoInput}
        onChangeText={setPromoInput}
        returnKeyType="done"
        onSubmitEditing={handleApplyPromo}
      />
      <Button
        title={promoSubmitting ? '…' : 'Применить'}
        variant="secondary"
        onPress={handleApplyPromo}
        disabled={promoSubmitting || promoInput.trim() === ''}
      />
    </View>
  )

  return (
    <View style={styles.screen}>
      <FlatList
        data={lines}
        keyExtractor={(line) => String(line.productId)}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => (
          <View style={styles.line}>
            <ProductImage uri={item.product.image} size={56} />
            <View style={styles.info}>
              <Text style={styles.title} numberOfLines={2}>
                {item.product.title}
              </Text>
              <Text style={styles.price}>
                {formatPrice(item.product.price)} × {item.quantity} ={' '}
                {formatPrice(item.product.price * item.quantity)}
              </Text>
              <View style={styles.controls}>
                <RoundButton
                  icon="remove"
                  label="Уменьшить"
                  onPress={() => changeQuantity(item.productId, -1)}
                />
                <Text style={styles.quantity}>{item.quantity}</Text>
                <RoundButton
                  icon="add"
                  label="Увеличить"
                  disabled={item.quantity >= Math.min(item.product.stock, maxQuantity)}
                  onPress={() => changeQuantity(item.productId, 1)}
                />
                <RoundButton
                  icon="trash-outline"
                  label="Удалить"
                  onPress={() => removeFromCart(item.productId)}
                />
              </View>
            </View>
          </View>
        )}
        ListFooterComponent={
          <Pressable onPress={confirmClear} style={styles.clear}>
            <Text style={styles.clearText}>Очистить корзину</Text>
          </Pressable>
        }
      />
      <View style={styles.footer}>
        {promoBlock}
        {promoError && <Text style={styles.promoError}>{promoError}</Text>}
        {appliedPromo && (
          <Text style={styles.discount}>Скидка: {formatPrice(discount)}</Text>
        )}
        <Text style={styles.total}>Итого: {formatPrice(finalTotal)}</Text>
        <Button
          title={user ? 'Оформить заказ' : 'Войти и оформить'}
          onPress={checkout}
        />
      </View>
    </View>
  )
}

function RoundButton({ icon, label, onPress, disabled = false }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [
        styles.round,
        pressed && styles.roundPressed,
        disabled && styles.disabled,
      ]}
    >
      <Ionicons name={icon} size={20} color={colors.primary} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12 },
  line: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    backgroundColor: colors.card,
    borderRadius: 14,
  },
  info: { flex: 1, gap: 6 },
  title: { fontSize: 16, fontWeight: '600', color: colors.text },
  price: { fontSize: 14, color: colors.muted },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  quantity: { fontSize: 16, fontWeight: '600', minWidth: 24, textAlign: 'center' },
  round: {
    width: TOUCH_SIZE - 8,
    height: TOUCH_SIZE - 8,
    borderRadius: TOUCH_SIZE,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundPressed: { backgroundColor: colors.background },
  disabled: { opacity: 0.4 },
  clear: { alignSelf: 'center', padding: 12 },
  clearText: { color: colors.danger, fontSize: 15 },
  footer: {
    gap: 10,
    padding: 16,
    backgroundColor: colors.card,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  promoRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  promoInput: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.card,
    fontSize: 16,
    color: colors.text,
  },
  promoApplied: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#dafbe1',
  },
  promoAppliedText: { flex: 1, color: colors.success, fontSize: 14 },
  promoRemove: { color: colors.danger, fontSize: 14 },
  promoError: { color: colors.danger, fontSize: 13 },
  discount: { fontSize: 14, color: colors.success },
  total: { fontSize: 18, fontWeight: '700', color: colors.text },
})