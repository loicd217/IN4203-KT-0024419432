import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatPrice } from '../components/HomestayCard';
import { useFavorites } from '../context/FavoritesContext';
import { colors, radius, space } from '../theme';
import type { RootStackParamList } from '../types';
import { distanceKm, SCHOOL } from '../utils/distance';
import { getHomestayImage } from '../utils/homestayImages';

type Props = NativeStackScreenProps<RootStackParamList, 'Detail'>;

export default function DetailScreen({ route, navigation }: Props) {
  const { homestay } = route.params;
  const insets = useSafeAreaInsets();
  const { isFavorite, toggleFavorite } = useFavorites();

  const liked = isFavorite(homestay.id);
  const imageUri = getHomestayImage(homestay.id);

  // Tính khoảng cách từ Trường đến homestay, làm tròn 1 chữ số thập phân
  const distanceText = distanceKm(SCHOOL, homestay).toFixed(1);

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Ảnh nền Hero tràn viền kèm 2 nút tròn nổi */}
        <View style={styles.heroContainer}>
          <Image
            source={{ uri: imageUri }}
            style={styles.heroImage}
            resizeMode="cover"
          />

          <View
            style={[styles.heroControls, { top: Math.max(insets.top, 12) + 8 }]}
          >
            <Pressable
              onPress={() => navigation.goBack()}
              style={({ pressed }) => [
                styles.circleButton,
                pressed && styles.buttonPressed,
              ]}
              hitSlop={6}
            >
              <Text style={styles.backIcon}>‹</Text>
            </Pressable>

            <Pressable
              onPress={() => toggleFavorite(homestay.id)}
              style={({ pressed }) => [
                styles.circleButton,
                pressed && styles.buttonPressed,
              ]}
              hitSlop={6}
            >
              <Text style={[styles.heartIcon, liked && styles.heartActive]}>
                {liked ? '♥' : '♡'}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Nội dung chính gồm 2 card tách biệt rõ ràng */}
        <View style={styles.body}>
          {/* Card 1: Tiêu đề chồng nhẹ lên cạnh dưới ảnh Hero */}
          <View style={styles.titleCard}>
            <View style={styles.titleRow}>
              <Image
                source={{ uri: imageUri }}
                style={styles.thumbnail}
                resizeMode="cover"
              />
              <View style={styles.titleInfo}>
                <Text style={styles.name}>{homestay.name}</Text>
                <Text style={styles.area}>{homestay.area}</Text>
              </View>
            </View>

            {/* Badge khoảng cách nền vàng chữ đen */}
            <View style={styles.distanceBadge}>
              <Text style={styles.distanceText}>
                📍 Cách trường {distanceText} km
              </Text>
            </View>
          </View>

          {/* Card 2: Giá thuê và Mô tả tách biệt */}
          <View style={styles.infoCard}>
            <View style={styles.priceSection}>
              <Text style={styles.sectionLabel}>Giá thuê</Text>
              <View style={styles.priceRow}>
                <Text style={styles.price}>{formatPrice(homestay.price)}</Text>
                <Text style={styles.perNight}> / đêm</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.descSection}>
              <Text style={styles.sectionLabel}>Mô tả</Text>
              <Text style={styles.desc}>{homestay.desc}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Nút ĐẶT PHÒNG ghim ở đáy màn hình kèm viền nhấn vàng 4px */}
      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 12) + 4 },
        ]}
      >
        <Pressable
          onPress={() => navigation.navigate('Booking', { homestay })}
          style={({ pressed }) => [
            styles.bookButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.bookButtonText}>ĐẶT PHÒNG</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  heroContainer: {
    width: '100%',
    height: 250,
    backgroundColor: colors.border,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: 250,
  },
  heroControls: {
    position: 'absolute',
    left: space.lg,
    right: space.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  circleButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
    elevation: 3,
  },
  backIcon: {
    fontSize: 28,
    lineHeight: 30,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: -2,
  },
  heartIcon: {
    fontSize: 20,
    color: colors.textPrimary,
  },
  heartActive: {
    color: colors.heart,
  },
  body: {
    paddingHorizontal: space.lg,
  },
  titleCard: {
    marginTop: -24,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: colors.border,
  },
  titleInfo: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  area: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  distanceBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  distanceText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  infoCard: {
    marginTop: 12,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  priceSection: {
    gap: 4,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  price: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.price,
  },
  perNight: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  descSection: {
    gap: 6,
  },
  desc: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  footer: {
    paddingHorizontal: space.lg,
    paddingTop: 12,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  bookButton: {
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.input,
    borderBottomWidth: 4,
    borderBottomColor: colors.accent,
    paddingVertical: 14,
    alignItems: 'center',
  },
  bookButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.card,
    letterSpacing: 0.6,
  },
  buttonPressed: {
    opacity: 0.85,
  },
});
