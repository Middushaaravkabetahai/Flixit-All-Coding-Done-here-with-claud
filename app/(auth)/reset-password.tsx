import { useLinkingURL } from 'expo-linking';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { recoveryTokensFrom } from '../../src/lib/recoveryLink';
import { supabase } from '../../src/lib/supabase';

/**
 * Where the recovery link lands.
 *
 * The link carries tokens in its fragment. Supabase only reads those itself in a
 * browser, so on a phone we have to hand them over: that opens a temporary
 * session, which is what lets updateUser() work without the old password.
 */
export default function ResetPassword() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const url = useLinkingURL();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!url) return;
    const link = recoveryTokensFrom(url);
    if ('error' in link) {
      setError(link.error);
      return;
    }
    supabase.auth.setSession(link).then(({ error: sessionError }) => {
      if (sessionError) setError('That reset link has expired. Ask for a new one.');
      else setReady(true);
    });
  }, [url]);

  const tooShort = password.length > 0 && password.length < 8;
  const mismatch = confirm.length > 0 && password !== confirm;

  const handleUpdate = async () => {
    setError(null);
    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    router.replace('/');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose a new password</Text>
      <Text style={styles.subtitle}>At least 8 characters.</Text>

      <TextInput
        style={styles.input}
        placeholder="New password"
        secureTextEntry
        autoComplete="new-password"
        value={password}
        onChangeText={setPassword}
      />
      <TextInput
        style={styles.input}
        placeholder="Confirm new password"
        secureTextEntry
        autoComplete="new-password"
        value={confirm}
        onChangeText={setConfirm}
      />

      {tooShort && <Text style={styles.error}>Use at least 8 characters.</Text>}
      {mismatch && <Text style={styles.error}>Those don't match.</Text>}
      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable
        style={styles.button}
        onPress={handleUpdate}
        disabled={loading || !ready || password.length < 8 || password !== confirm}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Save new password</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, gap: 12 },
  title: { fontSize: 30, fontWeight: '700', textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 24 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#111',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  error: { color: '#d33', textAlign: 'center' },
});
