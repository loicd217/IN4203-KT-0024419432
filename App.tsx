import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { BookingProvider } from './context/BookingContext';
import { FavoritesProvider } from './context/FavoritesContext';
import BookingScreen from './screens/BookingScreen';
import DetailScreen from './screens/DetailScreen';
import HistoryScreen from './screens/HistoryScreen';
import HomeScreen from './screens/HomeScreen';
import { colors } from './theme';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

// Nền header xanh da trời kèm đường kẻ nhấn màu vàng dày 3px ở cạnh dưới
function AccentHeaderBackground() {
  return <View style={styles.headerBackground} />;
}

export default function App() {
  return (
    <FavoritesProvider>
      <BookingProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{
              headerBackground: () => <AccentHeaderBackground />,
              headerShadowVisible: false,
              headerTintColor: colors.card,
              headerTitleStyle: { fontWeight: '700' },
              contentStyle: { backgroundColor: colors.bg },
              animation: 'slide_from_right',
            }}
          >
            {/* Màn hình danh sách homestay */}
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ title: 'Homestay - 0024419432' }}
            />
            {/* Màn hình chi tiết ẩn header mặc định để hiện ảnh Hero tràn viền */}
            <Stack.Screen
              name="Detail"
              component={DetailScreen}
              options={{ headerShown: false, animation: 'slide_from_right' }}
            />
            {/* Màn hình đặt phòng với tiêu đề chứa tên homestay */}
            <Stack.Screen
              name="Booking"
              component={BookingScreen}
              options={({ route }) => ({
                title: `Đặt phòng - ${route.params.homestay.name}`,
                animation: 'slide_from_right',
              })}
            />
            {/* Màn hình lịch sử đặt phòng */}
            <Stack.Screen
              name="History"
              component={HistoryScreen}
              options={{
                title: 'Lịch sử đặt phòng',
                animation: 'slide_from_right',
              }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </BookingProvider>
    </FavoritesProvider>
  );
}

const styles = StyleSheet.create({
  headerBackground: {
    flex: 1,
    backgroundColor: colors.primary,
    borderBottomWidth: 3,
    borderBottomColor: colors.accent,
  },
});
