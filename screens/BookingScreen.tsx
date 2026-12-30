import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { formatPrice } from '../components/HomestayCard';
import { useBookings } from '../context/BookingContext';
import { colors, radius, space } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Booking'>;

const BREAKFAST_FEE = 50000;
const QUICK_HOURS = [6, 8, 10, 12, 14, 16, 18, 20, 22];
const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

type SheetTarget = 'checkIn' | 'checkOut' | null;

// Cộng thêm số ngày vào ngày gốc (giữ mốc 0h để tránh lệch múi giờ)
function addDays(base: Date, days: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  d.setDate(d.getDate() + days);
  return d;
}

// Định dạng ngày đầy đủ DD/MM/YYYY
function formatDate(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

// Định dạng ngày ngắn DD/MM cho chip ngày trong Bottom Sheet
function formatShortDate(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}`;
}

function formatHour(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

export default function BookingScreen({ route, navigation }: Props) {
  const { homestay } = route.params;
  const { addBooking } = useBookings();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [hasBreakfast, setHasBreakfast] = useState(false);

  // checkInOffset: số ngày tính từ hôm nay (mặc định 0 = hôm nay)
  // nights: số đêm lưu trú (mặc định 1 = trả phòng ngày mai)
  const [checkInOffset, setCheckInOffset] = useState(0);
  const [nights, setNights] = useState(1);
  const [checkInHour, setCheckInHour] = useState(14);
  const [checkOutHour, setCheckOutHour] = useState(12);

  // State điều khiển Bottom Sheet chọn ngày & giờ
  const [sheetTarget, setSheetTarget] = useState<SheetTarget>(null);
  const [draftOffset, setDraftOffset] = useState(0);
  const [draftHour, setDraftHour] = useState(14);

  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [confirmVisible, setConfirmVisible] = useState(false);

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  // Tính ngày/giờ nhận & trả phòng và tổng tiền tạm tính
  const { checkInDateText, checkOutDateText, totalPrice } = useMemo(() => {
    const checkIn = addDays(today, checkInOffset);
    const checkOut = addDays(checkIn, nights);
    const breakfastCost = hasBreakfast ? BREAKFAST_FEE : 0;

    return {
      checkInDateText: `${formatHour(checkInHour)} · ${formatDate(checkIn)}`,
      checkOutDateText: `${formatHour(checkOutHour)} · ${formatDate(checkOut)}`,
      totalPrice: nights * homestay.price + breakfastCost,
    };
  }, [today, checkInOffset, nights, checkInHour, checkOutHour, hasBreakfast, homestay.price]);

  // Danh sách 10 ngày liên tiếp hiển thị trong Bottom Sheet
  const dayOptions = useMemo(() => {
    const startOffset = sheetTarget === 'checkOut' ? checkInOffset + 1 : 0;
    return Array.from({ length: 10 }, (_, idx) => {
      const offset = startOffset + idx;
      const date = addDays(today, offset);
      return {
        offset,
        weekday: WEEKDAYS[date.getDay()],
        shortDate: formatShortDate(date),
      };
    });
  }, [sheetTarget, checkInOffset, today]);

  // Mở Bottom Sheet cho Nhận phòng hoặc Trả phòng
  function openSheet(target: 'checkIn' | 'checkOut') {
    setSheetTarget(target);
    if (target === 'checkIn') {
      setDraftOffset(checkInOffset);
      setDraftHour(checkInHour);
    } else {
      setDraftOffset(checkInOffset + nights);
      setDraftHour(checkOutHour);
    }
  }

  // Xác nhận ngày & giờ đã chọn trong Bottom Sheet
  function applySheetSelection() {
    if (sheetTarget === 'checkIn') {
      setCheckInOffset(draftOffset);
      setCheckInHour(draftHour);
    } else if (sheetTarget === 'checkOut') {
      // Đảm bảo ngày trả phòng luôn sau ngày nhận tối thiểu 1 đêm
      setNights(Math.max(1, draftOffset - checkInOffset));
      setCheckOutHour(draftHour);
    }
    setSheetTarget(null);
  }

  // Kiểm tra dữ liệu nhập trước khi mở Modal xác nhận
  function handleSubmit() {
    let valid = true;

    if (fullName.trim().length === 0) {
      setNameError('Họ và tên không được để trống.');
      valid = false;
    } else {
      setNameError('');
    }

    // Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng 0
    if (!/^0\d{9}$/.test(phone.trim())) {
      setPhoneError('Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng 0.');
      valid = false;
    } else {
      setPhoneError('');
    }

    if (valid) {
      setConfirmVisible(true);
    }
  }

  // Lưu đơn vào BookingContext, báo thành công và quay về HomeScreen
  function handleConfirmBooking() {
    addBooking({
      homestayId: homestay.id,
      homestayName: homestay.name,
      homestayArea: homestay.area,
      customerName: fullName.trim(),
      phone: phone.trim(),
      checkInText: checkInDateText,
      checkOutText: checkOutDateText,
      nights,
      hasBreakfast,
      totalPrice,
    });

    setConfirmVisible(false);
    Alert.alert(
      'Đặt phòng thành công',
      `Đã lưu đơn đặt phòng tại ${homestay.name} cho ${fullName.trim()}.\nTổng tiền: ${formatPrice(totalPrice)}`,
    );
    navigation.popToTop();
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      {/* Form nhập liệu trong card trắng có đường ngăn cách rõ ràng */}
      <View style={styles.card}>
        {/* Họ và tên */}
        <View style={styles.field}>
          <Text style={styles.label}>Họ và tên</Text>
          <TextInput
            value={fullName}
            onChangeText={(text) => {
              setFullName(text);
              if (nameError) setNameError('');
            }}
            placeholder="Nhập họ và tên"
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, nameError ? styles.inputError : null]}
          />
          {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}
        </View>

        <View style={styles.divider} />

        {/* Số điện thoại */}
        <View style={styles.field}>
          <Text style={styles.label}>Số điện thoại</Text>
          <TextInput
            value={phone}
            onChangeText={(text) => {
              setPhone(text);
              if (phoneError) setPhoneError('');
            }}
            placeholder="Ví dụ: 0912345678"
            placeholderTextColor={colors.textSecondary}
            keyboardType="phone-pad"
            maxLength={10}
            style={[styles.input, phoneError ? styles.inputError : null]}
          />
          {phoneError ? (
            <Text style={styles.errorText}>{phoneError}</Text>
          ) : null}
        </View>

        <View style={styles.divider} />

        {/* 2 dòng ngang full-width chọn Nhận phòng / Trả phòng qua Bottom Sheet */}
        <View style={styles.field}>
          <Text style={styles.label}>Ngày & giờ nhận / trả phòng</Text>

          <View style={styles.dateListBox}>
            {/* Dòng 1: Nhận phòng */}
            <Pressable
              onPress={() => openSheet('checkIn')}
              style={({ pressed }) => [
                styles.dateRow,
                pressed && styles.dateRowPressed,
              ]}
            >
              <View style={styles.dateRowLeft}>
                <Text style={styles.dateRowLabel}>Nhận phòng</Text>
                <Text style={styles.dateRowValue}>{checkInDateText}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>

            <View style={styles.divider} />

            {/* Dòng 2: Trả phòng */}
            <Pressable
              onPress={() => openSheet('checkOut')}
              style={({ pressed }) => [
                styles.dateRow,
                pressed && styles.dateRowPressed,
              ]}
            >
              <View style={styles.dateRowLeft}>
                <View style={styles.checkOutTitleRow}>
                  <Text style={styles.dateRowLabel}>Trả phòng</Text>
                  <View style={styles.nightBadge}>
                    <Text style={styles.nightBadgeText}>{nights} đêm</Text>
                  </View>
                </View>
                <Text style={styles.dateRowValue}>{checkOutDateText}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          </View>

          {/* Hàng chỉnh nhanh số đêm dạng stepper rộng rãi */}
          <View style={styles.nightStepper}>
            <Pressable
              onPress={() => setNights((n) => Math.max(1, n - 1))}
              disabled={nights === 1}
              style={[
                styles.stepperBtn,
                nights === 1 && styles.stepperBtnDisabled,
              ]}
            >
              <Text style={styles.stepperBtnText}>-</Text>
            </Pressable>

            <Text style={styles.stepperLabel}>{nights} đêm</Text>

            <Pressable
              onPress={() => setNights((n) => n + 1)}
              style={styles.stepperBtn}
            >
              <Text style={styles.stepperBtnText}>+</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Công tắc ăn sáng */}
        <View style={styles.switchRow}>
          <Text style={styles.label}>Có ăn sáng (+50.000 đ)</Text>
          <Switch
            value={hasBreakfast}
            onValueChange={setHasBreakfast}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.card}
          />
        </View>

        <View style={styles.divider} />

        {/* Tạm tính tổng tiền */}
        <View style={styles.totalSection}>
          <Text style={styles.formulaText}>
            {nights} đêm × {formatPrice(homestay.price)}
            {hasBreakfast ? ` + ${formatPrice(BREAKFAST_FEE)} ăn sáng` : ''}
          </Text>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tạm tính tổng tiền</Text>
            <Text style={styles.totalValue}>{formatPrice(totalPrice)}</Text>
          </View>
        </View>
      </View>

      <Pressable
        onPress={handleSubmit}
        style={({ pressed }) => [
          styles.submitButton,
          pressed && styles.buttonPressed,
        ]}
      >
        <Text style={styles.submitButtonText}>Xác nhận đặt phòng</Text>
      </Pressable>

      {/* Bottom Sheet chọn ngày & giờ */}
      <Modal
        visible={sheetTarget !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSheetTarget(null)}
      >
        <View style={styles.sheetBackdrop}>
          <Pressable
            style={styles.sheetBackdropDismiss}
            onPress={() => setSheetTarget(null)}
          />
          <View style={styles.sheetContainer}>
            {/* Thanh nắm xám trên đỉnh Bottom Sheet */}
            <View style={styles.sheetHandle} />

            <Text style={styles.sheetTitle}>
              {sheetTarget === 'checkIn'
                ? 'Chọn ngày & giờ nhận phòng'
                : 'Chọn ngày & giờ trả phòng'}
            </Text>

            {/* Chọn ngày: cuộn ngang 10 ngày liên tiếp */}
            <Text style={styles.sheetSectionLabel}>Chọn ngày</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.dayChipRow}
            >
              {dayOptions.map((day) => {
                const selected = draftOffset === day.offset;
                return (
                  <Pressable
                    key={day.offset}
                    onPress={() => setDraftOffset(day.offset)}
                    style={[styles.dayChip, selected && styles.dayChipSelected]}
                  >
                    <Text
                      style={[
                        styles.dayWeekday,
                        selected && styles.dayTextSelected,
                      ]}
                    >
                      {day.weekday}
                    </Text>
                    <Text
                      style={[
                        styles.dayDate,
                        selected && styles.dayTextSelected,
                      ]}
                    >
                      {day.shortDate}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Chọn giờ: lưới chip giờ phổ biến */}
            <Text style={styles.sheetSectionLabel}>Chọn giờ</Text>
            <View style={styles.hourGrid}>
              {QUICK_HOURS.map((hour) => {
                const selected = draftHour === hour;
                return (
                  <Pressable
                    key={hour}
                    onPress={() => setDraftHour(hour)}
                    style={[
                      styles.hourChip,
                      selected && styles.hourChipSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.hourChipText,
                        selected && styles.hourChipTextSelected,
                      ]}
                    >
                      {formatHour(hour)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Chỉnh giờ lẻ từ 00:00 đến 23:00 */}
            <View style={styles.fineHourRow}>
              <Text style={styles.fineHourLabel}>Chỉnh giờ lẻ</Text>
              <View style={styles.fineHourControls}>
                <Pressable
                  onPress={() => setDraftHour((h) => Math.max(0, h - 1))}
                  disabled={draftHour === 0}
                  style={[
                    styles.fineHourBtn,
                    draftHour === 0 && styles.stepperBtnDisabled,
                  ]}
                >
                  <Text style={styles.stepperBtnText}>-</Text>
                </Pressable>
                <Text style={styles.fineHourValue}>
                  {formatHour(draftHour)}
                </Text>
                <Pressable
                  onPress={() => setDraftHour((h) => Math.min(23, h + 1))}
                  disabled={draftHour === 23}
                  style={[
                    styles.fineHourBtn,
                    draftHour === 23 && styles.stepperBtnDisabled,
                  ]}
                >
                  <Text style={styles.stepperBtnText}>+</Text>
                </Pressable>
              </View>
            </View>

            <Pressable
              onPress={applySheetSelection}
              style={({ pressed }) => [
                styles.sheetDoneBtn,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.sheetDoneText}>Xong</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Modal xác nhận thông tin đặt phòng */}
      <Modal
        visible={confirmVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {/* Dải nhấn màu vàng dày 5px trên đỉnh Modal */}
            <View style={styles.modalTopAccent} />

            <View style={styles.modalBody}>
              <Text style={styles.modalTitle}>XÁC NHẬN ĐẶT PHÒNG</Text>

              <View style={styles.modalRow}>
                <Text style={styles.modalLabel}>Homestay</Text>
                <Text style={styles.modalValue}>{homestay.name}</Text>
              </View>
              <View style={styles.modalRow}>
                <Text style={styles.modalLabel}>Họ tên</Text>
                <Text style={styles.modalValue}>{fullName.trim()}</Text>
              </View>
              <View style={styles.modalRow}>
                <Text style={styles.modalLabel}>SĐT</Text>
                <Text style={styles.modalValue}>{phone.trim()}</Text>
              </View>
              <View style={styles.modalRow}>
                <Text style={styles.modalLabel}>Ngày vào</Text>
                <Text style={styles.modalValue}>{checkInDateText}</Text>
              </View>
              <View style={styles.modalRow}>
                <Text style={styles.modalLabel}>Ngày ra</Text>
                <Text style={styles.modalValue}>{checkOutDateText}</Text>
              </View>
              <View style={styles.modalRow}>
                <Text style={styles.modalLabel}>Ăn sáng</Text>
                <Text style={styles.modalValue}>
                  {hasBreakfast ? 'Có' : 'Không'}
                </Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.modalRow}>
                <Text style={styles.modalTotalLabel}>Tổng tiền</Text>
                <Text style={styles.modalTotalValue}>
                  {formatPrice(totalPrice)}
                </Text>
              </View>

              <View style={styles.modalActions}>
                <Pressable
                  onPress={() => setConfirmVisible(false)}
                  style={({ pressed }) => [
                    styles.modalButton,
                    styles.cancelButton,
                    pressed && styles.buttonPressed,
                  ]}
                >
                  <Text style={styles.cancelButtonText}>Huỷ</Text>
                </Pressable>
                <Pressable
                  onPress={handleConfirmBooking}
                  style={({ pressed }) => [
                    styles.modalButton,
                    styles.confirmButton,
                    pressed && styles.buttonPressed,
                  ]}
                >
                  <Text style={styles.confirmButtonText}>Đồng ý</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: space.lg,
    gap: 14,
    backgroundColor: colors.bg,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.input,
    paddingHorizontal: 12,
    fontSize: 15,
    color: colors.textPrimary,
    backgroundColor: colors.bg,
  },
  inputError: {
    borderColor: colors.heart,
  },
  errorText: {
    fontSize: 13,
    color: colors.heart,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  dateListBox: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.input,
    overflow: 'hidden',
    backgroundColor: colors.bg,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: colors.card,
  },
  dateRowPressed: {
    backgroundColor: colors.bg,
  },
  dateRowLeft: {
    gap: 3,
  },
  checkOutTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateRowLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  dateRowValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  nightBadge: {
    backgroundColor: colors.accent,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  nightBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  chevron: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  nightStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.bg,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 2,
  },
  stepperBtn: {
    width: 38,
    height: 34,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnDisabled: {
    backgroundColor: colors.border,
  },
  stepperBtnText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.card,
  },
  stepperLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalSection: {
    gap: 4,
  },
  formulaText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.price,
  },
  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.input,
    paddingVertical: 14,
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.card,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  // Styles cho Bottom Sheet chọn ngày & giờ
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheetBackdropDismiss: {
    flex: 1,
  },
  sheetContainer: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: space.xl,
    paddingTop: 10,
    paddingBottom: 24,
    gap: 12,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: 4,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  sheetSectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
    marginTop: 4,
  },
  dayChipRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
    paddingRight: 16,
  },
  dayChip: {
    width: 62,
    paddingVertical: 10,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    gap: 2,
  },
  dayChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayWeekday: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  dayDate: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  dayTextSelected: {
    color: colors.card,
  },
  hourGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  hourChip: {
    width: '31%',
    paddingVertical: 10,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  hourChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  hourChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  hourChipTextSelected: {
    color: colors.card,
  },
  fineHourRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.bg,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  fineHourLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  fineHourControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  fineHourBtn: {
    width: 32,
    height: 30,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fineHourValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    minWidth: 48,
    textAlign: 'center',
  },
  sheetDoneBtn: {
    marginTop: 6,
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.input,
    paddingVertical: 13,
    alignItems: 'center',
  },
  sheetDoneText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.card,
  },
  // Styles cho Modal xác nhận
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
  },
  modalCard: {
    width: '100%',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  modalTopAccent: {
    height: 5,
    backgroundColor: colors.accent,
  },
  modalBody: {
    padding: space.xl,
    gap: 12,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  modalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  modalLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  modalValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modalTotalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modalTotalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.price,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: radius.input,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  confirmButton: {
    backgroundColor: colors.primary,
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  confirmButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.card,
  },
});
