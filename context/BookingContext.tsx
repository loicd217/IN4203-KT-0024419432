import { createContext, useContext, useState, type ReactNode } from 'react';

export interface BookingRecord {
  id: string;
  homestayId: string;
  homestayName: string;
  homestayArea: string;
  customerName: string;
  phone: string;
  checkInText: string;
  checkOutText: string;
  nights: number;
  hasBreakfast: boolean;
  totalPrice: number;
  createdAt: string;
  status: 'Đã xác nhận' | 'Đã huỷ';
}

interface BookingContextValue {
  bookings: BookingRecord[];
  addBooking: (record: Omit<BookingRecord, 'id' | 'createdAt' | 'status'>) => void;
  cancelBooking: (id: string) => void;
}

const BookingContext = createContext<BookingContextValue | undefined>(undefined);

// Định dạng thời gian đặt đơn: HH:mm · DD/MM/YYYY
function formatCreatedAt(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${hh}:${min} · ${dd}/${mm}/${yyyy}`;
}

// Context lưu lịch sử đặt phòng trong phiên ứng dụng (đưa đơn mới lên đầu)
export function BookingProvider({ children }: { children: ReactNode }) {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);

  function addBooking(
    record: Omit<BookingRecord, 'id' | 'createdAt' | 'status'>,
  ) {
    const newRecord: BookingRecord = {
      ...record,
      id: `bk-${Date.now()}`,
      createdAt: formatCreatedAt(new Date()),
      status: 'Đã xác nhận',
    };
    setBookings((prev) => [newRecord, ...prev]);
  }

  // Chuyển trạng thái đơn sang "Đã huỷ" nhưng vẫn giữ lại trong lịch sử
  function cancelBooking(id: string) {
    setBookings((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'Đã huỷ' } : item,
      ),
    );
  }

  return (
    <BookingContext.Provider value={{ bookings, addBooking, cancelBooking }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBookings(): BookingContextValue {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBookings phải được dùng bên trong BookingProvider');
  }
  return ctx;
}
