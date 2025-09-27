import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useContext, useState } from 'react';
import { ActivityIndicator, Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BarChart } from 'react-native-chart-kit';

import { AuthContext } from '../contexts/AuthContext';
import { ThemeContext } from '../contexts/ThemeContext';
import { getTables } from '../services/StorageService';

const screenWidth = Dimensions.get('window').width;

const MonthlyReportScreen = () => {
  const { user } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
  const [monthlyData, setMonthlyData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const processData = useCallback(async () => {
    if (!user?.username) return;
    setIsLoading(true);

    const months = [];
    const date = new Date();
    date.setDate(1);

    for (let i = 0; i < 12; i++) {
      const monthName = date.toLocaleString('pt-BR', { month: 'long' });
      const year = date.getFullYear();
      months.push({
        id: `${year}-${date.getMonth()}`,
        label: `${monthName.charAt(0).toUpperCase() + monthName.slice(1)}/${year}`,
        totalDebts: 0,
        totalCredits: 0,
      });
      date.setMonth(date.getMonth() - 1);
    }

    const allTables = await getTables(user.username);
    allTables.forEach(table => {
      table.items.forEach(item => {
        if (item.settled) {
          const itemDate = new Date(item.settledAt);
          const itemMonthId = `${itemDate.getFullYear()}-${itemDate.getMonth()}`;
          
          const monthIndex = months.findIndex(m => m.id === itemMonthId);
          if (monthIndex > -1) {
            if (item.type === 'debt') {
              months[monthIndex].totalDebts += item.value;
            } else {
              months[monthIndex].totalCredits += item.value;
            }
          }
        }
      });
    });

    setMonthlyData(months);
    setIsLoading(false);
  }, [user]);

  useFocusEffect(useCallback(() => { processData(); }, [processData]));

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 2,
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
  };

  if (isLoading) {
    return <View style={[styles.container, styles.center, { backgroundColor: theme.backgroundColor }]}><ActivityIndicator size="large" color="#007BFF" /></View>;
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
      <Text style={styles.title}>Itens Quitados (Últimos 12 Meses)</Text>
      {monthlyData.map(month => (
        <View key={month.id} style={styles.chartContainer}>
          <Text style={styles.chartTitle}>{month.label}</Text>
          {(month.totalDebts > 0 || month.totalCredits > 0) ? (
            <BarChart
              data={{
                labels: ['Dívidas Pagas', 'Valores Recebidos'],
                datasets: [{
                  data: [month.totalDebts, month.totalCredits],
                  colors: [(opacity = 1) => `#dc3545`, (opacity = 1) => `#28a745`]
                }]
              }}
              width={screenWidth - 40}
              height={220}
              yAxisLabel="R$"
              chartConfig={chartConfig}
              withCustomBarColorFromData={true}
              flatColor={true}
              fromZero={true}
              showValuesOnTopOfBars={true}
            />
          ) : (
            <View style={styles.noDataContainer}>
              <Text style={styles.noDataText}>Nenhuma movimentação neste mês.</Text>
            </View>
          )}
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginVertical: 20, color: '#333' },
  chartContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 5,
    alignItems: 'center',
    elevation: 3,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  noDataContainer: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 14,
    color: '#888',
  },
});

export default MonthlyReportScreen;
