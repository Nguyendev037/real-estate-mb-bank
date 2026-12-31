import { readRole, worksInAdmin } from "../../hooks/useRole";
import { PasswordField } from "./PasswordField";
import { PageHeader } from "../../components/ui/PageHeader";
import { useEffect, useRef, useState } from "react";
import type { SubmitEvent } from "react";
import { ChevronLeft, Bookmark, MessageCircle, House, CircleAlert } from "lucide-react";
import { LoadingButton } from "../../components/ui/LoadingButton";
import { useSearchParams } from "react-router-dom";
import { Link } from "../../components/ui/Navigation";
import { useNavigate } from "../../hooks/useNavigate";
import { authApi } from "../../services/api/auth/authApi";
import { favoriteApi } from "../../services/api/favorite/favoriteApi";
import { Logo } from "../../components/brand/Logo";
import { ClerkSocialButtons } from "../../components/auth/ClerkSocialButtons";
import { normalizeAuthField } from "../../services/api/auth/normalizeAuth";

export function AuthPage({ mode }: { mode: "login" | "register" }) {
  useEffect(() => {
    const refreshRestoredPage = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", refreshRestoredPage);
    return () => window.removeEventListener("pageshow", refreshRestoredPage);
  }, []);

  return <AuthForm mode={mode} />;
}

function AuthForm({ mode }: { mode: "login" | "register" }) {
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [errorField, setErrorField] = useState("");
  const [previousMode, setPreviousMode] = useState(mode);
  if (previousMode !== mode) {
    setPreviousMode(mode);
    setError("");
    setErrorField("");
    setEmailError("");
    setUsernameError("");
  }
  const returnQuery = search.toString();
  const switchPath = `${mode === "login" ? "/register" : "/login"}${returnQuery ? `?${returnQuery}` : ""}`;
  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current) return;
    setError("");
    setErrorField("");
    setUsernameError("");
    setEmailError("");
    const form = e.currentTarget;
    for (const input of Array.from(form.elements)) {
      if (input instanceof HTMLInputElement) input.value = normalizeAuthField(input.name, input.value);
    }
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const fail = (name: string, message: string) => {
      setErrorField(name);
      if (name === "username") setUsernameError(message);
      else if (name === "email") setEmailError(message);
      else setError(message);
      (form.elements.namedItem(name) as HTMLInputElement | null)?.focus();
    };
    if (mode === "register" && !data.fullname) {
      fail("fullname", "Vui lòng nhập họ và tên.");
      return;
    }
    if (!data.username) {
      fail("username", "Vui lòng nhập tên đăng nhập.");
      return;
    }
    if (/\s/u.test(String(data.username))) {
      fail("username", "Tên đăng nhập không được chứa khoảng trắng.");
      return;
    }
    if (mode === "register") {
      if (String(data.username).length < 3) {
        fail("username", "Tên đăng nhập phải có ít nhất 3 ký tự.");
        return;
      }
      if (!/^0[0-9]{9}$/.test(String(data.phone))) {
        fail("phone", "Số điện thoại phải có đúng 10 chữ số và bắt đầu bằng số 0.");
        return;
      }
      if (!/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@gmail\.com$/.test(String(data.email))) {
        fail("email", data.email ? "Vui lòng nhập địa chỉ email có đuôi @gmail.com." : "Vui lòng nhập email.");
        return;
      }
    }
    if (!data.password) {
      fail("password", "Vui lòng nhập mật khẩu.");
      return;
    }
    if (mode === "register") {
      if (String(data.password).length < 6) {
        fail("password", "Mật khẩu phải có ít nhất 6 ký tự.");
        return;
      }
      if (!data.confirmPassword) {
        fail("confirmPassword", "Vui lòng xác nhận mật khẩu.");
        return;
      }
      if (data.password !== data.confirmPassword) {
        fail("confirmPassword", "Mật khẩu xác nhận không khớp. Vui lòng nhập lại.");
        return;
      }
    }
    submitting.current = true;
    setBusy(true);
    try {
      if (mode === "login") {
        await authApi.login(String(data.username), String(data.password));
        const pendingProperty = Number(search.get("saveProperty"));
        if (pendingProperty) await favoriteApi.set(pendingProperty, true);
        navigate(search.get("returnTo") || (worksInAdmin(readRole()) ? "/admin" : "/"));
      } else {
        await authApi.register({
          fullname: String(data.fullname),
          username: String(data.username),
          password: String(data.password),
          email: String(data.email),
          phone: String(data.phone),
        });
        navigate(`/login${returnQuery ? `?${returnQuery}` : ""}`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Có lỗi xảy ra");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  const target = search.get("returnTo") || "";
  const title = mode === "login" ? "Đăng nhập" : "Tạo tài khoản";
  const description =
    mode === "register"
      ? "Dùng chung cho tìm nhà và đăng tin."
      : search.has("saveProperty")
        ? "Đăng nhập để lưu tin. Tin sẽ được lưu ngay khi bạn vào."
        : target.startsWith("/properties/")
          ? "Đăng nhập để xem chi tiết tin. Bạn sẽ quay lại đúng tin này."
          : target.startsWith("/seller")
            ? "Đăng nhập để đăng tin và quản lý khách quan tâm."
            : target.startsWith("/messages")
              ? "Đăng nhập để xem tin nhắn."
              : "Lưu tin, nhắn người đăng và đặt lịch xem nhà.";
  const alert = error && (
    <div id="auth-form-error" className="form-error" role="alert">
      <CircleAlert />
      {error}
    </div>
  );
  return (
    <div className="auth-page">
      <title>{`${title} | Nhà Thật`}</title>
      <aside className="auth-benefits">
        <Logo />
        <h2>
          Một tài khoản để <span className="mark">tìm nhà</span> và <span className="mark">đăng tin</span>.
        </h2>
        <p>
          <Bookmark /> Lưu tin để xem lại sau
        </p>
        <p>
          <MessageCircle /> Nhắn người đăng và đặt lịch xem nhà
        </p>
        <p>
          <House /> Đăng tin, theo dõi khách quan tâm
        </p>
      </aside>
      <div className="auth-form-wrap">
        <div className="auth-nav">
          <Logo />
          <Link className="back-link" to="/">
            <ChevronLeft /> Về trang chủ
          </Link>
        </div>
        <form
          className="auth-form"
          onSubmit={submit}
          key={mode}
          noValidate
          onBlurCapture={(event) => {
            if (event.target instanceof HTMLInputElement) {
              event.target.value = normalizeAuthField(event.target.name, event.target.value);
            }
          }}
          onChangeCapture={() => {
            setError("");
            setErrorField("");
          }}
        >
          <PageHeader title={title} description={description} />
          {mode === "register" && (
            <div className="field">
              <label htmlFor="auth-fullname">Họ và tên</label>
              <input
                id="auth-fullname"
                name="fullname"
                required
                autoComplete="name"
                placeholder="Nguyễn Văn A"
                aria-invalid={errorField === "fullname"}
                aria-describedby={errorField === "fullname" ? "auth-form-error" : undefined}
              />

              {errorField === "fullname" && alert}
            </div>
          )}
          <div className="field">
            <label htmlFor="auth-username">Tên đăng nhập</label>
            <input
              id="auth-username"
              name="username"
              required
              minLength={3}
              spellCheck={false}
              autoCapitalize="none"
              autoComplete="username"
              aria-invalid={Boolean(usernameError)}
              aria-describedby={usernameError ? "auth-username-error" : undefined}
              onChange={(event) => {
                if (mode === "register") {
                  const username = normalizeAuthField("username", event.currentTarget.value);
                  setUsernameError(
                    /\s/u.test(username)
                      ? "Tên đăng nhập không được chứa khoảng trắng."
                      : username.length < 3
                        ? "Tên đăng nhập phải có ít nhất 3 ký tự."
                        : "",
                  );
                } else setUsernameError("");
              }}
            />
            {mode === "register" && <span className="field-hint">Ít nhất 3 ký tự, không có khoảng trắng.</span>}
          </div>
          {usernameError && (
            <div id="auth-username-error" className="form-error" role="alert">
              <CircleAlert />
              {usernameError}
            </div>
          )}
          {mode === "register" && (
            <>
              <div className="field">
                <label htmlFor="auth-email">Email</label>
                <input
                  type="email"
                  id="auth-email"
                  name="email"
                  required
                  pattern=".+@gmail[.]com"
                  title="Vui lòng nhập email có đuôi @gmail.com"
                  placeholder="ten@gmail.com"
                  spellCheck={false}
                  autoCapitalize="none"
                  autoComplete="email"
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? "register-email-error" : undefined}
                  onBlur={(event) => {
                    const input = event.currentTarget;
                    setEmailError(
                      input.value && !input.validity.valid
                        ? "Vui lòng nhập địa chỉ email hợp lệ có đuôi @gmail.com."
                        : "",
                    );
                  }}
                  onChange={(event) => {
                    if (emailError) {
                      const email = normalizeAuthField("email", event.currentTarget.value);
                      setEmailError(
                        /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@gmail\.com$/.test(email)
                          ? ""
                          : "Vui lòng nhập địa chỉ email hợp lệ có đuôi @gmail.com.",
                      );
                    }
                  }}
                />
                <span className="field-hint">Hiện chỉ nhận địa chỉ @gmail.com.</span>
              </div>
              {emailError && (
                <div id="register-email-error" className="form-error" role="alert">
                  <CircleAlert />
                  {emailError}
                </div>
              )}
              <div className="field">
                <label htmlFor="auth-phone">Số điện thoại</label>
                <input
                  type="tel"
                  id="auth-phone"
                  name="phone"
                  aria-invalid={errorField === "phone"}
                  aria-describedby={errorField === "phone" ? "auth-form-error" : undefined}
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="0912 345 678"
                  title="Số điện thoại gồm 10 chữ số, bắt đầu bằng số 0"
                  onInput={(event) => {
                    const input = event.currentTarget;
                    const digits = input.value.replace(/[^0-9]/g, "");
                    input.value = digits.startsWith("0") ? digits.slice(0, 10) : "";
                  }}
                  required
                  pattern="0[0-9]{9}"
                  autoComplete="tel"
                />
                <span className="field-hint">10 chữ số, bắt đầu bằng 0.</span>
                {errorField === "phone" && alert}
              </div>
            </>
          )}
          <div className="field">
            <label htmlFor="auth-password">Mật khẩu</label>
            <PasswordField
              id="auth-password"
              name="password"
              required
              minLength={6}
              aria-invalid={errorField === "password"}
              aria-describedby={errorField === "password" ? "auth-form-error" : undefined}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
            {mode === "register" && <span className="field-hint">Ít nhất 6 ký tự.</span>}
            {errorField === "password" && alert}
          </div>
          {mode === "register" && (
            <div className="field">
              <label htmlFor="auth-confirmPassword">Xác nhận mật khẩu</label>
              <PasswordField
                id="auth-confirmPassword"
                name="confirmPassword"
                required
                minLength={6}
                aria-invalid={errorField === "confirmPassword"}
                aria-describedby={errorField === "confirmPassword" ? "auth-form-error" : undefined}
                autoComplete="new-password"
              />

              {errorField === "confirmPassword" && alert}
            </div>
          )}
          {mode === "login" && (
            <Link className="forgot-link" to="/forgot-password">
              Quên mật khẩu?
            </Link>
          )}
          {!errorField && alert}
          <LoadingButton
            type="submit"
            className="button button-primary full"
            loading={busy}
            loadingLabel={mode === "login" ? "Đang đăng nhập…" : "Đang tạo tài khoản…"}
          >
            {mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}
          </LoadingButton>
          <ClerkSocialButtons
            disabled={busy}
            returnTo={search.get("returnTo")}
            saveProperty={search.get("saveProperty")}
            onError={setError}
          />
          <p className="auth-switch">
            {mode === "login" ? "Chưa có tài khoản?" : "Đã có tài khoản?"}{" "}
            <Link
              to={switchPath}
              aria-disabled={busy}
              onClick={(event) => {
                if (submitting.current) event.preventDefault();
              }}
            >
              {mode === "login" ? "Đăng ký" : "Đăng nhập"}
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
