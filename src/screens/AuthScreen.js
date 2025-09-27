import { useContext, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { AuthContext } from '../contexts/AuthContext';
import { ThemeContext } from '../contexts/ThemeContext';
import { validateName, validatePassword, validateUsername } from '../utils/validators';

const AuthScreen = () => {
  const { theme } = useContext(ThemeContext);
  const { register, login } = useContext(AuthContext);

  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleAuthAction = async () => {
    if (isRegistering) {
      if (!validateName(name)) {
        Alert.alert("Erro", "O campo 'Nome' é obrigatório.");
        return;
      }
      if (!validateUsername(username)) {
        Alert.alert("Erro", "O campo 'Usuário' deve conter apenas letras e números.");
        return;
      }
      if (!validatePassword(password)) {
        Alert.alert("Erro", "A senha deve ter no mínimo 6 caracteres, com pelo menos uma letra e um número.");
        return;
      }

      const result = await register(name, username, password);
      if (result.success) {
        Alert.alert("Sucesso!", `Seja bem-vindo(a), ${result.data.name}!`);
      } else {
        Alert.alert("Erro no Cadastro", result.message);
      }
    } else {
      const result = await login(username, password);
      if (!result.success) {
        Alert.alert("Erro no Login", result.message);
      }
    }
  };

  const toggleMode = () => {
    setIsRegistering(!isRegistering);
    setName('');
    setUsername('');
    setPassword('');
  };

  return (
    <>
      <View style={{ height: 50, backgroundColor: '#fff', width: '100%' }} />
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: '#fff' }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            backgroundColor: '#fff',
          }}
        >
          <View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
            <Image
              source={require('../../assets/images/mascote.png')}
              style={styles.mascote}
              resizeMode="contain"
            />
            <Text style={styles.appName}>Acerto de Contas</Text>

            <View style={styles.formContainer}>
              {isRegistering && (
                <TextInput
                  style={styles.input}
                  placeholder="Nome Completo"
                  value={name}
                  onChangeText={setName}
                  placeholderTextColor="#666"
                />
              )}
              <TextInput
                style={styles.input}
                placeholder="Usuário"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                placeholderTextColor="#666"
              />
              <TextInput
                style={styles.input}
                placeholder="Senha"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholderTextColor="#666"
              />

              <TouchableOpacity style={styles.button} onPress={handleAuthAction}>
                <Text style={styles.buttonText}>
                  {isRegistering ? 'Cadastrar' : 'Entrar'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={toggleMode}>
                <Text style={styles.toggleText}>
                  {isRegistering ? 'Já tem uma conta? Faça Login' : 'Não tem uma conta? Cadastre-se'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <View style={styles.footer}>
        <Text style={{ color: '#000', fontSize: 14 }}>
          Desenvolvido por AntonniF
        </Text>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: 20,
  },
  mascote: {
    width: 350,
    height: 250,
    marginBottom: 20,
    marginTop: 50,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 30,
  },
  formContainer: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    padding: 20,
    borderRadius: 10,
  },
  input: {
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  button: {
    backgroundColor: '#007BFF',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  toggleText: {
    marginTop: 20,
    color: '#007BFF',
    textAlign: 'center',
    fontWeight: '600',
  },
  footer: {
    marginTop: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default AuthScreen;
