import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { formatPrice } from '../components/HomestayCard';
import { useBookings, type BookingRecord } from '../context/BookingContext';
import { colors, radius, space } from '../theme';
import type { RootStackParamList } from '../types';
import { getHomestayImage } from '../utils/homestayImages';

type Props = NativeStackScreenProps<RootStackParamList, 'History'>;

function BookingHistoryCard({
  item,
  onCancel,
}: {
  item: BookingRecord;
  onCancel: (item: BookingRecord) => void;
}) {
  const isConfirmed = item.status === 'Đã xác nhận';

  return (
    <View style={styles.card}>
      {/* Hàng đầu: ảnh thumbnail + tên homestay + badge trạng thái */}
      <View style={styles.topRow}>
        <Image
          source={{ uri: getHomestayImage(item.homestayId) }}
          style={styles.thumbnail}
          resizeMode="cover"
        />
        <View style={styles.titleBlock}>
          <Text style={styles.homestayName} numberOfLines={1}>
            {item.homestayName}
          </Text>
          <Text style={styles.homestayArea} numberOfLines={1}>
            {item.homestayArea}
          </Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            isConfirmed ? styles.statusConfirmedBg : styles.statusCancelledBg,
          ]}
        >
          <Text
            style={[
              styles.statusText,
              isConfirmed
                ? styles.statusConfirmedText
                : styles.statusCancelledText,
            ]}
          >
            {item.status}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Thông tin người đặt và thời gian lưu trú */}
      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Người đặt</Text>
          <Text style={styles.detailValue}>{item.customerName}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>SĐT</Text>
          <Text style={styles.detailValue}>{item.phone}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Nhận phòng</Text>
          <Text style={styles.detailValue}>{item.checkInText}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Trả phòng</Text>
          <Text style={styles.detailValue}>{item.checkOutText}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Số đêm</Text>
          <Text style={styles.detailValue}>{item.nights} đêm</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Ăn sáng</Text>
          <Text style={styles.detailValue}>
            {item.hasBreakfast ? 'Có' : 'Không'}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Hàng cuối: thời gian đặt, tổng tiền và nút Huỷ phòng (khi đang xác nhận) */}
      <View style={styles.footerBlock}>
        <View style={styles.footerRow}>
          <Text style={styles.createdAt}>Đặt lúc {item.createdAt}</Text>
          <Text style={styles.totalPrice}>{formatPrice(item.totalPrice)}</Text>
        </View>

        {isConfirmed ? (
          <View style={styles.cancelRow}>
            <Pressable
              onPress={() => onCancel(item)}
              style={({ pressed }) => [
                styles.cancelBtn,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.cancelBtnText}>Huỷ phòng</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );
}

export default function HistoryScreen({ navigation }: Props) {
  const { bookings, cancelBooking } = useBookings();

  // Hiện hộp thoại xác nhận trước khi huỷ đơn đặt phòng
  function handleCancelPress(item: BookingRecord) {
    Alert.alert(
      'Xác nhận huỷ phòng',
      `Bạn có chắc muốn huỷ đơn đặt tại ${item.homestayName} không?`,
      [
        { text: 'Không', style: 'cancel' },
        {
          text: 'Đồng ý huỷ',
          style: 'destructive',
          onPress: () => cancelBooking(item.id),
        },
      ],
    );
  }

  // Trạng thái rỗng khi chưa có đơn đặt phòng nào
  if (bookings.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>Chưa có đơn đặt phòng nào</Text>
        <Pressable
          onPress={() => navigation.navigate('Home')}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.backButtonText}>Quay lại danh sách</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <FlatList
      data={bookings}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => (
        <BookingHistoryCard item={item} onCancel={handleCancelPress} />
      )}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: space.md,
    gap: 12,
    backgroundColor: colors.bg,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: space.md,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  thumbnail: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
    backgroundColor: colors.border,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  homestayName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  homestayArea: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  statusConfirmedBg: {
    backgroundColor: '#DCFCE7',
  },
  statusCancelledBg: {
    backgroundColor: '#FEE2E2',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statusConfirmedText: {
    color: '#15803D',
  },
  statusCancelledText: {
    color: '#DC2626',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  details: {
    gap: 6,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  detailLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  detailValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  footerBlock: {
    gap: 8,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cancelRow: {
    alignItems: 'flex-end',
  },
  cancelBtn: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.heart,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  cancelBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.heart,
  },
  createdAt: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  totalPrice: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.price,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
    gap: 16,
    backgroundColor: colors.bg,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  backButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: radius.input,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.card,
  },
  buttonPressed: {
    opacity: 0.85,
  },
});
