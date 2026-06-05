import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Image, 
  ActivityIndicator, 
  Alert, 
  ImageBackground, 
  Dimensions,
  StyleSheet
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NavigationProps } from '../navigation/typesNavigation';
import { COLORS } from '../styles/appStyles';

import { auth, WEB_CLIENT_ID, REDIRECT_URI } from '../config/firebase';
import * as Google from 'expo-auth-session/providers/google';
import { signInWithCredential, GoogleAuthProvider } from 'firebase/auth';

const { width, height } = Dimensions.get('window');
const fondoLogin = require('../../assets/imagen_login.png');

export default function LoginScreen() {
  const navigation = useNavigation<NavigationProps>();
  const [isLoading, setIsLoading] = useState(false);

  // ✅ CONFIGURACIÓN CORREGIDA, SIN ERRORES
  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: WEB_CLIENT_ID,
    redirectUri: REDIRECT_URI,
    scopes: ['openid', 'profile', 'email']
  });

  // ✅ FUNCIÓN DE INICIO DE SESIÓN ARREGLADA
  const handleGoogleLogin = async () => {
    if (!request) return;
    setIsLoading(true);

    try {
      const resultado = await promptAsync();

      if (resultado?.type === 'success' && resultado.authentication?.accessToken) {
        // Credenciales para Firebase
        const credenciales = GoogleAuthProvider.credential(
          null,
          resultado.authentication.accessToken
        );

        // Iniciamos sesión
        const usuario = await signInWithCredential(auth, credenciales);

        Alert.alert(
          '✅ ¡Bienvenido!',
          `Hola ${usuario.user.displayName || 'Usuario'}\n📧 ${usuario.user.email || ''}`,
          [{ text: 'Ingresar', onPress: () => navigation.replace('Home') }]
        );
      } 
      else if (resultado?.type === 'cancel') {
        Alert.alert('❌ Cancelado', 'Has cerrado la ventana.');
      }
      else {
        Alert.alert('❌ Error', 'No se pudo iniciar sesión.');
      }
    } catch (error) {
      console.error("❌ ERROR:", error);
      Alert.alert('❌ Error', 'Revisa que Google esté activado en Firebase.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestLogin = () => {
    navigation.replace('Home');
  };

  return (
    <ImageBackground
      source={fondoLogin}
      style={{ flex: 1, width: width, height: height }}
      resizeMode="cover"
    >
      <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.4)' }}>
        <SafeAreaView style={{ flex: 1 }}>
          <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 32 }}>
            <View style={{ gap: 14 }}>
              
              <TouchableOpacity 
                style={estilos.botonGoogle}
                onPress={handleGoogleLogin}
                disabled={isLoading || !request}
              >
                {isLoading ? (
                  <ActivityIndicator color={COLORS.primary} />
                ) : (
                  <>
                    <Image 
                      source={{ uri: 'https://cdn-icons-png.flaticon.com/512/2991/2991148.png' }} 
                      style={{ width: 22, height: 22 }}
                    />
                    <Text style={estilos.textoGoogle}>Continuar con Google</Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity 
                style={estilos.botonInvitado}
                onPress={handleGuestLogin}
              >
                <Text style={estilos.textoInvitado}>Entrar como invitado</Text>
              </TouchableOpacity>

              <TouchableOpacity style={{ marginTop: 20, alignItems: 'center' }}>
                <Text style={{ textAlign: 'center', color: 'rgba(255, 255, 255, 0.8)', fontSize: 14, fontWeight: '500' }}>
                  ¿Necesitas ayuda? <Text style={{ color: '#FFB347', fontWeight: '600' }}>Contáctanos</Text>
                </Text>
              </TouchableOpacity>

            </View>
          </View>
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const estilos = StyleSheet.create({
  botonGoogle: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  textoGoogle: {
    color: '#333333',
    fontSize: 16,
    fontWeight: '600',
  },
  botonInvitado: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  textoInvitado: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});