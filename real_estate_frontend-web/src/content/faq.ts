export type FaqItem = {
  category: "Chung" | "Tài khoản" | "Giao dịch";
  question: string;
  answer: string;
};

export const faqItems: FaqItem[] = [
  {
    category: "Chung",
    question: "Trợ lý AI lấy thông tin từ đâu?",
    answer:
      "Trợ lý AI tìm trong các tin đang hiển thị trên Nhà Thật và dẫn lại tin liên quan. Câu trả lời có thể sai, nên hãy mở tin gốc và xác minh trước khi giao dịch.",
  },
  {
    category: "Chung",
    question: "Làm thế nào để tìm kiếm bất động sản?",
    answer:
      "Bạn có thể sử dụng thanh tìm kiếm ở trang chủ hoặc bộ lọc trong trang Bất động sản. Hệ thống hỗ trợ tìm theo từ khóa, khu vực, nhu cầu mua bán hoặc cho thuê, mức giá và số phòng ngủ.",
  },
  {
    category: "Chung",
    question: "Làm sao để lưu lại bất động sản tôi thích?",
    answer:
      "Nhấn biểu tượng dấu trang trên thẻ bất động sản. Nếu chưa đăng nhập, bạn sẽ được yêu cầu đăng nhập và hệ thống sẽ tự lưu tin sau khi quay lại.",
  },
  {
    category: "Tài khoản",
    question: "Tôi có cần tài khoản để xem tin không?",
    answer:
      "Bạn xem được danh sách tin mà không cần đăng nhập. Để mở chi tiết, lưu tin, nhắn tin hoặc đăng tin, bạn cần một tài khoản miễn phí.",
  },
  {
    category: "Tài khoản",
    question: "Tôi quên mật khẩu thì phải làm gì?",
    answer:
      "Chọn “Quên mật khẩu?” tại trang đăng nhập và làm theo hướng dẫn. Nếu vẫn không truy cập được tài khoản, hãy liên hệ qua email support@nhtr.id.vn.",
  },
  {
    category: "Giao dịch",
    question: "Tôi có thể liên hệ trực tiếp với người đăng tin không?",
    answer:
      "Có. Trong trang chi tiết bất động sản, bạn có thể dùng số điện thoại được người đăng cung cấp hoặc mở phần tin nhắn để trao đổi.",
  },
  {
    category: "Giao dịch",
    question: "Nhà Thật có xác minh mọi thông tin đăng tải không?",
    answer:
      "Nhà Thật hỗ trợ trình bày và quản lý thông tin đăng, nhưng người dùng vẫn cần kiểm tra giấy tờ, hiện trạng, chủ thể giao dịch và các điều kiện liên quan trước khi đặt cọc hoặc thanh toán.",
  },
  {
    category: "Giao dịch",
    question: "Phí sử dụng nền tảng là bao nhiêu?",
    answer:
      "Việc tìm kiếm và xem bất động sản hiện được cung cấp miễn phí. Nếu có gói dịch vụ dành cho người đăng tin, mức phí và quyền lợi sẽ được hiển thị rõ trước khi người dùng xác nhận.",
  },
];
