import { Link } from "../components/ui/Navigation";
import { Logo } from "../components/brand/Logo";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo />
            <p>Nền tảng tìm kiếm và đăng tin bất động sản dành cho người Việt.</p>
          </div>
          <nav className="footer-links" aria-label="Khám phá">
            <h2>Khám phá</h2>
            <Link to="/properties?typeId=1">Mua nhà</Link>
            <Link to="/properties?typeId=2">Thuê nhà</Link>
            <Link to="/compare">So sánh tin</Link>
            <Link to="/seller/overview">Khu vực người bán</Link>
          </nav>
          <nav className="footer-links" aria-label="Hỗ trợ">
            <h2>Hỗ trợ</h2>
            <Link to="/gioi-thieu">Giới thiệu</Link>
            <Link to="/faq">Câu hỏi thường gặp</Link>
            <Link to="/terms">Điều khoản sử dụng</Link>
            <Link to="/privacy">Quyền riêng tư</Link>
          </nav>
          <div className="footer-links">
            <h2>Liên hệ</h2>
            <small>Hỗ trợ khách hàng</small>
            <a href="mailto:support@nhtr.id.vn">support@nhtr.id.vn</a>
            <small>Liên hệ hợp tác</small>
            <a href="tel:0967294349">0967 294 349</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Nhà Thật</span>
          <span>Sản phẩm được phát triển bởi <strong>NhatTruong1905</strong></span>
        </div>
      </div>
    </footer>
  );
}
