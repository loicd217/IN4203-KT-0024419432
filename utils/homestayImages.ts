// Bảng ánh xạ ảnh Unsplash thật, sắc nét theo id của 6 homestay
// Dùng đồng bộ cho ảnh đại diện ở HomestayCard và ảnh Hero ở DetailScreen
export const HOMESTAY_IMAGES: Record<string, string> = {
  // h1: Nhà Sen - hồ sen & chòi gỗ truyền thống
  h1: 'https://images.unsplash.com/photo-1755148500282-67a9d4af50d8?auto=format&fit=crop&w=1000&q=80',
  // h2: Vườn Xoài - bungalow nhiệt đới giữa vườn cây xanh
  h2: 'https://images.unsplash.com/photo-1773773002802-398013c49412?auto=format&fit=crop&w=1000&q=80',
  // h3: Phố Hoa - khuôn viên vườn hoa rực rỡ
  h3: 'https://images.unsplash.com/photo-1781347556885-6f61fd0501eb?auto=format&fit=crop&w=1000&q=80',
  // h4: Bến Sông - nhà gỗ ven sông
  h4: 'https://images.unsplash.com/photo-1663562072958-c66b0154cfc2?auto=format&fit=crop&w=1000&q=80',
  // h5: Cánh Đồng - đồng lúa xanh Việt Nam
  h5: 'https://images.unsplash.com/photo-1609412058473-c199497c3c5d?auto=format&fit=crop&w=1000&q=80',
  // h6: Nhà Gạch - nhà gạch mộc mái ngói
  h6: 'https://images.unsplash.com/photo-1766750085941-8dc778053637?auto=format&fit=crop&w=1000&q=80',
};

const FALLBACK_IMAGE = HOMESTAY_IMAGES.h1;

export function getHomestayImage(id: string): string {
  return HOMESTAY_IMAGES[id] ?? FALLBACK_IMAGE;
}
