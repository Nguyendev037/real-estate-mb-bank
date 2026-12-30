import { Link } from "../../components/ui/Navigation";
import { Logo } from "../../components/brand/Logo";

export function NotFound() {
  return (
    <main className="not-found">
      <title>Không tìm thấy trang | Nhà Thật</title>
      <Logo />
      <h1>Không tìm thấy trang này</h1>
      <p>Đường dẫn có thể đã đổi hoặc tin không còn hiển thị. Bạn có thể tìm lại từ danh sách tin.</p>
      <div className="state-actions">
        <Link className="button button-primary" to="/properties">Tìm nhà</Link>
        <Link className="button button-secondary" to="/">Về trang chủ</Link>
      </div>
    </main>
  );
}

export function RouteError() {
  return (
    <main className="not-found" role="alert">
      <title>Chưa mở được trang | Nhà Thật</title>
      <h1>Chưa mở được trang này</h1>
      <p>Kết nối có thể bị ngắt hoặc trang vừa được cập nhật. Hãy tải lại để tiếp tục.</p>
      <div className="state-actions">
        <button type="button" className="button button-primary" onClick={() => window.location.reload()}>Tải lại trang</button>
        <a className="button button-secondary" href="/">Về trang chủ</a>
      </div>
    </main>
  );
}
