import { Feather } from '@expo/vector-icons';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const TableCard = ({ table, onAccess, onRename, onLongPress, onChangeIcon }) => {
  return (
    <TouchableOpacity onLongPress={onLongPress} onPress={onAccess} style={styles.card}>
      <View style={styles.cardHeader}>
        {table.icon ? (
          <Image source={{ uri: table.icon }} style={styles.iconImage} />
        ) : (
          <Feather name="folder" size={32} color="#007BFF" />
        )}
        <Text style={styles.cardTitle}>{table.name}</Text>
      </View>
      <View style={styles.buttonContainer}>
        <TouchableOpacity onPress={onChangeIcon} style={styles.actionButton}>
          <Feather name="image" size={20} color="#555" />
          <Text style={styles.buttonText}>Ícone</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onRename} style={styles.actionButton}>
          <Feather name="edit" size={20} color="#555" />
          <Text style={styles.buttonText}>Renomear</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onAccess} style={[styles.actionButton, styles.accessButton]}>
          <Feather name="arrow-right-circle" size={20} color="#fff" />
          <Text style={[styles.buttonText, { color: '#fff' }]}>Acessar</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  iconImage: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 15,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 5,
  },
  accessButton: {
    backgroundColor: '#007BFF',
  },
  buttonText: {
    marginLeft: 5,
    fontSize: 14,
    color: '#555',
  },
});

export default TableCard;
