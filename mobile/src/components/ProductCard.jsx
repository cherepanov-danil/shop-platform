// src/components/ProductCard.jsx
import { Pressable, StyleSheet, Text, View } from 'react-native'
import ProductImage from './ProductImage.jsx'
import { colors } from '../theme.js'
import { formatPrice } from '../utils/format.js'

function ProductCard({ product, quantity, onPress }) {
  const available = product.stock - quantity
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <ProductImage uri={product.image} size={80} />
      <View style={styles.info}>
        <Text style={styles.category}>{product.category}</Text>
        <Text style={styles.title} numberOfLines={2}>
          {product.title}
        </Text>
        <Text style={styles.price}>{formatPrice(product.price)}</Text>
        <Text style={[styles.stock, product.stock === 0 && styles.out]}>
          {product.stock === 0 ? 'Нет в наличии' : `Осталось: ${available} шт.`}
        </Text>
        {quantity > 0 && <Text style={styles.inCart}>В корзине: {quantity}</Text>}
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.7 },
  info: { flex: 1, gap: 2 },
  category: { fontSize: 12, color: colors.muted },
  title: { fontSize: 16, fontWeight: '600', color: colors.text },
  price: { fontSize: 18, fontWeight: '700', color: colors.text, marginTop: 2 },
  stock: { fontSize: 13, color: colors.muted },
  out: { color: colors.danger },
  inCart: { fontSize: 13, color: colors.primary, fontWeight: '600' },
})

export default ProductCard