import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlowButton } from '../components/GlowButton';
import { Card } from '../components/Card';
import { FadeInView } from '../components/FadeInView';
import { ScreenHeader } from '../components/ScreenHeader';
import { useAuth } from '../context/AuthContext';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Admin'>;

export function AdminScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const { user, logout } = useAuth();

  const onLogout = async () => {
    await logout();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <LinearGradient colors={['#030308', '#0e141c', '#050608']} style={styles.flex}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.xl },
        ]}
      >
        <FadeInView>
          <ScreenHeader title="Admin" subtitle="Session control" />
        </FadeInView>

        <FadeInView delay={80}>
          <Card>
            <Text style={styles.meta}>Signed in as</Text>
            <Text style={styles.email}>{user?.email}</Text>
            <Text style={styles.hint}>
              Use this area for future member management, plan audits, and analytics. Hook your API here.
            </Text>
          </Card>
        </FadeInView>

        <FadeInView delay={120}>
          <Card style={{ marginTop: spacing.lg }}>
            <Text style={styles.statTitle}>Quick checks</Text>
            <Text style={styles.statLine}>• Review generated plan quality in user accounts</Text>
            <Text style={styles.statLine}>• Monitor adherence from daily logs (future)</Text>
            <Text style={styles.statLine}>• Enforce deload weeks remotely (future)</Text>
          </Card>
        </FadeInView>

        <GlowButton title="LOG OUT" variant="outline" onPress={onLogout} style={{ marginTop: spacing.xl }} />
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: spacing.lg },
  meta: { color: colors.textMuted, fontWeight: '700' },
  email: { color: colors.text, fontSize: 18, fontWeight: '900', marginTop: 4 },
  hint: { color: colors.textDim, marginTop: spacing.md, lineHeight: 20, fontWeight: '600' },
  statTitle: { color: colors.text, fontWeight: '900', marginBottom: spacing.sm, fontSize: 16 },
  statLine: { color: colors.textMuted, marginBottom: 6, fontWeight: '600', lineHeight: 20 },
});
