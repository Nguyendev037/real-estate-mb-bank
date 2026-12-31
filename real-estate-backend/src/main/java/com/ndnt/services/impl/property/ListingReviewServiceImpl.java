package com.ndnt.services.impl.property;

import com.ndnt.controlleradvices.exceptions.PropertyProblem;
import com.ndnt.model.dto.UserDTO;
import com.ndnt.model.dto.staff.StaffScheduling.Recipient;
import com.ndnt.model.entity.PropertyEntity;
import com.ndnt.model.enums.StatusProperty;
import com.ndnt.repositories.AssignmentPropertyRepository;
import com.ndnt.repositories.AssignmentPropertyRepository.StaffLoad;
import com.ndnt.repositories.PropertyRepository;
import com.ndnt.services.interfaces.property.ListingReviewService;
import com.ndnt.services.interfaces.staff.StaffScheduleService;
import com.ndnt.services.interfaces.user.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.MatchResult;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ListingReviewServiceImpl implements ListingReviewService {
    private static final int MIN_PEERS = 3;
    private static final int SUSPICIOUS_GAP_PERCENT = 50;
    private static final BigDecimal TOLERANCE = new BigDecimal("0.05");
    private static final BigDecimal BILLION = new BigDecimal("1000000000");
    private static final BigDecimal MILLION = new BigDecimal("1000000");
    private static final Pattern AREA = Pattern.compile("(\\d+(?:[.,]\\d+)?)\\s*(?:m2|m²|mét vuông)", Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    private static final Pattern PRICE = Pattern.compile("(\\d+(?:[.,]\\d+)?)\\s*(tỷ|tỉ|triệu|tr)(?:\\s*(\\d{1,3})(?!\\d|[.,]\\d|\\s*(?:m|pn|phòng|tầng|triệu|tr)))?(?![\\p{L}])", Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);

    private final PropertyRepository properties;
    private final AssignmentPropertyRepository assignments;
    private final StaffScheduleService schedules;
    private final UserService users;

    @Override
    @Transactional(readOnly = true)
    public Review review(Integer propertyId) {
        PropertyEntity property = properties.findById(propertyId)
                .orElseThrow(() -> new PropertyProblem(404, "NOT_FOUND", "Không tìm thấy tin đăng."));
        List<Note> notes = new ArrayList<>();
        checkArea(property, notes);
        checkPrice(property, notes);
        checkDuplicates(property, notes);
        return new Review(notes, comparePrice(property));
    }

    @Override
    @Transactional
    public List<Workload> workload() {
        Set<Integer> onDuty = schedules.onDuty(Instant.now()).recipients().stream().map(Recipient::staffId).collect(Collectors.toSet());
        Map<Integer, Long> waiting = assignments.countByStaff(StatusProperty.PENDING.getStatus()).stream()
                .collect(Collectors.toMap(StaffLoad::getStaffId, StaffLoad::getTotal));
        return users.getListStaff().stream()
                .map(staff -> new Workload(staff.getId(), displayName(staff), staff.getUsername(), onDuty.contains(staff.getId()), waiting.getOrDefault(staff.getId(), 0L)))
                .sorted(Comparator.comparing(Workload::onDuty).reversed().thenComparingLong(Workload::waiting).thenComparing(Workload::username))
                .toList();
    }

    /** Mô tả có thể nhắc nhiều diện tích (sân, phòng), nên chỉ báo khi không con số nào khớp với ô diện tích. */
    private void checkArea(PropertyEntity property, List<Note> notes) {
        List<MatchResult> found = find(AREA, property.getDescription());
        if (property.getArea() == null || found.isEmpty()
                || found.stream().anyMatch(match -> close(decimal(match.group(1)), property.getArea()))) return;
        notes.add(new Note("AREA_CONFLICT", "Diện tích chưa khớp",
                "Ô diện tích ghi " + plain(property.getArea()) + " m², mô tả ghi khác.", quote(property.getDescription(), found.getFirst()), null,
                "Diện tích trong mô tả khác với ô diện tích (" + plain(property.getArea()) + " m²). Bạn kiểm tra và ghi lại cho khớp giúp chúng tôi."));
    }

    private void checkPrice(PropertyEntity property, List<Note> notes) {
        List<MatchResult> found = find(PRICE, property.getDescription());
        if (property.getPrice() == null || property.getPrice().signum() == 0 || found.isEmpty()
                || found.stream().anyMatch(match -> close(amount(match), property.getPrice()))) return;
        notes.add(new Note("PRICE_CONFLICT", "Giá chưa khớp",
                "Ô giá ghi " + money(property.getPrice()) + ", mô tả ghi khác.", quote(property.getDescription(), found.getFirst()), null,
                "Giá trong mô tả khác với ô giá (" + money(property.getPrice()) + "). Bạn kiểm tra và ghi lại cho khớp giúp chúng tôi."));
    }

    private void checkDuplicates(PropertyEntity property, List<Note> notes) {
        String deleted = StatusProperty.DELETED.getStatus();
        properties.findByUser_Id(property.getUser().getId()).stream()
                .filter(other -> !other.getId().equals(property.getId()) && !deleted.equals(other.getStatus()))
                .filter(other -> normalize(other.getTitle()).equals(normalize(property.getTitle())))
                .findFirst()
                .ifPresent(other -> notes.add(new Note("DUPLICATE_TITLE", "Trùng tiêu đề",
                        "Người này đã có tin #" + other.getId() + " cùng tiêu đề, trạng thái " + other.getStatus() + ".", null, other.getId(),
                        "Tin này trùng tiêu đề với tin #" + other.getId() + " của bạn. Nếu là cùng một căn, bạn sửa tin cũ thay vì đăng tin mới; nếu khác căn, bạn đổi tiêu đề để người xem phân biệt.")));
    }

    /** Giá mỗi m² so với tin đang hiển thị cùng loại: trong quận trước, thiếu tin thì mở rộng ra cả thành phố. */
    private PriceCheck comparePrice(PropertyEntity property) {
        BigDecimal unit = unitPrice(property);
        if (unit == null) return null;
        List<PropertyEntity> peers = properties.findPricedPeers(StatusProperty.PUBLISHED.getStatus(),
                property.getType().getId(), property.getCategory().getId(), property.getId());
        List<PropertyEntity> nearby = peers.stream()
                .filter(peer -> peer.getWard().getDistrict().getId().equals(property.getWard().getDistrict().getId())).toList();
        boolean local = nearby.size() >= MIN_PEERS;
        List<BigDecimal> units = (local ? nearby : peers).stream().map(this::unitPrice).sorted().toList();
        if (units.size() < MIN_PEERS) return null;
        int middle = units.size() / 2;
        BigDecimal median = units.size() % 2 == 1 ? units.get(middle)
                : units.get(middle - 1).add(units.get(middle)).divide(BigDecimal.TWO, 0, RoundingMode.HALF_UP);
        int gap = unit.subtract(median).multiply(BigDecimal.valueOf(100)).divide(median, 0, RoundingMode.HALF_UP).intValue();
        return new PriceCheck(unit, median, units.getFirst(), units.getLast(), units.size(),
                local ? property.getWard().getDistrict().getName() : "toàn thành phố", gap, Math.abs(gap) >= SUSPICIOUS_GAP_PERCENT);
    }

    private BigDecimal unitPrice(PropertyEntity property) {
        return property.getPrice() == null || property.getArea() == null || property.getPrice().signum() <= 0 || property.getArea().signum() <= 0
                ? null : property.getPrice().divide(property.getArea(), 0, RoundingMode.HALF_UP);
    }

    private static List<MatchResult> find(Pattern pattern, String text) {
        return text == null ? List.of() : pattern.matcher(text).results().toList();
    }

    private static boolean close(BigDecimal left, BigDecimal right) {
        return left.subtract(right).abs().compareTo(right.abs().multiply(TOLERANCE)) <= 0;
    }

    private static BigDecimal decimal(String text) {
        return new BigDecimal(text.replace(',', '.'));
    }

    /** "5 tỷ 2" là 5,2 tỷ; "5 tỷ 250" là 5,25 tỷ. */
    private static BigDecimal amount(MatchResult match) {
        BigDecimal unit = match.group(2).toLowerCase(Locale.ROOT).matches("tỷ|tỉ") ? BILLION : MILLION;
        BigDecimal value = decimal(match.group(1));
        return (match.group(3) == null ? value : value.add(new BigDecimal("0." + match.group(3)))).multiply(unit);
    }

    /** Trích nguyên văn vài chữ quanh con số để người duyệt đối chiếu. */
    private static String quote(String text, MatchResult match) {
        int start = Math.max(0, match.start() - 40), end = Math.min(text.length(), match.end() + 20);
        while (start > 0 && !Character.isWhitespace(text.charAt(start - 1))) start--;
        while (end < text.length() && !Character.isWhitespace(text.charAt(end))) end++;
        return text.substring(start, end).strip();
    }

    private static String normalize(String text) {
        return text == null ? "" : text.strip().replaceAll("\\s+", " ").toLowerCase(Locale.ROOT);
    }

    private static String plain(BigDecimal value) {
        return value.stripTrailingZeros().toPlainString().replace('.', ',');
    }

    private static String money(BigDecimal value) {
        boolean billions = value.compareTo(BILLION) >= 0;
        return plain(value.divide(billions ? BILLION : MILLION, 2, RoundingMode.HALF_UP)) + (billions ? " tỷ" : " triệu");
    }

    private static String displayName(UserDTO user) {
        return user.getFullname() == null || user.getFullname().isBlank() ? user.getUsername() : user.getFullname();
    }
}
