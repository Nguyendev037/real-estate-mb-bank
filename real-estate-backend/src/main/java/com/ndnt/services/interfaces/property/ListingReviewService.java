package com.ndnt.services.interfaces.property;

import java.math.BigDecimal;
import java.util.List;

/** Trợ lý soát tin: nêu điểm cần xem kèm bằng chứng. Không tự duyệt, không tự sửa tin. */
public interface ListingReviewService {
    record Note(String code, String title, String detail, String quote, Integer relatedId, String suggestion) {}
    record PriceCheck(BigDecimal unitPrice, BigDecimal median, BigDecimal min, BigDecimal max,
                      int peerCount, String scope, int gapPercent, boolean suspicious) {}
    record Review(List<Note> notes, PriceCheck price) {}
    record Workload(Integer id, String name, String username, boolean onDuty, long waiting) {}

    Review review(Integer propertyId);

    /** Nhân viên nhận việc: người đang trực trước, rồi tới người đang giữ ít tin chờ nhất. */
    List<Workload> workload();
}
