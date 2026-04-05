import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlowButton } from '../components/GlowButton';
import { InputField } from '../components/InputField';
import { FadeInView } from '../components/FadeInView';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { colors } from '../theme/colors';
import { radii, spacing } from '../theme/spacing';
import type { UserRole } from '../types/questionnaire';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Login'>;

export function LoginScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const { login } = useAuth();
  const { questionnaireComplete } = useApp();
  const [role, setRole] = useState<UserRole>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const goAfterLogin = (r: UserRole) => {
    if (r === 'admin') {
      navigation.reset({ index: 0, routes: [{ name: 'Admin' }] });
      return;
    }
    navigation.reset({
      index: 0,
      routes: [{ name: questionnaireComplete ? 'Main' : 'Questionnaire' }],
    });
  };

  const onLogin = async () => {
    setBusy(true);
    try {
      const ok = await login(email, password, role);
      if (!ok) {
        Alert.alert('Sign in failed', 'Check email, password, and selected role.');
        return;
      }
      goAfterLogin(role);
    } finally {
      setBusy(false);
    }
  };

  /** User: jump straight to questionnaire (still requires valid user login). */
  const onLoginToQuestions = async () => {
    if (role !== 'user') {
      Alert.alert('Use user role', 'Switch to User to open the questionnaire.');
      return;
    }
    setBusy(true);
    try {
      const ok = await login(email, password, 'user');
      if (!ok) {
        Alert.alert('Sign in failed', 'Use user@fitclub.com / user123');
        return;
      }
      navigation.reset({ index: 0, routes: [{ name: 'Questionnaire' }] });
    } finally {
      setBusy(false);
    }
  };

  return (
    <LinearGradient colors={['#010203', '#0a1218', '#050608']} style={styles.flex}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: insets.top + spacing.xxl, paddingBottom: insets.bottom + spacing.xl },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <FadeInView>
            <Text style={styles.brand}>FITCLUB</Text>
            <Text style={styles.title}>Sign in</Text>
            <Text style={styles.sub}>User builds plans. Admin oversees sessions.</Text>

            <View style={styles.segment}>
              {(['user', 'admin'] as const).map((r) => (
                <TouchableOpacity
                  key={r}
                  onPress={() => setRole(r)}
                  style={[styles.segBtn, role === r && styles.segBtnOn]}
                >
                  <Text style={[styles.segTxt, role === r && styles.segTxtOn]}>
                    {r === 'user' ? 'User' : 'Admin'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <InputField
              label="Email"
              icon="mail-outline"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              placeholder={role === 'admin' ? 'admin@fitclub.com' : 'user@fitclub.com'}
            />
            <InputField
              label="Password"
              icon="lock-closed-outline"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
            />

            <Text style={styles.demo}>
              Demo — User: user@fitclub.com / user123 · Admin: admin@fitclub.com / admin123
            </Text>

            <GlowButton title={busy ? 'PLEASE WAIT…' : 'LOG IN'} onPress={onLogin} disabled={busy} />

            {role === 'user' ? (
              <GlowButton
                title="LOG IN & OPEN QUESTIONNAIRE"
                variant="outline"
                onPress={onLoginToQuestions}
                disabled={busy}
                style={styles.second}
              />
            ) : null}
          </FadeInView>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: spacing.lg },
  brand: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 5,
    marginBottom: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -1,
  },
  sub: { color: colors.textMuted, marginTop: spacing.sm, marginBottom: spacing.xl, fontWeight: '600' },
  segment: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  segBtn: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  segBtnOn: {
    borderColor: colors.borderGlow,
    backgroundColor: colors.primaryDim,
  },
  segTxt: { color: colors.textMuted, fontWeight: '800' },
  segTxtOn: { color: colors.primary },
  demo: {
    color: colors.textDim,
    fontSize: 11,
    lineHeight: 16,
    marginBottom: spacing.lg,
    fontWeight: '600',
  },
  second: { marginTop: spacing.md },
});
