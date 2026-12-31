import { PasswordField } from "./PasswordField";
import { PageHeader } from "../../components/ui/PageHeader";
import { useEffect, useRef, useState } from "react";
import { CircleAlert, ChevronLeft } from "lucide-react";
import { Link } from "../../components/ui/Navigation";
import { LoadingButton } from "../../components/ui/LoadingButton";
import { usePasswordRecovery } from "../../hooks/usePasswordRecovery";

export function ForgotPasswordPage() {
  const recovery = usePasswordRecovery();
  const { state, busy, error } = recovery;
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const heading = useRef<HTMLDivElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, [state.step]);
  const titles = {
    identify: "Quên mật khẩu?",
    verify: "Kiểm tra email của bạn",
    reset: "Tạo mật khẩu mới",
    success: "Đã đặt lại mật khẩu",
  };

  return (
    <div className="page-shell">
      <div className="container recovery-layout">
        <Link className="text-link recovery-back" to="/login">
          <ChevronLeft size={18} aria-hidden="true" /> Về đăng nhập
        </Link>
        <div className="recovery-panel">
          <title>{`${titles[state.step]} | Nhà Thật`}</title>
          {state.step !== "success" && (
            <span className="field-hint">Bước {{ identify: 1, verify: 2, reset: 3 }[state.step]}/3</span>
          )}
          <div ref={heading} tabIndex={-1}>
            <PageHeader title={titles[state.step]} />
          </div>
          {state.step === "identify" && (
            <p>Nhập tên đăng nhập, email hoặc số điện thoại. Mã xác thực sẽ được gửi đến email đã đăng ký của bạn.</p>
          )}
          {state.step === "verify" && (
            <p>
              Nếu tài khoản tồn tại, mã gồm 6 chữ số đã được gửi đến email đăng ký. Kiểm tra cả thư mục thư rác nếu chưa
              thấy email.
            </p>
          )}
          {state.step === "reset" && <p>Chọn mật khẩu có ít nhất 6 ký tự để bảo vệ tài khoản của bạn.</p>}
          {state.step === "success" && (
            <>
              <p>Bạn có thể đăng nhập bằng mật khẩu mới.</p>
              <Link className="button button-primary full" to="/login">
                Đăng nhập
              </Link>
            </>
          )}
          {error && (
            <p className="form-error" role="alert" id="recovery-error">
              <CircleAlert />
              {error}
            </p>
          )}
          {state.step === "identify" && (
            <form
              className="recovery-form"
              onSubmit={(event) => {
                event.preventDefault();
                setOtp("");
                void recovery.send(identifier);
              }}
            >
              <label htmlFor="recovery-identifier">Tên đăng nhập, email hoặc số điện thoại</label>
              <input
                id="recovery-identifier"
                spellCheck={false}
                autoCapitalize="none"
                autoComplete="username"
                required
                maxLength={255}
                value={identifier}
                disabled={busy}
                aria-describedby={error ? "recovery-error" : undefined}
                onChange={(event) => setIdentifier(event.target.value)}
              />
              <LoadingButton
                className="button button-primary full"
                loading={busy}
                loadingLabel="Đang gửi mã…"
                type="submit"
              >
                Gửi mã xác thực
              </LoadingButton>
            </form>
          )}
          {state.step === "verify" && (
            <>
              <form
                className="recovery-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  void recovery.verify(otp);
                }}
              >
                <label htmlFor="recovery-otp">Mã xác thực</label>
                <input
                  id="recovery-otp"
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  value={otp}
                  disabled={busy}
                  aria-describedby="otp-expiry"
                  onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))}
                />
                <small id="otp-expiry">
                  {recovery.expiresIn
                    ? `Mã có hiệu lực trong ${Math.floor(recovery.expiresIn / 60)}:${String(recovery.expiresIn % 60).padStart(2, "0")}`
                    : "Mã đã hết hạn. Hãy gửi lại mã mới."}
                </small>
                <LoadingButton
                  className="button button-primary full"
                  loading={busy}
                  disabled={!recovery.expiresIn}
                  loadingLabel="Đang xác thực…"
                  type="submit"
                >
                  Xác thực mã
                </LoadingButton>
              </form>
              <div className="recovery-actions">
                <button
                  type="button"
                  className="text-link"
                  disabled={busy || recovery.resendIn > 0}
                  onClick={() => {
                    setOtp("");
                    void recovery.send(state.identifier);
                  }}
                >
                  {recovery.resendIn ? `Gửi lại mã sau ${recovery.resendIn}s` : "Gửi lại mã"}
                </button>
                <button type="button" className="text-link" disabled={busy} onClick={recovery.restart}>
                  Dùng tài khoản khác
                </button>
              </div>
            </>
          )}
          {state.step === "reset" && (
            <form
              className="recovery-form"
              onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                void recovery.reset(String(data.get("password") || ""), String(data.get("confirmation") || ""));
              }}
            >
              <label htmlFor="recovery-password">Mật khẩu mới</label>
              <PasswordField
                id="recovery-password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
                disabled={busy}
              />
              <label htmlFor="recovery-confirmation">Nhập lại mật khẩu mới</label>
              <PasswordField
                id="recovery-confirmation"
                name="confirmation"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
                disabled={busy}
              />
              <LoadingButton
                className="button button-primary full"
                type="submit"
                loading={busy}
                loadingLabel="Đang lưu mật khẩu…"
              >
                Lưu mật khẩu mới
              </LoadingButton>
            </form>
          )}
          {state.step !== "success" && (
            <p className="recovery-help">
              Không còn truy cập email? <a href="mailto:support@nhtr.id.vn">Liên hệ hỗ trợ</a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
