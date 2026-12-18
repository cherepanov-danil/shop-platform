// src/components/ProductImage.jsx
import Ionicons from '@expo/vector-icons/Ionicons'
import { Image } from 'expo-image'
import { StyleSheet, View } from 'react-native'
import { mediaUrl } from '../api.js'
import { colors } from '../theme.js'

function ProductImage({ uri, size = 56 }) {
  const url = mediaUrl(uri)
  const box = { width: size, height: size }
  if (!url) {
    return (
      <View style={[styles.placeholder, box]}>
        <Ionicons name="cube-outline" size={size * 0.4} color={colors.muted} />
      </View>
    )
  }
  return (
    <Image
      source={url}
      style={[styles.image, box]}
      contentFit="cover"
      transition={200}
      cachePolicy="memory-disk"
    />
  )
}

const styles = StyleSheet.create({
  placeholder: {
    borderRadius: 12,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { borderRadius: 12, backgroundColor: colors.background },
})

export default ProductImage