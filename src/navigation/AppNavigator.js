import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';

import AuthScreen from '../screens/AuthScreen';
import DashboardScreen from '../screens/DashboardScreen';
import MonthlyReportScreen from '../screens/MonthlyReportScreen';
import ReportScreen from '../screens/ReportScreen';
import TableDetailScreen from '../screens/TableDetailScreen';
import ViewAttachment from '../screens/ViewAttachment';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const { user } = useContext(AuthContext);

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#fff' },
          headerTintColor: '#333',
          headerTitleStyle: { fontWeight: 'bold' },
          headerBackTitleVisible: false,
        }}
      >
        {user ? (
          <>
            <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false }} />
            <Stack.Screen name="TableDetail" component={TableDetailScreen} />
            <Stack.Screen name="Report" component={ReportScreen} options={{ title: 'Relatório Geral' }} />
            <Stack.Screen name="MonthlyReport" component={MonthlyReportScreen} options={{ title: 'Relatório Mensal' }} />

            <Stack.Screen
              name="ViewAttachment"
              component={ViewAttachment}
              options={{ presentation: 'modal', headerShown: false }}
            />
          </>
        ) : (
          <Stack.Screen
            name="Auth"
            component={AuthScreen}
            options={{ headerShown: false }}
          />

        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
