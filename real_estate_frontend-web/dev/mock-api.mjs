// Máy chủ giả để xem và kiểm thử giao diện khi không có MySQL, Spring Boot và FastAPI.
// Toàn bộ dữ liệu bên dưới là dữ liệu mẫu, chỉ nằm trong bộ nhớ và không được đóng gói vào bản build.
// Chạy: npm run mock, rồi mở tab khác chạy npm run dev. Đăng nhập bằng tài khoản bất kỳ.
import { createHash } from "node:crypto";
import { createServer } from "node:http";

const API_PORT = Number(process.env.MOCK_API_PORT || 8080);
const AI_PORT = Number(process.env.MOCK_AI_PORT || 8000);
const DAY = 86_400_000;
const photo = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=75`;
const PHOTOS = {
  apartment: ["1502672260266-1c1ef2d93688", "1522708323590-d24dbb6b0267", "1560448204-e02f11c3d0e2", "1493809842364-78817add7ffb", "1484154218962-a197022b5858", "1505691938895-1758d7feb511"],
  house: ["1600585154340-be6161a56a0c", "1564013799919-ab600027ffc6", "1570129477492-45c003edd2be", "1568605114967-8130f3a36994", "1600596542815-ffad4c1539a9", "1580587771525-78b9dba3b914", "1613490493576-7fde63acd811"],
  inside: ["1600210492486-724fe5c67fb0", "1600607687939-ce8a6c25118c", "1586023492125-27b2c045efd7", "1600566753190-17f0baa2a6c3", "1600585152220-90363fe7e115"],
  land: ["1500382017468-9049fed747ef"],
};
const districts = ["Quận 1", "Quận 3", "Quận 7", "Quận 10", "Bình Thạnh", "Gò Vấp", "Phú Nhuận", "Tân Bình", "Thủ Đức", "Nhà Bè"].map((name, i) => ({ id: i + 1, name }));
const wards = districts.flatMap((d) => ["Phường 1", "Phường 5", "Phường 12"].map((name, i) => ({ id: d.id * 10 + i, name, districtName: d.name, districtId: d.id })));
const categories = [{ id: 1, name: "Căn hộ" }, { id: 2, name: "Nhà riêng" }, { id: 3, name: "Đất nền" }];
const types = [{ id: 1, name: "Mua bán" }, { id: 2, name: "Cho thuê" }];
const me = { id: 1, username: "demo", fullname: "Tài khoản mẫu", email: "demo@example.com", phone: "0900000001", avatar: "", roleCode: "USER" };
const seller = { id: 2, fullname: "Chủ tin mẫu", email: "chutin@example.com", phone: "0900000002" };

const rows = [
  ["Căn hộ 2 phòng ngủ nhìn ra kênh, có sẵn nội thất", 1, 1, 3, 3.15e9, 72, 2, 2, 1, "Đông Nam", "Sổ hồng"],
  ["Nhà phố 3 tầng hẻm xe hơi, gần chợ và trường học", 2, 1, 5, 7.8e9, 64, 4, 3, 3, "Nam", "Sổ hồng"],
  ["Cho thuê căn hộ studio mới bàn giao", 1, 2, 9, 7.5e6, 32, 1, 1, 1, "Đông", "Hợp đồng thuê"],
  ["Đất thổ cư mặt tiền đường nội bộ 8 m", 3, 1, 10, 4.2e9, 90, 0, 0, 0, "Tây Nam", "Sổ đỏ"],
  ["Căn hộ 3 phòng ngủ, ban công hướng sông", 1, 1, 9, 6.9e9, 105, 3, 2, 1, "Đông", "Hợp đồng mua bán"],
  ["Nhà nguyên căn cho gia đình thuê dài hạn", 2, 2, 6, 1.8e7, 80, 3, 2, 2, "Bắc", "Hợp đồng thuê"],
  ["Căn hộ 1 phòng ngủ gần công viên, đón nắng sáng", 1, 1, 4, 2.45e9, 48, 1, 1, 1, "Đông", "Sổ hồng"],
  ["Nhà góc hai mặt hẻm, phù hợp ở kết hợp làm việc", 2, 1, 7, 9.6e9, 88, 5, 4, 4, "Đông Bắc", "Sổ hồng"],
  ["Cho thuê căn hộ 2 phòng ngủ đầy đủ nội thất", 1, 2, 3, 1.5e7, 70, 2, 2, 1, "Nam", "Hợp đồng thuê"],
  ["Đất vuông vức trong khu dân cư hiện hữu", 3, 1, 9, 5.4e9, 120, 0, 0, 0, "Nam", "Sổ đỏ"],
  ["Nhà mới xây có sân thượng và giếng trời", 2, 1, 8, 8.25e9, 72, 4, 4, 4, "Tây", "Sổ hồng"],
  ["Căn hộ lầu cao nhìn toàn cảnh trung tâm", 1, 1, 1, 1.12e10, 98, 3, 2, 1, "Đông Nam", "Sổ hồng"],
  ["Phòng cho thuê riêng tư gần ga metro", 1, 2, 5, 5.5e6, 25, 1, 1, 1, "Bắc", "Hợp đồng thuê"],
  ["Nhà cấp 4 có sân trước rộng, tiện cải tạo và xây mới theo nhu cầu của gia đình nhiều thế hệ", 2, 1, 6, 5.1e9, 96, 2, 1, 1, "Tây Bắc", "Sổ hồng"],
  ["Căn hộ gần trường quốc tế, đã có người trông giữ", 1, 1, 3, 4.6e9, 84, 3, 2, 1, "Nam", "Sổ hồng"],
  ["Nhà phố cho thuê làm văn phòng nhỏ", 2, 2, 2, 4.2e7, 110, 4, 3, 3, "Đông", "Hợp đồng thuê"],
];
const now = Date.now();
const properties = Array.from({ length: 46 }, (_, i) => {
  const [title, categoryId, typeId, districtId, price, area, bed, bath, floor, direction, legal] = rows[i % rows.length];
  const round = Math.floor(i / rows.length);
  const ward = wards.filter((w) => w.districtId === districtId)[i % 3];
  const pool = categoryId === 1 ? PHOTOS.apartment : categoryId === 2 ? PHOTOS.house : PHOTOS.land;
  const images = categoryId === 3 ? [photo(pool[0])] : [pool[i % pool.length], ...PHOTOS.inside.slice(i % 3, i % 3 + 3)].map(photo);
  return {
    id: 100 + i, userId: i % 4 === 0 ? me.id : seller.id,
    userFullname: i % 4 === 0 ? me.fullname : seller.fullname, userEmail: i % 4 === 0 ? me.email : seller.email, userPhone: i % 4 === 0 ? me.phone : seller.phone,
    typeId, typeName: types[typeId - 1].name, categoryId, categoryName: categories[categoryId - 1].name,
    title: round ? `${title} (mẫu ${round + 1})` : title,
    description: "Đây là mô tả mẫu dùng để kiểm thử giao diện.\n\nNhà có ánh sáng tự nhiên, lối đi rộng và khu bếp tách biệt. Khu vực xung quanh có chợ, trường học và trạm xe buýt trong khoảng cách đi bộ.",
    address: `${12 + i} Đường số ${1 + i % 9}`, wardId: ward.id, districtId, city: "TP. Hồ Chí Minh",
    addressDetail: `${12 + i} Đường số ${1 + i % 9}, ${ward.name}, ${districts[districtId - 1].name}, TP. Hồ Chí Minh`,
    price: i === 9 ? undefined : Math.round(price * (1 + round * 0.06)), area, bedroomCount: bed || undefined, bathroomCount: bath || undefined, floorCount: floor || undefined,
    direction, legal, images: i === 11 ? [] : images, image: images[0], createdDate: now - i * DAY * 0.8,
    status: i % 4 === 0 && i % 12 === 4 ? "Chờ duyệt" : i % 4 === 0 && i % 12 === 8 ? "Từ chối" : "Đang mở bán",
    rejectionReason: i % 12 === 8 ? "Ảnh chưa rõ mặt tiền. Vui lòng bổ sung ảnh chụp ban ngày." : undefined, reviewedAt: i % 12 === 4 ? undefined : now - i * DAY * 0.5,
  };
}).reverse();
let favorites = [101, 105];
const messages = [
  { id: 1, propertyId: 101, senderId: 1, receiverId: 2, senderName: me.fullname, message: "Chào anh/chị, nhà còn không ạ?", createdDate: now - 3_600_000 * 5 },
  { id: 2, propertyId: 101, senderId: 2, receiverId: 1, senderName: seller.fullname, message: "Chào bạn, nhà vẫn còn. Bạn muốn xem vào ngày nào?", createdDate: now - 3_600_000 * 4 },
  { id: 3, propertyId: 100, senderId: 3, receiverId: 1, senderName: "Khách mẫu A", message: "Mình muốn hỏi thêm về pháp lý của căn hộ.", createdDate: now - 3_600_000 * 2 },
];
const appointments = [{ id: 1, propertyId: 100, sellerId: 1, customerId: 3, messageId: 3, scheduledAt: new Date(now + DAY * 2).toISOString(), timeZone: "Asia/Ho_Chi_Minh", origin: "CUSTOMER", status: "PENDING", note: "Đi cùng gia đình" }];
const customers = ["Khách mẫu A", "Khách mẫu B", "Khách mẫu C"].map((name, i) => ({
  customerId: 3 + i, customerUsername: `khachmau${i + 1}`, customerFullname: name, customerPhone: `090000001${i}`, customerEmail: `khach${i + 1}@example.com`,
  propertyId: 100, propertyTitle: rows[0][0], latestChannelCode: "CHAT", latestChannelName: ["Nhắn tin", "Đặt lịch xem", "Yêu cầu gọi lại"][i],
  latestMessage: ["Mình muốn hỏi thêm về pháp lý của căn hộ.", "Đặt lịch xem cuối tuần này.", "Nhờ gọi lại sau 18 giờ."][i], status: i === 2 ? 0 : 1, totalActivities: 3 - i, lastActivityAt: now - (i + 1) * 7_200_000,
}));

const ok = (data, message = "OK") => ({ message, data });
const paged = (items, page, limit) => ({ content: items.slice((page - 1) * limit, page * limit), currentPage: page, totalItems: items.length, totalPages: Math.ceil(items.length / limit) });
const mine = () => properties.filter((p) => p.userId === me.id);
const visible = () => properties.filter((p) => p.status === "Đang mở bán");
const b64 = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const token = () => `${b64({ alg: "none" })}.${b64({ id: me.id, sub: me.username, exp: Math.floor(Date.now() / 1000) + 86_400 })}.mau`;

const areaNames = (p) => [wards.find((w) => w.id === p.wardId).name, districts[p.districtId - 1].name];
function search(q) {
  const text = (key) => q.get(key)?.trim().toLowerCase();
  const number = (key) => (q.get(key) ? Number(q.get(key)) : undefined);
  return visible().filter((p) =>
    ["title", "direction", "legal"].every((key) => !text(key) || p[key].toLowerCase().includes(text(key))) &&
    (!text("address") || p.address.toLowerCase().includes(text("address")) || areaNames(p).some((name) => name.toLowerCase().endsWith(text("address")))) &&
    ["area", "floorCount", "bedroomCount", "bathroomCount", "wardId", "districtId", "categoryId", "typeId"].every((key) => number(key) === undefined || p[key] === number(key)) &&
    (number("fromPrice") === undefined || (p.price ?? -1) >= number("fromPrice")) && (number("toPrice") === undefined || (p.price ?? Infinity) <= number("toPrice")));
}

const chatPartner = (id) => (id === seller.id ? seller.fullname : customers.find((c) => c.customerId === id)?.customerFullname || "Khách mẫu");
const routes = [
  ["POST", /^\/auth\/(login|clerk)$/, () => ({ token: token(), message: "OK" })],
  ["POST", /^\/auth\/.+$/, () => ({ message: "Đã nhận yêu cầu (máy chủ mẫu, không gửi email)." })],
  ["GET", /^\/properties$/, ({ q }) => ok(paged(search(q), Number(q.get("page") || 1), Number(q.get("limit") || 12)))],
  ["GET", /^\/secure\/properties\/(\d+)(\/mine)?$/, ({ m }) => ok(properties.find((p) => p.id === Number(m[1])))],
  ["GET", /^\/secure\/properties$/, ({ q }) => ok(q.has("page") ? paged(mine(), Number(q.get("page")), Number(q.get("limit") || 6)) : mine())],
  ["POST", /^\/secure\/properties(\/\d+\/resubmit)?$/, () => ok({ ...mine()[0], status: "Chờ duyệt" })],
  ["DELETE", /^\/secure\/properties\/(\d+)$/, ({ m }) => { properties.find((p) => p.id === Number(m[1])).status = "Đã xóa"; return ok(null); }],
  ["GET", /^\/secure\/property-options$/, () => ok({ types, categories, wards, districts })],
  ["GET", /^\/secure\/locations\/districts$/, () => ok(districts)],
  ["GET", /^\/secure\/locations\/districts\/(\d+)\/wards$/, ({ m }) => ok(wards.filter((w) => w.districtId === Number(m[1])))],
  ["GET", /^\/secure\/favorite-properties$/, () => ok(properties.filter((p) => favorites.includes(p.id)))],
  ["POST", /^\/secure\/favorite-properties$/, ({ body }) => { favorites = body.propertyIds || []; return ok(null); }],
  ["GET", /^\/secure\/profile$/, () => ok(me)],
  ["POST", /^\/secure\/update\/profile$/, () => ok(me)],
  ["GET", /^\/secure\/seller\/overview$/, () => ok({
    totalProperties: mine().length, publishedProperties: mine().filter((p) => p.status === "Đang mở bán").length, pendingProperties: mine().filter((p) => p.status === "Chờ duyệt").length,
    rejectedProperties: mine().filter((p) => p.status === "Từ chối").length, deletedProperties: 0, totalCustomers: customers.length, waitingCustomers: 2, recentProperties: mine().slice(0, 4), recentCustomers: customers,
  })],
  ["GET", /^\/secure\/seller\/customers$/, ({ q }) => ok(paged(customers.filter((c) => (!q.get("status") || c.status === Number(q.get("status"))) && (!q.get("propertyId") || c.propertyId === Number(q.get("propertyId"))) && (!q.get("keyword") || JSON.stringify(c).toLowerCase().includes(q.get("keyword").toLowerCase()))), Number(q.get("page") || 1), 10))],
  ["GET", /^\/secure\/seller\/customers\/(\d+)\/activities$/, ({ m }) => ok([1, 2].map((n) => ({ id: n, propertyId: 100, senderId: Number(m[1]), interactionTypeName: n === 1 ? "Nhắn tin" : "Đặt lịch xem", message: customers.find((c) => c.customerId === Number(m[1]))?.latestMessage, status: 1, createdDate: now - n * 7_200_000 })))],
  ["POST", /^\/secure\/seller\/customers\/completed$/, () => ok(null)],
  ["GET", /^\/secure\/chat\/conversations$/, () => {
    const last = new Map();
    for (const msg of messages) last.set(`${msg.propertyId}:${msg.senderId === me.id ? msg.receiverId : msg.senderId}`, msg);
    return ok([...last].map(([key, msg]) => { const [propertyId, partnerId] = key.split(":").map(Number);
      return { propertyId, propertyTitle: properties.find((p) => p.id === propertyId)?.title, partnerId, partnerFullname: chatPartner(partnerId), lastMessage: msg.message, lastMessageAt: msg.createdDate, lastMessageId: msg.id, lastSenderId: msg.senderId }; }).reverse());
  }],
  ["GET", /^\/secure\/chat\/properties\/(\d+)\/context$/, ({ m, q }) => { const p = properties.find((item) => item.id === Number(m[1])); const partnerId = Number(q.get("partnerId")); return ok({ propertyId: p.id, propertyTitle: p.title, partnerId, partnerName: chatPartner(partnerId), sellerId: p.userId }); }],
  ["GET", /^\/secure\/chat\/properties\/(\d+)\/messages$/, ({ m, q }) => ok(messages.filter((msg) => msg.propertyId === Number(m[1]) && [msg.senderId, msg.receiverId].includes(Number(q.get("partnerId")))).map((msg) => ({ ...msg, appointment: appointments.find((a) => a.messageId === msg.id) })))],
  ["POST", /^\/secure\/chat\/properties\/(\d+)\/messages$/, ({ m, body }) => { const msg = { id: messages.length + 1, propertyId: Number(m[1]), senderId: me.id, receiverId: body.partnerId, senderName: me.fullname, message: body.message, createdDate: Date.now() }; messages.push(msg); return ok(msg); }],
  ["GET", /^\/secure\/properties\/(\d+)\/appointments$/, ({ m, q }) => ok(appointments.filter((a) => a.propertyId === Number(m[1]) && (!q.get("customerId") || a.customerId === Number(q.get("customerId")))))],
  ["POST", /^\/secure\/properties\/(\d+)\/appointments$/, ({ m, body }) => {
    const p = properties.find((item) => item.id === Number(m[1])); const customerId = body.customerId || me.id;
    const item = { id: appointments.length + 1, propertyId: p.id, sellerId: p.userId, customerId, messageId: messages.length + 1, scheduledAt: new Date(`${body.date}T${body.time}:00+07:00`).toISOString(), timeZone: "Asia/Ho_Chi_Minh", origin: body.customerId ? "SELLER" : "CUSTOMER", status: "PENDING", note: body.note };
    appointments.push(item); messages.push({ id: item.messageId, propertyId: p.id, senderId: me.id, receiverId: body.customerId || p.userId, message: "Yêu cầu hẹn xem", createdDate: Date.now() }); return ok(item);
  }],
  ["POST", /^\/secure\/appointments\/(\d+)\/response$/, ({ m, body }) => ok(Object.assign(appointments.find((a) => a.id === Number(m[1])), { status: body.decision }))],
];

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "*" };
async function readJson(req) {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  try { return JSON.parse(raw); } catch { return {}; }
}

const api = createServer(async (req, res) => {
  if (req.method === "OPTIONS") return res.writeHead(204, cors).end();
  const url = new URL(req.url, "http://localhost");
  const path = url.pathname.replace(/^\/api/, "");
  const body = await readJson(req);
  const send = (status, value) => res.writeHead(status, { ...cors, "Content-Type": "application/json; charset=utf-8" }).end(JSON.stringify(value));
  if (path.startsWith("/secure/") && !req.headers.authorization) return send(401, { message: "Vui lòng đăng nhập." });
  await new Promise((resolve) => setTimeout(resolve, 180));
  for (const [method, pattern, handler] of routes) {
    const m = pattern.exec(path);
    if (req.method !== method || !m) continue;
    const result = handler({ m, q: url.searchParams, body });
    return result.data === undefined && !result.token && method === "GET" ? send(404, { message: "Không tìm thấy." }) : send(200, result);
  }
  console.log("Chưa có API mẫu:", req.method, path);
  return send(404, { message: "Máy chủ mẫu chưa có API này." });
});

// Bắt tay WebSocket và trả CONNECTED để giao diện chat hiện trạng thái đã kết nối.
api.on("upgrade", (req, socket) => {
  const accept = createHash("sha1").update(`${req.headers["sec-websocket-key"]}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`).digest("base64");
  const protocol = req.headers["sec-websocket-protocol"]?.split(",")[0].trim();
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n${protocol ? `Sec-WebSocket-Protocol: ${protocol}\r\n` : ""}\r\n`);
  socket.once("data", () => { const frame = Buffer.from("CONNECTED\nversion:1.2\nheart-beat:0,0\n\n\0"); socket.write(Buffer.concat([Buffer.from([0x81, frame.length]), frame])); });
  socket.on("error", () => {});
});

const fold = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
function understand(question) {
  const text = fold(question);
  const q = new URLSearchParams();
  const district = districts.find((d) => new RegExp(`${fold(d.name)}(?!\\d)`).test(text));
  if (district) q.set("districtId", district.id);
  const category = text.includes("can ho") ? 1 : /\bdat\b/.test(text) ? 3 : text.includes("nha") ? 2 : 0;
  if (category) q.set("categoryId", category);
  if (/\bthue\b/.test(text)) q.set("typeId", 2); else if (/\bmua\b/.test(text)) q.set("typeId", 1);
  const bed = /(\d+)\s*(phong ngu|pn)/.exec(text); if (bed) q.set("bedroomCount", bed[1]);
  const max = /(duoi|khong qua|toi da)\s*(\d+(?:[.,]\d+)?)\s*(ty|trieu)/.exec(text);
  if (max) q.set("toPrice", Number(max[2].replace(",", ".")) * (max[3] === "ty" ? 1e9 : 1e6));
  return q;
}
const ai = createServer(async (req, res) => {
  if (req.method === "OPTIONS") return res.writeHead(204, cors).end();
  const { question = "", history = [] } = await readJson(req);
  res.writeHead(200, { ...cors, "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache" });
  const emit = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  const code = /mã tin\s*#?(\d+)/i.exec(question);
  const one = code && properties.find((p) => p.id === Number(code[1]));
  const found = one ? [one] : search(understand(question)).slice(0, 4);
  const text = one
    ? `Mã tin ${one.id} là "${one.title}", diện tích ${one.area} m², pháp lý ghi trên tin là ${one.legal}. Bạn nên hỏi chủ tin bản chụp giấy tờ và tình trạng quy hoạch trước khi đặt cọc.`
    : found.length ? `Tôi tìm thấy ${found.length} tin phù hợp với yêu cầu của bạn. Bạn có thể hỏi tiếp về "tin thứ hai" hoặc nói thêm ngân sách, số phòng ngủ.${history.length ? "" : " Đây là câu trả lời mẫu từ máy chủ thử nghiệm."}`
    : "Tôi chưa tìm thấy tin nào khớp hết yêu cầu. Bạn thử nới khoảng giá hoặc chọn khu vực lân cận nhé.";
  for (const word of text.match(/\S+\s*/g)) { if (res.destroyed) return; emit("delta", { text: word }); await new Promise((resolve) => setTimeout(resolve, 28)); }
  emit("properties", { items: found.map((p) => ({ property_id: String(p.id), title: p.title, price_vnd: String(p.price ?? ""), area_m2: String(p.area), district: districts[p.districtId - 1].name, ward: wards.find((w) => w.id === p.wardId).name, type: p.categoryName })) });
  emit("done", {});
  res.end();
});

for (const [server, port, name] of [[api, API_PORT, "API"], [ai, AI_PORT, "AI"]]) {
  server.on("error", (error) => { console.error(error.code === "EADDRINUSE" ? `Cổng ${port} đang được dùng. Hãy tắt dịch vụ thật trước khi chạy máy chủ mẫu.` : error); process.exit(1); });
  server.listen(port, "127.0.0.1", () => console.log(`Máy chủ mẫu ${name}: http://localhost:${port}/api`));
}
