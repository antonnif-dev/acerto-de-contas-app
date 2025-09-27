import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const CustomDateTimePicker = ({ visible, onClose, onConfirm, initialDate }) => {
  const [date, setDate] = useState(initialDate || new Date());

  const changeMonth = (amount) => {
    const newDate = new Date(date);
    newDate.setMonth(newDate.getMonth() + amount);
    setDate(newDate);
  };

  const changeHour = (amount) => {
    const newDate = new Date(date);
    newDate.setHours(newDate.getHours() + amount);
    setDate(newDate);
  };
  
  const changeMinute = (amount) => {
    const newDate = new Date(date);
    newDate.setMinutes(newDate.getMinutes() + amount);
    setDate(newDate);
  };

  const monthYear = date.toLocaleString('pt-BR', { month: 'long', year: 'numeric' });
  const time = date.toLocaleString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  return (
    <Modal visible={visible} transparent={true} animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalContainer}>
        <View style={styles.modalView}>
          <Text style={styles.title}>Selecione a Data e Hora</Text>
          
          <View style={styles.selectorRow}>
            <TouchableOpacity onPress={() => changeMonth(-1)}><Feather name="chevron-left" size={24} color="#007BFF" /></TouchableOpacity>
            <Text style={styles.selectorText}>{monthYear.charAt(0).toUpperCase() + monthYear.slice(1)}</Text>
            <TouchableOpacity onPress={() => changeMonth(1)}><Feather name="chevron-right" size={24} color="#007BFF" /></TouchableOpacity>
          </View>

          <View style={styles.selectorRow}>
            <TouchableOpacity onPress={() => changeHour(-1)}><Feather name="chevron-left" size={24} color="#007BFF" /></TouchableOpacity>
            <Text style={styles.selectorText}>Hora: {time.split(':')[0]}</Text>
            <TouchableOpacity onPress={() => changeHour(1)}><Feather name="chevron-right" size={24} color="#007BFF" /></TouchableOpacity>
          </View>

          <View style={styles.selectorRow}>
            <TouchableOpacity onPress={() => changeMinute(-1)}><Feather name="chevron-left" size={24} color="#007BFF" /></TouchableOpacity>
            <Text style={styles.selectorText}>Minuto: {time.split(':')[1]}</Text>
            <TouchableOpacity onPress={() => changeMinute(1)}><Feather name="chevron-right" size={24} color="#007BFF" /></TouchableOpacity>
          </View>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={onClose}><Text style={styles.buttonText}>Cancelar</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.confirmButton]} onPress={() => onConfirm(date)}><Text style={styles.buttonText}>Confirmar</Text></TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalView: { width: '90%', backgroundColor: 'white', borderRadius: 20, padding: 25, alignItems: 'center', elevation: 5 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
  selectorRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', paddingVertical: 10, marginBottom: 10, backgroundColor: '#f1f1f1', borderRadius: 8 },
  selectorText: { fontSize: 18, fontWeight: '500' },
  buttonContainer: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 20 },
  button: { flex: 1, padding: 15, borderRadius: 8, alignItems: 'center', marginHorizontal: 5 },
  cancelButton: { backgroundColor: '#6c757d' },
  confirmButton: { backgroundColor: '#007BFF' },
  buttonText: { color: 'white', fontWeight: 'bold' },
});

export default CustomDateTimePicker;
