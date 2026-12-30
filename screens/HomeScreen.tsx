import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import HomestayCard from '../components/HomestayCard';
import { useBookings } from '../context/BookingContext';
import { useFavorites } from '../context/FavoritesContext';
import { fetchHomestays } from '../services/api';
import { colors, radius, space } from '../theme';
import type { Homestay, RootStackParamList } from '../types';
import { distanceKm, SCHOOL } from '../utils/distance';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

// Các chế độ lọc & sắp xếp nhanh ở Phần 2
type FilterMode = 'all' | 'favorite' | 'price' | 'distance';

const FILTER_CHIPS: { key: FilterMode; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'favorite', label: 'Yêu thích' },
  { key: 'price', label: 'Giá tăng dần' },
  { key: 'distance', label: 'Gần trường nhất' },
];

const HORIZONTAL_PADDING = 14;
const GRID_GAP = 12;

export default function HomeScreen({ navigation }: Props) {
  const { width: screenWidth } = useWindowDimensions();
  // Tính chiều rộng cố định mỗi thẻ để dòng cuối có 1 thẻ vẫn không bị kéo giãn
  const cardWidth = (screenWidth - HORIZONTAL_PADDING * 2 - GRID_GAP) / 2;

  const [homestays, setHomestays] = useState<Homestay[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');

  const { favoriteIds, isFavorite, toggleFavorite } = useFavorites();
  const { bookings } = useBookings();

  // Thêm nút "Lịch sử (X)" gọn trên header bên phải để mở HistoryScreen
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={() => navigation.navigate('History')}
          style={({ pressed }) => [
            styles.historyBtn,
            pressed && styles.historyBtnPressed,
          ]}
          hitSlop={6}
        >
          <Text style={styles.historyBtnText}>
            Lịch sử ({bookings.length})
          </Text>
        </Pressable>
      ),
    });
  }, [navigation, bookings.length]);

  // Gọi API giả lập để lấy danh sách homestay khi mở màn hình
  useEffect(() => {
    let mounted = true;

    async function loadData() {
      try {
        const data = await fetchHomestays();
        if (mounted) {
          setHomestays(data);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadData();
    return () => {
      mounted = false;
    };
  }, []);

  // Lọc theo từ khoá tìm kiếm, yêu thích và sắp xếp theo chip đang chọn
  const displayedHomestays = useMemo(() => {
    const keyword = searchText.trim().toLowerCase();

    let result = homestays.filter((item) =>
      item.name.toLowerCase().includes(keyword),
    );

    if (filterMode === 'favorite') {
      result = result.filter((item) => favoriteIds.includes(item.id));
    }

    // Sao chép mảng trước khi sort để không làm biến đổi dữ liệu gốc
    const sorted = [...result];
    if (filterMode === 'price') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (filterMode === 'distance') {
      sorted.sort((a, b) => distanceKm(SCHOOL, a) - distanceKm(SCHOOL, b));
    }

    return sorted;
  }, [homestays, searchText, favoriteIds, filterMode]);

  // Hiện vòng quay trong lúc chờ fetchHomestays()
  if (loading) {
    return (
      <View style={styles.centerBox}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Đang tải danh sách homestay...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Ô tìm kiếm theo tên (không phân biệt chữ hoa/thường) */}
      <View style={styles.searchWrapper}>
        <TextInput
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Tìm homestay theo tên..."
          placeholderTextColor={colors.textSecondary}
          style={styles.searchInput}
          returnKeyType="search"
        />
        {searchText.length > 0 ? (
          <Pressable
            onPress={() => setSearchText('')}
            style={styles.clearBtn}
            hitSlop={8}
          >
            <Text style={styles.clearBtnText}>×</Text>
          </Pressable>
        ) : null}
      </View>

      {/* Thanh chip lọc & sắp xếp cuộn ngang (thêm paddingRight tránh cắt chữ) */}
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {FILTER_CHIPS.map((chip) => {
            const active = filterMode === chip.key;
            return (
              <Pressable
                key={chip.key}
                onPress={() => setFilterMode(chip.key)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Danh sách homestay dạng lưới 2 cột kèm hiệu ứng stagger */}
      <FlatList
        data={displayedHomestays}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => (
          <HomestayCard
            homestay={item}
            index={index}
            width={cardWidth}
            isFavorite={isFavorite(item.id)}
            onPress={() => navigation.navigate('Detail', { homestay: item })}
            onLongPress={() => toggleFavorite(item.id)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>Không tìm thấy</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: space.md,
    gap: 12,
    backgroundColor: colors.bg,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: colors.bg,
  },
  loadingText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 15,
    color: colors.textPrimary,
  },
  clearBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    fontSize: 15,
    lineHeight: 17,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
    paddingRight: 20,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  chipTextActive: {
    color: colors.card,
  },
  columnWrapper: {
    gap: GRID_GAP,
  },
  listContent: {
    paddingBottom: space.xl,
  },
  emptyBox: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  historyBtn: {
    backgroundColor: colors.accent,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  historyBtnPressed: {
    opacity: 0.8,
  },
  historyBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
  },
});
