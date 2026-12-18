// src/components/BiometricLockScreen.jsx
import { StyleSheet, Text, View } from 'react-native'
import Button from './Button.jsx'
import { useAuth } from '../context/AuthContext.js'
import { colors } from '../theme.js'

export default function BiometricLockScreen() {
  const { unlockBiometric, logout } = useAuth()
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Приложение заблокировано</Text>
      <Text style={styles.text}>
        Подтвердите личность, чтобы продолжить
      </Text>
      <Button title="Войти по отпечатку или лицу" onPress={unlockBiometric} />
      <Button title="Выйти" variant="secondary" onPress={logout} />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    padding: 24,
    backgroundColor: colors.background,
  },
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  text: { fontSize: 15, color: colors.muted, textAlign: 'center' },
})