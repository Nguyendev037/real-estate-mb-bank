import type { CatalogKind } from "../../services/api/admin/adminApi";

export const catalogs: { kind: CatalogKind; title: string; noun: string; description: string }[] = [
  { kind: "types", title: "Hình thức giao dịch", noun: "hình thức", description: "Bán hoặc cho thuê, dùng để chia tin và lọc tìm kiếm." },
  { kind: "categories", title: "Loại nhà", noun: "loại nhà", description: "Căn hộ, nhà phố, đất nền và các loại khác người đăng chọn khi đăng tin." },
  { kind: "interaction-types", title: "Loại liên hệ", noun: "loại liên hệ", description: "Cách khách liên hệ với người đăng." },
  { kind: "districts", title: "Quận huyện", noun: "quận huyện", description: "Khu vực lớn dùng để lọc tin và so giá." },
  { kind: "wards", title: "Phường xã", noun: "phường xã", description: "Mỗi phường thuộc một quận." },
  { kind: "roles", title: "Vai trò", noun: "vai trò", description: "Quyền của từng nhóm tài khoản." },
];
