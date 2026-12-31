// Dữ liệu giả cho khu quản trị, chỉ nằm trong bộ nhớ và giữ nguyên tham chiếu mảng tin của mock-api.

const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;
const PENDING = "Chờ duyệt";
const PUBLISHED = "Đang mở bán";
const REJECTED = "Từ chối";
const DELETED = "Đã xóa";
const STATUSES = [PENDING, PUBLISHED, REJECTED, DELETED];
const FORBIDDEN = "Bạn không có quyền thực hiện thao tác này.";
const DAY_LABELS = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];
const DISTRICT_NAMES = ["Quận 1", "Quận 3", "Quận 7", "Quận 10", "Bình Thạnh", "Gò Vấp", "Phú Nhuận", "Tân Bình", "Thủ Đức", "Nhà Bè"];
const WARD_NAMES = ["Phường 1", "Phường 5", "Phường 12"];
const ROLE_LIST = [
  { id: 1, code: "ROLE_ADMIN", name: "Quản trị viên" },
  { id: 2, code: "ROLE_STAFF", name: "Nhân viên" },
  { id: 3, code: "ROLE_USER", name: "Người dùng" },
];
const ADMIN_ROOTS = new Set(["workspace", "overview", "stats", "properties", "interactions", "users", "staff", "schedule", "catalogs"]);
const STAFF_ALLOWED = [
  ["GET", /^\/workspace$/],
  ["GET", /^\/schedule$/],
  ["GET", /^\/catalogs\/[^/]+$/],
  ["GET", /^\/properties$/],
  ["GET", /^\/properties\/counts$/],
  ["GET", /^\/properties\/\d+(\/review)?$/],
  ["GET", /^\/interactions$/],
  ["POST", /^\/properties$/],
  ["POST", /^\/interactions$/],
  ["DELETE", /^\/properties\/\d+$/],
  ["DELETE", /^\/interactions\/\d+$/],
];

const pad2 = (value) => String(value).padStart(2, "0");
const dateStr = (date) => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
const parseDate = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ""));
  if (!match) return undefined;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? undefined : date;
};
const addDays = (date, days) => {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
};
const mondayOf = (date) => {
  const day = date.getDay() || 7;
  return addDays(date, 1 - day);
};
const todayDate = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};
const timeSeconds = (value) => {
  const parts = String(value || "00:00:00").split(":").map(Number);
  return (parts[0] || 0) * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
};
const nowSeconds = () => {
  const now = new Date();
  return now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
};
const normalizeTime = (value, fallback) => {
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(String(value || ""));
  if (!match) return fallback;
  return `${pad2(Number(match[1]))}:${match[2]}:${match[3] || "00"}`;
};
const noAccent = (value) => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d");
const codeOf = (value) => noAccent(value).toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "");
const slugUsername = (value) => noAccent(value).toLowerCase().replace(/[^a-z0-9]+/g, "");
const sameNumber = (a, b) => a != null && b != null && Number(a) === Number(b);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const formatNumber = (value) => String(Number(value));
const fail = (status, message, detail, data) => ({
  status,
  body: { message, ...(detail ? { detail } : {}), ...(data ? { data } : {}) },
});
const noContent = () => ({ status: 204, body: null });
const listOf = (value) => (Array.isArray(value) ? value : String(value || "").split(",")).map((item) => Number(item)).filter(Number.isFinite);

function locationOf(property) {
  const parts = String(property?.addressDetail || "").split(",").map((part) => part.trim()).filter(Boolean);
  if (parts.length >= 4) return { ward: parts[parts.length - 3], district: parts[parts.length - 2], city: parts[parts.length - 1] };
  if (parts.length === 3) return { ward: parts[0], district: parts[1], city: parts[2] };
  return { ward: "", district: "", city: "" };
}

function sentenceAt(text, index) {
  const before = Math.max(text.lastIndexOf(".", index - 1), text.lastIndexOf("\n", index - 1), text.lastIndexOf("!", index - 1), text.lastIndexOf("?", index - 1)) + 1;
  let end = text.length;
  for (const mark of [".", "\n", "!", "?"]) {
    const at = text.indexOf(mark, index);
    if (at !== -1) end = Math.min(end, at + (mark === "\n" ? 0 : 1));
  }
  return text.slice(before, end).trim();
}

function medianOf(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export function createAdminMock({ properties = [], people = [] } = {}) {
  const now = Date.now();
  const items = Array.isArray(properties) ? properties : [];

  for (const property of items) {
    if (typeof property.reviewVersion !== "number") property.reviewVersion = 0;
  }

  // Thêm 5 tin chờ duyệt mẫu để màn duyệt có việc thật.
  if (!items.some((property) => Number(property.id) === 901)) {
    const withImages = items.filter((property) => Array.isArray(property.images) && property.images.length);
    const published = items.filter((property) => property.status === PUBLISHED && Array.isArray(property.images) && property.images.length);
    const templatePool = published.length ? published : withImages.length ? withImages : items;
    const fallbackTemplate = templatePool[0] || {};
    const templates = [];
    const usedDistricts = new Set();
    const usedWards = new Set();
    const take = (predicate) => {
      const found = templatePool.find((property) => !templates.includes(property) && (!predicate || predicate(property))
        && !usedDistricts.has(property.districtId) && !usedWards.has(property.wardId));
      if (found) {
        templates.push(found);
        usedDistricts.add(found.districtId);
        usedWards.add(found.wardId);
      }
    };
    take((property) => property.categoryId === 1 && property.typeId === 1);
    take((property) => property.categoryId === 1);
    take((property) => property.typeId === 1);
    take();
    take();
    for (const property of templatePool) {
      if (templates.length >= 5) break;
      if (!templates.includes(property)) templates.push(property);
    }
    while (templates.length < 5) templates.push(fallbackTemplate);

    const duplicateTarget = published.find((property) => property.title) || items.find((property) => property.status === PUBLISHED) || fallbackTemplate;
    const offsets = [35 * MINUTE, 3 * HOUR, 7 * HOUR, 26 * HOUR, 2 * DAY];
    const titles = [
      "Căn hộ 1 phòng ngủ mới sơn lại, vào ở ngay",
      "Căn hộ 2 phòng ngủ thoáng mát gần công viên",
      "Nhà phố 3 tầng mặt tiền đường nội bộ 8m",
      duplicateTarget?.title || "Nhà phố 3 tầng hẻm xe hơi gần trường học",
      "Nhà cấp 4 hẻm xe máy, sân trước rộng thông thoáng",
    ];
    const areas = [56, 80, 92, 74, 61];
    const descriptions = [
      "Căn hộ mới sơn, có nội thất cơ bản, vào ở ngay.",
      "Căn hộ nằm gần công viên, thoáng mát. Theo chủ nhà, diện tích trên sổ 68m2, nhà còn mới, dọn vào ở ngay. Hướng Nam, sổ hồng riêng.",
      "Nhà phố mặt tiền đường nội bộ rộng rãi, thích hợp ở kết hợp mở văn phòng hoặc cho thuê. Khu dân cư đông đúc, gần nhiều tiện ích.",
      "Nhà còn mới, nằm trong khu dân cư an ninh, gần trường học và chợ. Đường trước nhà thông thoáng, ô tô ra vào thuận tiện. Sổ hồng đầy đủ.",
      "Nhà cấp 4 có sân trước rộng, hẻm xe máy thông ra chợ. Có thể cải tạo thêm tầng nếu cần. Sổ riêng, sang tên ngay.",
    ];
    const salePrices = [2_950_000_000, 4_850_000_000, 0, 6_350_000_000, 3_750_000_000];
    const rentPrices = [8_500_000, 12_500_000, 0, 15_000_000, 9_500_000];

    for (let i = 0; i < 5; i++) {
      const base = templates[i] || fallbackTemplate;
      const baseImages = Array.isArray(base.images) ? [...base.images] : base.image ? [base.image] : [];
      const images = i === 0 ? baseImages.slice(0, 1) : baseImages;
      const basePrice = Number(base.price) || (Number(base.typeId) === 2 ? 12_000_000 : 3_200_000_000);
      const price = i === 2 ? basePrice * 10 : (Number(base.typeId) === 2 ? rentPrices[i] : salePrices[i]);
      const owner = i === 3 && duplicateTarget ? duplicateTarget : base;
      items.push({
        ...base,
        id: 901 + i,
        userId: owner?.userId,
        userFullname: owner?.userFullname,
        userEmail: owner?.userEmail,
        userPhone: owner?.userPhone,
        userAvatar: owner?.userAvatar,
        title: titles[i],
        description: descriptions[i],
        price,
        area: areas[i],
        images,
        image: images[0],
        createdDate: now - offsets[i],
        status: PENDING,
        rejectionReason: undefined,
        reviewedBy: undefined,
        reviewedAt: undefined,
        reviewVersion: 0,
      });
    }
  }
  for (const property of items) {
    if (typeof property.reviewVersion !== "number") property.reviewVersion = 0;
  }

  const avatars = [...new Set([...items.map((property) => property.userAvatar), ...(Array.isArray(people) ? people.map((person) => person?.avatar) : [])].filter(Boolean))];
  const fallbackAvatar = "http://localhost:8080/avatars/demo.svg";
  const maxPeopleId = (Array.isArray(people) ? people : []).reduce((max, person) => Math.max(max, Number(person?.id) || 0), 0);
  let nextUserId = Math.max(100, maxPeopleId) + 1;
  const seedUsers = [
    ["minhanh", "Nguyễn Minh Anh", 1, 1],
    ["thuha", "Trần Thu Hà", 2, 1],
    ["quocbao", "Lê Quốc Bảo", 2, 1],
    ["ngoclan", "Phạm Ngọc Lan", 2, 1],
    ["ducthinh", "Hoàng Đức Thịnh", 2, 1],
    ["kimoanh", "Võ Thị Kim Oanh", 3, 1],
    ["vanhung", "Đặng Văn Hùng", 3, 1],
    ["thanhtung", "Bùi Thanh Tùng", 3, 1],
    ["thimai", "Ngô Thị Mai", 3, 1],
    ["haiyen", "Dương Hải Yến", 3, 1],
    ["vanphong", "Lý Văn Phong", 3, 1],
    ["thutrang", "Trịnh Thu Trang", 3, 1],
    ["congminh", "Phan Công Minh", 3, 1],
    ["hongnhung", "Vũ Thị Hồng Nhung", 3, 1],
    ["anhtuan", "Đỗ Anh Tuấn", 3, 1],
    ["bichngoc", "Hồ Thị Bích Ngọc", 3, 0],
    ["vankhanh", "Nguyễn Văn Khánh", 3, 1],
    ["thuydung", "Mai Thị Thùy Dung", 3, 0],
  ];
  const users = seedUsers.map(([username, fullname, roleId, status], index) => {
    const role = ROLE_LIST.find((item) => item.id === roleId);
    const id = nextUserId++;
    return {
      id,
      username,
      fullname,
      email: `${username}@example.com`,
      phone: `0901${String(index + 1).padStart(6, "0")}`,
      avatar: avatars.length ? avatars[index % avatars.length] : fallbackAvatar,
      roleId: role.id,
      roleName: role.name,
      roleCode: role.code,
      status,
      createdDate: now - (index + 1) * 3 * DAY,
    };
  });
  for (const person of Array.isArray(people) ? people : []) {
    const id = Number(person?.id);
    if (!Number.isFinite(id) || users.some((user) => user.id === id)) continue;
    const name = String(person?.name || `Người dùng ${id}`).trim();
    let username = slugUsername(name) || `nguoi${id}`;
    while (users.some((user) => user.username === username)) username = `${username}${id}`;
    const role = ROLE_LIST[2];
    users.push({
      id,
      username,
      fullname: name,
      email: `${username}@example.com`,
      phone: `099${String(id).padStart(7, "0").slice(-7)}`,
      avatar: person?.avatar || (avatars.length ? avatars[users.length % avatars.length] : fallbackAvatar),
      roleId: role.id,
      roleName: role.name,
      roleCode: role.code,
      status: 1,
      createdDate: now - DAY,
    });
  }
  for (const property of items.filter((item) => Number(item.id) >= 901)) {
    if (!property.userFullname || !property.userPhone) {
      const owner = users.find((user) => user.id === Number(property.userId));
      if (owner) {
        property.userFullname ||= owner.fullname;
        property.userPhone ||= owner.phone;
      }
    }
  }

  const adminAccount = users.find((user) => user.roleCode === "ROLE_ADMIN");
  const staffAccounts = users.filter((user) => user.roleCode === "ROLE_STAFF");
  const staffIdentity = staffAccounts[0];
  const staffProfiles = new Map(staffAccounts.map((user) => [user.id, { email: user.email || "", enabled: user.status === 1, version: 0 }]));

  // Danh mục lấy theo dữ liệu đang dùng trong mảng tin.
  const categoryMap = new Map();
  for (const property of items) {
    if (property.categoryId != null && property.categoryName && !categoryMap.has(Number(property.categoryId))) {
      categoryMap.set(Number(property.categoryId), String(property.categoryName));
    }
  }
  const districtMap = new Map();
  for (const property of items) {
    if (property.districtId == null) continue;
    const id = Number(property.districtId);
    if (districtMap.has(id)) continue;
    const name = locationOf(property).district || DISTRICT_NAMES[id - 1] || `Quận ${id}`;
    districtMap.set(id, name);
  }
  const wardMap = new Map();
  for (const property of items) {
    if (property.wardId == null) continue;
    const id = Number(property.wardId);
    if (wardMap.has(id)) continue;
    const districtId = property.districtId != null ? Number(property.districtId) : Math.floor(id / 10);
    const name = locationOf(property).ward || WARD_NAMES[id % 10] || `Phường ${id}`;
    wardMap.set(id, { id, name, districtId, districtName: districtMap.get(districtId) || DISTRICT_NAMES[districtId - 1] || "" });
  }
  const catalogs = {
    types: [
      { id: 1, code: "BAN", name: "Bán" },
      { id: 2, code: "THUE", name: "Thuê" },
    ],
    categories: [...categoryMap].sort((a, b) => a[0] - b[0]).map(([id, name]) => ({ id, code: codeOf(name), name })),
    "interaction-types": ["Yêu cầu xem nhà", "Hỏi thông tin", "Nhắn tin"].map((name, index) => ({ id: index + 1, code: codeOf(name), name })),
    districts: [...districtMap].sort((a, b) => a[0] - b[0]).map(([id, name]) => ({ id, code: codeOf(name), name })),
    wards: [...wardMap.values()].sort((a, b) => a.id - b.id).map((ward) => ({ id: ward.id, code: codeOf(ward.name), name: ward.name, districtId: ward.districtId, districtName: ward.districtName })),
    roles: ROLE_LIST.map((role) => ({ id: role.id, code: role.code, name: role.name })),
  };

  const interactionTypes = catalogs["interaction-types"];
  const senders = users.filter((user) => user.roleCode === "ROLE_USER" && user.status === 1);
  const receiverFallback = adminAccount || users[0];
  const sampleMessages = [
    "Căn hộ này còn không anh/chị? Mình muốn xem vào cuối tuần này.",
    "Nhà có sổ hồng riêng chưa ạ? Mình đang cần vay thêm ngân hàng.",
    "Giá này còn thương lượng được chút nào không anh?",
    "Đường trước nhà xe ô tô chạy vào được không ạ?",
    "Mình muốn thuê cho hai vợ chồng và một bé nhỏ, có nuôi mèo được không?",
    "Nhà gần trường tiểu học nào vậy chị? Mình đang tìm nhà cho con đi học.",
    "Mình muốn xem nhà vào sáng Chủ nhật, khoảng 9 giờ được không ạ?",
    "Pháp lý đã có giấy tờ sang tên ngay chưa anh?",
    "Căn hộ hướng nào vậy chị? Có bị nắng chiều không?",
    "Mình hỏi thêm về phí quản lý và chỗ đậu xe trong tháng.",
    "Nhà có bếp riêng và chỗ phơi đồ không ạ?",
    "Mình ở xa muốn xem nhà online trước được không?",
    "Chủ nhà có nhận trả góp hoặc hỗ trợ giấy tờ vay không ạ?",
    "Khu này có bị ngập nước vào mùa mưa không chị?",
    "Mình muốn hẹn xem nhà vào chiều thứ Bảy, tầm 3 giờ rưỡi.",
    "Căn này còn trống không? Mình cần vào ở sớm trong tháng này.",
  ];
  const interactions = Array.from({ length: 16 }, (_, index) => {
    const property = items.length ? items[index % items.length] : undefined;
    const type = interactionTypes[index % interactionTypes.length];
    const sender = senders.length ? senders[index % senders.length] : users[0];
    const receiver = (property ? users.find((user) => user.id === Number(property.userId)) : undefined) || receiverFallback;
    return {
      id: index + 1,
      propertyId: property?.id,
      propertyTitle: property?.title,
      senderId: sender?.id,
      senderFullname: sender?.fullname,
      senderUsername: sender?.username,
      senderPhone: sender?.phone,
      senderEmail: sender?.email,
      receiverId: receiver?.id,
      receiverUsername: receiver?.username,
      interactionTypeId: type.id,
      interactionTypeName: type.name,
      message: sampleMessages[index % sampleMessages.length],
      status: index === 15 ? 0 : 1,
      createdDate: now - (index + 1) * 5 * HOUR,
    };
  });

  const assignments = { properties: new Map(), interactions: new Map(), users: new Map() };
  const shiftHours = { version: 0, firstStart: "08:00:00", firstEnd: "12:00:00", secondStart: "13:00:00", secondEnd: "17:00:00" };
  const weeks = new Map();
  const slotKey = (date, shift) => `${date}|${shift}`;

  function defaultAssignments(weekStart) {
    const start = parseDate(weekStart);
    const result = {};
    const ids = staffAccounts.map((user) => user.id);
    if (!start || !ids.length) return result;
    const weekSeed = Math.abs(Math.floor(start.getTime() / (7 * DAY)));
    for (let day = 0; day < 7; day++) {
      const date = dateStr(addDays(start, day));
      for (let shift = 1; shift <= 2; shift++) {
        const count = 1 + ((day + shift + weekSeed) % 2);
        const offset = (day * 2 + shift + weekSeed) % ids.length;
        const picked = [];
        for (let k = 0; k < count && k < ids.length; k++) {
          const id = ids[(offset + k) % ids.length];
          if (!picked.includes(id)) picked.push(id);
        }
        result[slotKey(date, shift)] = picked;
      }
    }
    return result;
  }

  function getWeek(weekStart) {
    if (!weeks.has(weekStart)) {
      const startDate = parseDate(weekStart);
      weeks.set(weekStart, {
        start: weekStart,
        end: dateStr(addDays(startDate, 6)),
        source: "MANUAL",
        sourceWeek: undefined,
        version: 0,
        assignments: defaultAssignments(weekStart),
      });
    }
    return weeks.get(weekStart);
  }

  function shiftCount(week, staffId) {
    return Object.values(week.assignments).filter((ids) => ids.includes(staffId)).length;
  }

  function staffPerson(user, week, role) {
    const profile = staffProfiles.get(user.id) || { email: "", enabled: false, version: 0 };
    return {
      id: user.id,
      name: user.fullname || user.username,
      username: user.username,
      email: role === "ROLE_STAFF" ? "" : profile.email,
      enabled: profile.enabled,
      active: user.status === 1,
      shifts: week ? shiftCount(week, user.id) : 0,
      version: profile.version,
    };
  }

  function districtNameOf(property) {
    const id = Number(property?.districtId);
    return districtMap.get(id) || locationOf(property).district || DISTRICT_NAMES[id - 1] || "TP.HCM";
  }

  function unitPriceOf(property) {
    const price = Number(property?.price);
    const area = Number(property?.area);
    return Number.isFinite(price) && price > 0 && Number.isFinite(area) && area > 0 ? price / area : undefined;
  }

  function findAreaConflict(property) {
    const description = typeof property.description === "string" ? property.description : "";
    const area = Number(property.area);
    if (!description.trim() || !(area > 0)) return undefined;
    const pattern = /(\d+(?:[.,]\d+)?)\s*(?:m²|m2|mét vuông|met vuong)/gi;
    const mentions = [];
    let match;
    while ((match = pattern.exec(description))) {
      const value = Number(match[1].replace(",", "."));
      if (Number.isFinite(value)) mentions.push({ value, index: match.index });
    }
    if (!mentions.length) return undefined;
    const near = mentions.some((mention) => Math.abs(mention.value - area) <= Math.max(2, area * 0.1));
    if (near) return undefined;
    return { value: mentions[0].value, values: mentions.map((mention) => mention.value), quote: sentenceAt(description, mentions[0].index) };
  }

  function findDuplicate(property) {
    if (property.userId == null) return undefined;
    const title = String(property.title || "").trim().toLowerCase().replace(/\s+/g, " ");
    const matches = items.filter((other) => other.id !== property.id && sameNumber(other.userId, property.userId)
      && other.status !== DELETED && String(other.title || "").trim().toLowerCase().replace(/\s+/g, " ") === title);
    return matches.find((other) => other.status === PUBLISHED) || matches[0];
  }

  function priceCheckFor(property) {
    const unitPrice = unitPriceOf(property);
    if (unitPrice == null) return undefined;
    const sameKind = items.filter((other) => other.id !== property.id && other.status === PUBLISHED
      && sameNumber(other.typeId, property.typeId) && sameNumber(other.categoryId, property.categoryId)
      && unitPriceOf(other) != null);
    const sameDistrict = property.districtId == null ? [] : sameKind.filter((other) => sameNumber(other.districtId, property.districtId));
    let peers;
    let scope;
    if (sameDistrict.length >= 3) {
      peers = sameDistrict.map(unitPriceOf);
      scope = districtNameOf(property);
    } else {
      peers = sameKind.map(unitPriceOf);
      if (peers.length < 3) return undefined;
      scope = "TP.HCM";
    }
    const median = medianOf(peers);
    const rawGap = median > 0 ? (Math.abs(unitPrice - median) / median) * 100 : 0;
    const gapPercent = Math.round(rawGap);
    return {
      unitPrice,
      median,
      min: Math.min(...peers),
      max: Math.max(...peers),
      peerCount: peers.length,
      scope,
      gapPercent,
      suspicious: rawGap >= 50,
    };
  }

  function reviewFor(property) {
    const notes = [];
    const areaConflict = findAreaConflict(property);
    if (areaConflict) {
      notes.push({
        code: "AREA_CONFLICT",
        title: "Lệch diện tích",
        detail: `Ô diện tích ghi ${formatNumber(property.area)} m² nhưng mô tả ghi ${formatNumber(areaConflict.value)} m².`,
        quote: areaConflict.quote,
        suggestion: "Nhờ bạn kiểm tra lại diện tích và sửa cho khớp giữa mô tả với ô diện tích giúp mình nhé.",
      });
    }
    const duplicate = findDuplicate(property);
    if (duplicate) {
      notes.push({
        code: "DUPLICATE_TITLE",
        title: "Trùng tiêu đề cùng người đăng",
        detail: `Tài khoản này còn tin #${duplicate.id} cùng tiêu đề ở trạng thái ${duplicate.status}.`,
        relatedId: duplicate.id,
        suggestion: `Nhờ bạn kiểm tra xem tin #${duplicate.id} có phải cùng một bất động sản không và sửa tiêu đề cho rõ ràng giúp mình nhé.`,
      });
    }
    const price = priceCheckFor(property);
    return price ? { notes, price } : { notes };
  }

  function nextPropertyId() {
    return Math.max(0, ...items.map((property) => Number(property.id) || 0)) + 1;
  }

  function paged(list, page, size) {
    const total = list.length;
    const totalPages = Math.ceil(total / size);
    return { items: list.slice((page - 1) * size, page * size), total, totalPages };
  }

  function pageParams(query, defaultSize = 12) {
    const rawPage = Number(query.get("page") || 1);
    const rawSize = Number(query.get("size") || defaultSize);
    const page = Math.max(1, Number.isFinite(rawPage) ? Math.floor(rawPage) : 1);
    const size = clamp(Number.isFinite(rawSize) ? Math.floor(rawSize) : defaultSize, 1, 100);
    return { page, size };
  }

  function handleStaffWorkload() {
    const today = todayDate();
    const todayText = dateStr(today);
    const week = getWeek(dateStr(mondayOf(today)));
    const seconds = nowSeconds();
    const activeShift = seconds >= timeSeconds(shiftHours.firstStart) && seconds < timeSeconds(shiftHours.firstEnd) ? 1
      : seconds >= timeSeconds(shiftHours.secondStart) && seconds < timeSeconds(shiftHours.secondEnd) ? 2 : 0;
    const assignedToday = activeShift ? new Set(week.assignments[slotKey(todayText, activeShift)] || []) : new Set();
    const list = staffAccounts.map((user) => {
      const profile = staffProfiles.get(user.id);
      const waiting = items.filter((property) => property.status === PENDING && (assignments.properties.get(property.id) || []).includes(user.id)).length;
      return {
        id: user.id,
        name: user.fullname || user.username,
        username: user.username,
        onDuty: activeShift > 0 && user.status === 1 && profile?.enabled !== false && assignedToday.has(user.id),
        waiting,
      };
    });
    list.sort((a, b) => Number(b.onDuty) - Number(a.onDuty) || a.waiting - b.waiting || a.name.localeCompare(b.name, "vi"));
    return { status: 200, body: list };
  }

  function handleWorkspace(role) {
    const isAdmin = role === "ROLE_ADMIN";
    const actor = isAdmin ? adminAccount : staffIdentity;
    const today = todayDate();
    const todayText = dateStr(today);
    const week = getWeek(dateStr(mondayOf(today)));
    const seconds = nowSeconds();
    const todayShifts = [
      { start: shiftHours.firstStart, end: shiftHours.firstEnd },
      { start: shiftHours.secondStart, end: shiftHours.secondEnd },
    ].map((shift, index) => {
      const people = (week.assignments[slotKey(todayText, index + 1)] || [])
        .map((id) => users.find((user) => user.id === id))
        .filter(Boolean)
        .sort((a, b) => (a.fullname || a.username).localeCompare(b.fullname || b.username, "vi"))
        .map((user) => ({ name: user.fullname || user.username, self: !isAdmin && staffIdentity?.id === user.id }));
      return {
        start: shift.start,
        end: shift.end,
        current: seconds >= timeSeconds(shift.start) && seconds < timeSeconds(shift.end),
        people,
      };
    });
    return {
      status: 200,
      body: {
        name: actor?.fullname || actor?.username || (isAdmin ? "Quản trị viên" : "Nhân viên"),
        avatar: actor?.avatar || fallbackAvatar,
        admin: isAdmin,
        waiting: items.filter((property) => property.status === PENDING).length,
        today: todayShifts,
      },
    };
  }

  function scheduleFor(role, weekValue) {
    const today = todayDate();
    const todayText = dateStr(today);
    const requested = parseDate(weekValue) || today;
    const weekStart = dateStr(mondayOf(requested));
    const week = getWeek(weekStart);
    const seconds = nowSeconds();
    const shifts = [1, 2].map((number) => {
      const start = number === 1 ? shiftHours.firstStart : shiftHours.secondStart;
      const end = number === 1 ? shiftHours.firstEnd : shiftHours.secondEnd;
      const cells = Array.from({ length: 7 }, (_, dayOffset) => {
        const date = dateStr(addDays(parseDate(weekStart), dayOffset));
        const isToday = date === todayText;
        const people = (week.assignments[slotKey(date, number)] || [])
          .map((id) => users.find((user) => user.id === id))
          .filter(Boolean)
          .sort((a, b) => (a.fullname || a.username).localeCompare(b.fullname || b.username, "vi"))
          .map((user) => staffPerson(user, week, role));
        return {
          date,
          label: DAY_LABELS[dayOffset],
          today: isToday,
          current: isToday && seconds >= timeSeconds(start) && seconds < timeSeconds(end),
          people,
        };
      });
      return { number, start, end, cells };
    });
    const hasAssignments = Object.values(week.assignments).some((ids) => ids.length > 0);
    const weekBody = {
      start: week.start,
      end: week.end,
      source: week.source,
      ...(week.sourceWeek ? { sourceWeek: week.sourceWeek } : {}),
      preview: false,
      version: week.version,
      shifts,
      ...(hasAssignments ? {} : { warning: "Tuần chưa có người được phân công trực." }),
    };
    const result = { week: weekBody, editable: role === "ROLE_ADMIN" && weekStart > todayText };
    if (role === "ROLE_ADMIN") result.configuration = { ...shiftHours };
    return result;
  }

  function slotList(body) {
    const from = parseDate(body?.from);
    const to = parseDate(body?.to);
    if (!from || !to || to < from || (to - from) / DAY > 366) return { error: "Chọn khoảng ngày hợp lệ, tối đa 366 ngày." };
    const days = [...new Set(listOf(body?.days))].filter((day) => day >= 1 && day <= 7);
    const shifts = [...new Set(listOf(body?.shifts))].filter((shift) => shift === 1 || shift === 2).sort();
    if (!days.length || !shifts.length) return { error: "Chọn ít nhất một thứ và một ca hợp lệ." };
    return { from, to, days, shifts };
  }

  function computeSlots(staffId, range) {
    const slots = [];
    const weekStarts = new Set();
    for (let date = range.from; date <= range.to; date = addDays(date, 1)) {
      const dayOfWeek = date.getDay() || 7;
      if (!range.days.includes(dayOfWeek)) continue;
      const dateText = dateStr(date);
      const weekStart = dateStr(mondayOf(date));
      weekStarts.add(weekStart);
      const week = getWeek(weekStart);
      for (const shift of range.shifts) {
        slots.push({
          date: dateText,
          shift,
          exists: (week.assignments[slotKey(dateText, shift)] || []).includes(staffId),
        });
      }
    }
    const versions = [`config=${shiftHours.version}`, ...[...weekStarts].sort().map((start) => `${start}=${getWeek(start).version}`)].join(";");
    return { slots, versions };
  }

  function handleRequest({ method, path, query, body, form, role }) {
    let rawPath = typeof path === "string" ? path : "";
    const rawQuery = rawPath.includes("?") ? rawPath.slice(rawPath.indexOf("?")) : "";
    if (rawPath.includes("?")) rawPath = rawPath.slice(0, rawPath.indexOf("?"));
    if (rawPath.startsWith("/api/secure/admin")) rawPath = rawPath.slice("/api/secure/admin".length) || "/";
    else if (rawPath.startsWith("/secure/admin")) rawPath = rawPath.slice("/secure/admin".length) || "/";
    if (!rawPath.startsWith("/")) rawPath = `/${rawPath}`;
    if (rawPath.length > 1) rawPath = rawPath.replace(/\/+$/, "");
    const route = rawPath;
    const root = route.split("/")[1];
    if (!ADMIN_ROOTS.has(root)) return undefined;
    const queryParams = query instanceof URLSearchParams ? query : new URLSearchParams(query || rawQuery.replace(/^\?/, ""));
    const verb = String(method || "GET").toUpperCase();
    if (role === "ROLE_STAFF" && !STAFF_ALLOWED.some(([allowedMethod, pattern]) => verb === allowedMethod && pattern.test(route))) {
      return { status: 403, body: { message: FORBIDDEN } };
    }
    const payload = body && typeof body === "object" ? body : {};
    const text = (key) => {
      const value = queryParams.get(key);
      return value == null ? "" : value.trim();
    };
    const numberQuery = (key) => {
      const value = queryParams.get(key);
      if (value == null || value === "") return undefined;
      const parsed = Number(value);
      return Number.isNaN(parsed) ? undefined : parsed;
    };
    const formValue = (key) => {
      if (!form) return undefined;
      if (typeof form.get === "function") return form.get(key) ?? undefined;
      const value = form[key];
      return Array.isArray(value) ? value[0] : value;
    };

    if (verb === "GET" && route === "/workspace") return handleWorkspace(role);
    if (verb === "GET" && route === "/overview") {
      return {
        status: 200,
        body: {
          live: items.filter((property) => property.status === PUBLISHED).length,
          users: users.length,
          interactions: interactions.length,
        },
      };
    }
    if (verb === "GET" && route === "/stats") {
      const kind = queryParams.get("kind") || "properties";
      const year = Number(queryParams.get("year") || 0) || 0;
      const bases = {
        properties: [12, 18, 9, 24],
        users: [5, 8, 6, 11],
        interactions: [20, 31, 25, 40],
      };
      const base = bases[kind] || bases.properties;
      return {
        status: 200,
        body: { data: base.map((value, index) => Math.max(0, value + ((Math.abs(year) * (index + 3) + index * 7) % 11) - 5)) },
      };
    }

    if (verb === "GET" && route === "/properties") {
      const { page, size } = pageParams(queryParams);
      const status = text("status");
      const title = text("title").toLowerCase();
      const typeId = numberQuery("typeId");
      const categoryId = numberQuery("categoryId");
      const districtId = numberQuery("districtId");
      const oldestFirst = ["true", "1"].includes(String(queryParams.get("oldestFirst") || "").toLowerCase());
      const filtered = items.filter((property) =>
        (!status || property.status === status)
        && (!title || String(property.title || "").toLowerCase().includes(title))
        && (typeId === undefined || sameNumber(property.typeId, typeId))
        && (categoryId === undefined || sameNumber(property.categoryId, categoryId))
        && (districtId === undefined || sameNumber(property.districtId, districtId)));
      filtered.sort((a, b) => (oldestFirst ? Number(a.id) - Number(b.id) : Number(b.id) - Number(a.id)));
      return { status: 200, body: paged(filtered, page, size) };
    }
    if (verb === "GET" && route === "/properties/counts") {
      const counts = {};
      for (const status of STATUSES) counts[status] = items.filter((property) => property.status === status).length;
      return { status: 200, body: counts };
    }
    let match = /^\/properties\/(\d+)\/review$/.exec(route);
    if (verb === "GET" && match) {
      const property = items.find((item) => Number(item.id) === Number(match[1]));
      if (!property) return fail(404, "Không tìm thấy tin đăng.", "NOT_FOUND");
      return { status: 200, body: reviewFor(property) };
    }
    match = /^\/properties\/(\d+)$/.exec(route);
    if (verb === "GET" && match) {
      const property = items.find((item) => Number(item.id) === Number(match[1]));
      if (!property) return fail(404, "Không tìm thấy tin đăng.", "NOT_FOUND");
      return { status: 200, body: property };
    }
    if (verb === "POST" && route === "/properties") {
      const wrong = {
        ...(!(Number(payload.price) > 0) && { price: "Giá phải lớn hơn 0." }),
        ...(!(Number(payload.area) > 0) && { area: "Diện tích phải lớn hơn 0." }),
      };
      if (Object.keys(wrong).length) return fail(400, "Hãy kiểm tra lại các ô được đánh dấu.", "VALIDATION_ERROR", wrong);
      const id = payload.id == null ? undefined : Number(payload.id);
      if (id !== undefined) {
        const current = items.find((item) => Number(item.id) === id);
        if (!current) return fail(404, "Không tìm thấy tin đăng.", "NOT_FOUND");
        if (payload.reviewVersion != null && Number(payload.reviewVersion) !== Number(current.reviewVersion ?? 0)) {
          return fail(409, "Tin này vừa được người khác xử lý.", "CONFLICT");
        }
        const nextStatus = payload.status ?? current.status;
        const reason = payload.rejectionReason ?? (nextStatus === current.status ? current.rejectionReason : undefined);
        if (nextStatus === REJECTED && !String(reason ?? "").trim()) {
          return fail(422, "Hãy nhập lý do từ chối.", "VALIDATION_ERROR", { rejectionReason: "Hãy nhập lý do từ chối." });
        }
        Object.assign(current, payload, { id });
        if (nextStatus === REJECTED) current.rejectionReason = String(reason).trim();
        else if (nextStatus === PUBLISHED) current.rejectionReason = undefined;
        if (payload.status && [PUBLISHED, REJECTED].includes(nextStatus)) current.reviewedAt = Date.now();
        if (Array.isArray(current.images) && current.images.length && payload.image === undefined) current.image = current.images[0];
        if (payload.typeId != null && payload.typeName === undefined) {
          const type = catalogs.types.find((item) => sameNumber(item.id, payload.typeId));
          if (type) current.typeName = type.name;
        }
        if (payload.categoryId != null && payload.categoryName === undefined) {
          const category = catalogs.categories.find((item) => sameNumber(item.id, payload.categoryId));
          if (category) current.categoryName = category.name;
        }
        current.reviewVersion = Number(current.reviewVersion ?? 0) + 1;
        return noContent();
      }
      const nextStatus = payload.status || PENDING;
      if (nextStatus === REJECTED && !String(payload.rejectionReason ?? "").trim()) {
        return fail(422, "Hãy nhập lý do từ chối.", "VALIDATION_ERROR", { rejectionReason: "Hãy nhập lý do từ chối." });
      }
      const owner = payload.userId != null ? users.find((user) => user.id === Number(payload.userId)) : undefined;
      const created = {
        ...payload,
        id: nextPropertyId(),
        userId: payload.userId ?? owner?.id,
        userFullname: payload.userFullname ?? owner?.fullname,
        userEmail: payload.userEmail ?? owner?.email,
        userPhone: payload.userPhone ?? owner?.phone,
        userAvatar: payload.userAvatar ?? owner?.avatar,
        status: nextStatus,
        rejectionReason: nextStatus === REJECTED ? String(payload.rejectionReason).trim() : payload.rejectionReason,
        createdDate: payload.createdDate ?? Date.now(),
        reviewVersion: 0,
      };
      if (Array.isArray(created.images) && created.images.length && created.image === undefined) created.image = created.images[0];
      if (created.typeId != null && !created.typeName) {
        const type = catalogs.types.find((item) => sameNumber(item.id, created.typeId));
        if (type) created.typeName = type.name;
      }
      if (created.categoryId != null && !created.categoryName) {
        const category = catalogs.categories.find((item) => sameNumber(item.id, created.categoryId));
        if (category) created.categoryName = category.name;
      }
      items.push(created);
      return noContent();
    }
    match = /^\/properties\/(\d+)$/.exec(route);
    if (verb === "DELETE" && match) {
      const property = items.find((item) => Number(item.id) === Number(match[1]));
      if (!property) return fail(404, "Không tìm thấy tin đăng.", "NOT_FOUND");
      property.status = DELETED;
      return noContent();
    }

    if (verb === "GET" && route === "/interactions") {
      const { page, size } = pageParams(queryParams, 15);
      const username = text("username").toLowerCase();
      const title = text("title").toLowerCase();
      const keyword = text("keyword").toLowerCase();
      const interactionTypeId = numberQuery("interactionTypeId");
      const staffId = numberQuery("staffId");
      const propertyId = numberQuery("propertyId");
      const senderId = numberQuery("senderId");
      const statusFilter = numberQuery("status");
      const filtered = interactions.filter((interaction) =>
        (!username || String(interaction.senderUsername || "").toLowerCase().includes(username) || String(interaction.receiverUsername || "").toLowerCase().includes(username))
        && (!title || String(interaction.propertyTitle || "").toLowerCase().includes(title))
        && (!keyword || [interaction.message, interaction.senderFullname, interaction.propertyTitle].some((value) => String(value || "").toLowerCase().includes(keyword)))
        && (interactionTypeId === undefined || sameNumber(interaction.interactionTypeId, interactionTypeId))
        && (propertyId === undefined || sameNumber(interaction.propertyId, propertyId))
        && (senderId === undefined || sameNumber(interaction.senderId, senderId))
        && (statusFilter === undefined || sameNumber(interaction.status, statusFilter))
        && (staffId === undefined || (assignments.interactions.get(Number(interaction.id)) || []).includes(staffId)));
      filtered.sort((a, b) => Number(b.id) - Number(a.id));
      const rows = filtered.map((interaction) => {
        const property = items.find((item) => Number(item.id) === Number(interaction.propertyId));
        return property ? { ...interaction, propertyTitle: property.title } : { ...interaction };
      });
      return { status: 200, body: paged(rows, page, size) };
    }
    if (verb === "POST" && route === "/interactions") {
      const id = payload.id == null ? undefined : Number(payload.id);
      const current = id === undefined ? undefined : interactions.find((item) => Number(item.id) === id);
      if (id !== undefined && !current) return fail(404, "Không tìm thấy liên hệ.", "NOT_FOUND");
      const target = current || { id: id ?? Math.max(0, ...interactions.map((item) => Number(item.id) || 0)) + 1, status: 1, createdDate: Date.now() };
      Object.assign(target, payload, { id: target.id });
      const property = target.propertyId != null ? items.find((item) => Number(item.id) === Number(target.propertyId)) : undefined;
      if (property) target.propertyTitle = property.title;
      const sender = target.senderId != null ? users.find((user) => user.id === Number(target.senderId)) : undefined;
      if (sender) {
        target.senderFullname ??= sender.fullname;
        target.senderUsername ??= sender.username;
        target.senderPhone ??= sender.phone;
        target.senderEmail ??= sender.email;
      }
      const receiver = target.receiverId != null ? users.find((user) => user.id === Number(target.receiverId)) : undefined;
      if (receiver) target.receiverUsername ??= receiver.username;
      const type = interactionTypes.find((item) => sameNumber(item.id, target.interactionTypeId))
        || interactionTypes.find((item) => item.name === target.interactionTypeName);
      if (type) {
        target.interactionTypeId = type.id;
        target.interactionTypeName = type.name;
      }
      if (!String(target.message || "").trim()) target.message = target.interactionTypeName || "Liên hệ";
      if (target.status == null) target.status = 1;
      if (id === undefined) interactions.push(target);
      return noContent();
    }
    match = /^\/interactions\/(\d+)$/.exec(route);
    if (verb === "DELETE" && match) {
      const interaction = interactions.find((item) => Number(item.id) === Number(match[1]));
      if (!interaction) return fail(404, "Không tìm thấy liên hệ.", "NOT_FOUND");
      interaction.status = 0;
      return noContent();
    }

    if (verb === "GET" && route === "/users/options") {
      return {
        status: 200,
        body: users.map((user) => ({ id: user.id, name: user.fullname || user.username, username: user.username })),
      };
    }
    if (verb === "GET" && route === "/users") {
      const { page, size } = pageParams(queryParams, 15);
      const username = text("username").toLowerCase();
      const fullname = text("fullname").toLowerCase();
      const email = text("email").toLowerCase();
      const phone = text("phone").toLowerCase();
      const roleId = numberQuery("roleId");
      const filtered = users.filter((user) =>
        (!username || String(user.username || "").toLowerCase().includes(username))
        && (!fullname || String(user.fullname || "").toLowerCase().includes(fullname))
        && (!email || String(user.email || "").toLowerCase().includes(email))
        && (!phone || String(user.phone || "").toLowerCase().includes(phone))
        && (roleId === undefined || sameNumber(user.roleId, roleId)));
      filtered.sort((a, b) => Number(b.id) - Number(a.id));
      return { status: 200, body: paged(filtered.map((user) => ({ ...user })), page, size) };
    }
    if (verb === "POST" && route === "/users") {
      const id = formValue("id") != null && formValue("id") !== "" ? Number(formValue("id")) : undefined;
      const rawUsername = formValue("username");
      const username = rawUsername == null ? undefined : String(rawUsername).trim();
      const current = id === undefined ? undefined : users.find((user) => user.id === id);
      if (id !== undefined && !current) return fail(404, "Không tìm thấy tài khoản.", "NOT_FOUND");
      if (current === undefined && username && users.some((user) => user.username === username)) {
        return { status: 400, body: { message: "Tên đăng nhập đã được dùng.", data: { username: "Tên đăng nhập đã được dùng." } } };
      }
      const roleValue = formValue("roleId");
      const roleCodeValue = formValue("roleCode");
      let role = ROLE_LIST.find((item) => roleCodeValue && (item.code === roleCodeValue || item.code === `ROLE_${roleCodeValue}`));
      if (!role && roleValue != null && roleValue !== "") role = ROLE_LIST.find((item) => sameNumber(item.id, roleValue));
      if (!role && current) role = ROLE_LIST.find((item) => item.id === current.roleId);
      if (!role) role = ROLE_LIST[2];
      const statusValue = formValue("status");
      const status = statusValue === undefined || statusValue === "" ? (current?.status ?? 1) : Number(statusValue) || 0;
      const phone = formValue("phone");
      const emailValue = formValue("email");
      const fullnameValue = formValue("fullname");
      const avatarValue = formValue("avatar");
      const next = current || { id: nextUserId++, createdDate: Date.now() };
      if (username !== undefined && username !== "") next.username = username;
      else if (!next.username) next.username = `user${next.id}`;
      if (fullnameValue !== undefined) next.fullname = String(fullnameValue).trim();
      else if (!next.fullname) next.fullname = next.username;
      if (emailValue !== undefined) next.email = String(emailValue).trim();
      else if (!next.email) next.email = `${next.username}@example.com`;
      if (phone !== undefined) next.phone = String(phone).trim();
      else if (!next.phone) next.phone = `0902${String(next.id).padStart(6, "0").slice(-6)}`;
      if (avatarValue !== undefined) next.avatar = String(avatarValue);
      else if (!next.avatar) next.avatar = avatars.length ? avatars[users.length % avatars.length] : fallbackAvatar;
      next.roleId = role.id;
      next.roleName = role.name;
      next.roleCode = role.code;
      next.status = status;
      if (!current) users.push(next);
      // Đổi vai trò thì danh sách nhân viên đổi theo, giống máy chủ thật.
      const staffIndex = staffAccounts.findIndex((user) => user.id === next.id);
      if (next.roleCode === "ROLE_STAFF" && staffIndex < 0) {
        staffAccounts.push(next);
        staffProfiles.set(next.id, { email: next.email || "", enabled: false, version: 0 });
      } else if (next.roleCode !== "ROLE_STAFF" && staffIndex >= 0) staffAccounts.splice(staffIndex, 1);
      return noContent();
    }
    match = /^\/users\/(\d+)$/.exec(route);
    if (verb === "DELETE" && match) {
      const user = users.find((item) => item.id === Number(match[1]));
      if (!user) return fail(404, "Không tìm thấy tài khoản.", "NOT_FOUND");
      user.status = 0;
      return noContent();
    }

    if (verb === "GET" && route === "/staff/workload") return handleStaffWorkload();
    if (verb === "GET" && route === "/staff") {
      const requested = parseDate(queryParams.get("week")) || todayDate();
      const week = getWeek(dateStr(mondayOf(requested)));
      const search = text("q").toLowerCase();
      const enabled = queryParams.has("enabled") && queryParams.get("enabled") !== "" ? queryParams.get("enabled") === "true" : undefined;
      const list = staffAccounts
        .map((user) => staffPerson(user, week, role))
        .filter((person) => enabled === undefined || person.enabled === enabled)
        .filter((person) => !search || `${person.name} ${person.username} ${person.email}`.toLowerCase().includes(search))
        .sort((a, b) => a.name.localeCompare(b.name, "vi"));
      return { status: 200, body: list };
    }
    match = /^\/staff\/(\d+)\/profile$/.exec(route);
    if (verb === "PUT" && match) {
      const user = staffAccounts.find((item) => item.id === Number(match[1]));
      if (!user) return fail(404, "Không tìm thấy nhân viên.", "NOT_FOUND");
      const profile = staffProfiles.get(user.id);
      if (payload.version != null && Number(payload.version) !== profile.version) {
        return fail(409, "Lịch hoặc nhân viên vừa được người khác sửa. Hãy tải lại trước khi lưu.", "SCHEDULE_CONFLICT");
      }
      if (payload.email !== undefined) profile.email = String(payload.email || "").trim();
      if (payload.enabled !== undefined) profile.enabled = Boolean(payload.enabled);
      profile.version += 1;
      return noContent();
    }
    match = /^\/staff\/(\d+)\/assignments\/preview$/.exec(route);
    if (verb === "POST" && match) {
      const staffId = Number(match[1]);
      if (!staffAccounts.some((user) => user.id === staffId)) return fail(404, "Không tìm thấy nhân viên.", "NOT_FOUND");
      const range = slotList(payload);
      if (range.error) return fail(422, range.error, "VALIDATION_ERROR", { schedule: range.error });
      const { slots, versions } = computeSlots(staffId, range);
      return {
        status: 200,
        body: {
          staffId,
          from: payload.from,
          to: payload.to,
          days: range.days,
          shifts: range.shifts,
          remove: Boolean(payload.remove),
          slots,
          versions,
        },
      };
    }
    match = /^\/staff\/(\d+)\/assignments$/.exec(route);
    if (verb === "POST" && match) {
      const staffId = Number(match[1]);
      if (!staffAccounts.some((user) => user.id === staffId)) return fail(404, "Không tìm thấy nhân viên.", "NOT_FOUND");
      const range = slotList(payload);
      if (range.error) return fail(422, range.error, "VALIDATION_ERROR", { schedule: range.error });
      const { slots } = computeSlots(staffId, range);
      const remove = Boolean(payload.remove);
      const touchedWeeks = new Set();
      let changed = 0;
      for (const slot of slots) {
        const weekStart = dateStr(mondayOf(parseDate(slot.date)));
        const week = getWeek(weekStart);
        const key = slotKey(slot.date, slot.shift);
        const current = week.assignments[key] || [];
        if (remove) {
          if (current.includes(staffId)) {
            week.assignments[key] = current.filter((id) => id !== staffId);
            changed += 1;
            touchedWeeks.add(weekStart);
          }
        } else if (!current.includes(staffId)) {
          week.assignments[key] = [...current, staffId];
          changed += 1;
          touchedWeeks.add(weekStart);
        }
      }
      for (const weekStart of touchedWeeks) {
        const week = getWeek(weekStart);
        week.source = "MANUAL";
        week.sourceWeek = undefined;
        week.version += 1;
      }
      return {
        status: 200,
        body: { message: `Đã ${remove ? "gỡ" : "thêm"} ${changed} phân công; bỏ qua ${slots.length - changed} ô không thay đổi.` },
      };
    }

    if (verb === "GET" && route === "/schedule") {
      return { status: 200, body: scheduleFor(role, queryParams.get("week")) };
    }
    if (verb === "POST" && route === "/schedule/copy") {
      const requested = parseDate(payload.week) || todayDate();
      const weekStart = dateStr(mondayOf(requested));
      if (weekStart <= dateStr(todayDate())) {
        return fail(422, "Chỉ sao chép/để trống toàn tuần chưa bắt đầu. Tuần đang chạy: gỡ từng ca tương lai ở chi tiết nhân viên.", "VALIDATION_ERROR");
      }
      const target = getWeek(weekStart);
      if (payload.version != null && Number(payload.version) !== target.version) {
        return fail(409, "Lịch đã thay đổi. Vui lòng tải lại và xem trước lần nữa.", "SCHEDULE_CONFLICT");
      }
      target.assignments = {};
      if (payload.empty) {
        target.source = "EMPTY";
        target.sourceWeek = undefined;
      } else {
        const previousStart = dateStr(addDays(parseDate(weekStart), -7));
        const previous = getWeek(previousStart);
        for (let day = 0; day < 7; day++) {
          const fromDate = dateStr(addDays(parseDate(previousStart), day));
          const toDate = dateStr(addDays(parseDate(weekStart), day));
          for (let shift = 1; shift <= 2; shift++) {
            target.assignments[slotKey(toDate, shift)] = [...(previous.assignments[slotKey(fromDate, shift)] || [])];
          }
        }
        target.source = "INHERITED";
        target.sourceWeek = previousStart;
      }
      target.version += 1;
      return noContent();
    }
    if (verb === "PUT" && route === "/schedule/configuration") {
      if (payload.version != null && Number(payload.version) !== shiftHours.version) {
        return fail(409, "Lịch hoặc nhân viên vừa được người khác sửa. Hãy tải lại trước khi lưu.", "SCHEDULE_CONFLICT");
      }
      const firstStart = normalizeTime(payload.firstStart, shiftHours.firstStart);
      const firstEnd = normalizeTime(payload.firstEnd, shiftHours.firstEnd);
      const secondStart = normalizeTime(payload.secondStart, shiftHours.secondStart);
      const secondEnd = normalizeTime(payload.secondEnd, shiftHours.secondEnd);
      if (timeSeconds(firstStart) >= timeSeconds(firstEnd) || timeSeconds(secondStart) >= timeSeconds(secondEnd) || timeSeconds(firstEnd) > timeSeconds(secondStart)) {
        return fail(422, "Hai ca phải đúng thứ tự, không trùng giờ và không qua ngày.", "VALIDATION_ERROR", { schedule: "Hai ca phải đúng thứ tự, không trùng giờ và không qua ngày." });
      }
      Object.assign(shiftHours, { firstStart, firstEnd, secondStart, secondEnd, version: shiftHours.version + 1 });
      return noContent();
    }

    match = /^\/catalogs\/([^/]+)$/.exec(route);
    if (verb === "GET" && match) {
      const list = catalogs[match[1]];
      if (!list) return fail(404, "Danh mục không tồn tại.", "NOT_FOUND");
      return { status: 200, body: list.map((item) => ({ ...item })) };
    }
    if (verb === "POST" && match) {
      const list = catalogs[match[1]];
      if (!list) return fail(404, "Danh mục không tồn tại.", "NOT_FOUND");
      const id = payload.id == null ? undefined : Number(payload.id);
      const current = id === undefined ? undefined : list.find((item) => Number(item.id) === id);
      const name = payload.name !== undefined ? String(payload.name) : current?.name || "Mục mới";
      const next = current || { id: id ?? Math.max(0, ...list.map((item) => Number(item.id) || 0)) + 1 };
      next.name = name;
      next.code = payload.code !== undefined ? codeOf(payload.code) : current?.code || codeOf(name);
      if (match[1] === "wards") {
        const districtId = payload.districtId !== undefined ? Number(payload.districtId) : next.districtId;
        next.districtId = districtId;
        next.districtName = payload.districtName !== undefined
          ? String(payload.districtName)
          : next.districtName || catalogs.districts.find((item) => sameNumber(item.id, districtId))?.name || "";
      }
      if (!current) list.push(next);
      return noContent();
    }
    match = /^\/catalogs\/([^/]+)\/(\d+)$/.exec(route);
    if (verb === "DELETE" && match) {
      const list = catalogs[match[1]];
      if (!list) return fail(404, "Danh mục không tồn tại.", "NOT_FOUND");
      const used = { types: "typeId", categories: "categoryId", districts: "districtId", wards: "wardId" }[match[1]];
      if (used && items.some((item) => sameNumber(item[used], match[2]))) return fail(409, "Mục này đang được dùng nên không xóa được.", "IN_USE");
      catalogs[match[1]] = list.filter((item) => Number(item.id) !== Number(match[2]));
      return noContent();
    }

    match = /^\/(properties|interactions|users)\/(\d+)\/staff$/.exec(route);
    if (match && (verb === "GET" || verb === "PUT")) {
      const kind = match[1];
      const targetId = Number(match[2]);
      if (verb === "GET") return { status: 200, body: [...(assignments[kind].get(targetId) || [])] };
      const staffIds = Array.isArray(payload.staffIds) ? payload.staffIds.map(Number).filter(Number.isFinite) : [];
      assignments[kind].set(targetId, [...new Set(staffIds)]);
      return noContent();
    }

    return fail(404, "Máy chủ mẫu chưa có API này.", "NOT_FOUND");
  }

  return handleRequest;
}
