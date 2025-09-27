import { Feather } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const ViewAttachment = ({ route, navigation }) => {
  const { uri } = route.params;
  const [loading, setLoading] = useState(true);
  const [isImage, setIsImage] = useState(true);

  useEffect(() => {
    const lowerUri = uri.toLowerCase();
    if (lowerUri.endsWith('.pdf')) {
      setIsImage(false);
    } else {
      setIsImage(true);
    }
  }, [uri]);

  const openExternally = async () => {
    try {
      const supported = await Linking.canOpenURL(uri);
      if (supported) {
        await Linking.openURL(uri);
      } else {
        Alert.alert("Erro", "Não foi possível abrir o anexo.");
      }
    } catch (error) {
      Alert.alert("Erro", "Falha ao abrir o anexo.");
    }
  };

  return (
    <Modal
      visible={true}
      animationType="slide"
      onRequestClose={() => navigation.goBack()}
      transparent={false}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Feather name="x" size={28} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerText}>Anexo</Text>
          <View style={{ width: 28 }} />
        </View>

        <View style={styles.content}>
          {loading && <ActivityIndicator size="large" color="#007BFF" style={{ marginBottom: 20 }} />}

          {isImage ? (
            <Image
              source={{ uri }}
              style={styles.image}
              resizeMode="contain"
              onLoadEnd={() => setLoading(false)}
              onError={() => {
                setLoading(false);
                Alert.alert("Erro", "Não foi possível carregar a imagem.");
              }}
            />
          ) : (
            <View style={styles.pdfPlaceholder}>
              <Feather name="file-text" size={48} color="#666" />
              <Text style={styles.pdfText}>Este é um arquivo PDF.</Text>
              <TouchableOpacity style={styles.openButton} onPress={openExternally}>
                <Text style={styles.openButtonText}>Abrir com outro app</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    marginTop: Platform.OS === 'android' ? 50 : 70,
    paddingHorizontal: 20,
    paddingBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '80%',
  },
  pdfPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pdfText: {
    fontSize: 16,
    color: '#555',
    marginTop: 10,
  },
  openButton: {
    marginTop: 15,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#007BFF',
    borderRadius: 8,
  },
  openButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default ViewAttachment;
