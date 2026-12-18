// src/storage/promo.js
import AsyncStorage from '@react-native-async-storage/async-storage'

const PROMO_KEY = 'shop.promo'

export async function loadPromo() {
  try {
    const saved = await AsyncStorage.getItem(PROMO_KEY)
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

export async function savePromo(promo) {
  try {
    if (promo === null) {
      await AsyncStorage.removeItem(PROMO_KEY)
    } else {
      await AsyncStorage.setItem(PROMO_KEY, JSON.stringify(promo))
    }
  } catch {
    // хранилище недоступно — промокод просто не переживёт перезапуск
  }
}