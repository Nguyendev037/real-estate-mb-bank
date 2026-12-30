import { CircleAlert, LoaderCircle } from "lucide-react";
import { State } from "../../components/ui/State";
import { PageHeader } from "../../components/ui/PageHeader";
import { useEffect, useRef, useState } from "react";
import { HandleSSOCallback, useAuth, useClerk } from "@clerk/react";
import { useSearchParams } from "react-router-dom";
import { Logo } from "../../components/brand/Logo";
import { Link } from "../../components/ui/Navigation";
import { CLERK_OAUTH_RETURN_TO_KEY, CLERK_OAUTH_SAVE_PROPERTY_KEY, isClerkEnabled } from "../../config/clerk";
import { useNavigate } from "../../hooks/useNavigate";
import { authApi } from "../../services/api/auth/authApi";
import { favoriteApi } from "../../services/api/favorite/favoriteApi";

export function ClerkSsoCallbackPage() {
  if (!isClerkEnabled) {
    return (
      <CallbackShell
        title="Chưa cấu hình đăng nhập mạng xã hội"
        message="Vui lòng cấu hình biến môi trường VITE_CLERK_PUBLISHABLE_KEY để sử dụng tính năng này."
        isError
      />
    );
  }
  return <ClerkEnabledSsoCallback />;
}

function ClerkEnabledSsoCallback() {
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const isComplete = search.get("complete") === "1";

  if (!isComplete) {
    return (
      <>
        <CallbackShell
          title="Đang xác thực tài khoản…"
          message="Vui lòng chờ trong giây lát, hệ thống đang hoàn tất đăng nhập."
        />
        <HandleSSOCallback
          navigateToApp={() => navigate("/sso-callback?complete=1", { replace: true })}
          navigateToSignIn={() => navigate("/login", { replace: true })}
          navigateToSignUp={() => navigate("/register", { replace: true })}
        />
      </>
    );
  }

  return <ClerkTokenExchange />;
}

function ClerkTokenExchange() {
  const navigate = useNavigate();
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const clerk = useClerk();
  const exchange = useRef<Promise<string> | null>(null);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!exchange.current && (!isLoaded || !isSignedIn)) return;

    let active = true;

    // Reuse the same operation when StrictMode replays the effect or Clerk
    // updates its session. Each effect subscribes with its own cleanup flag.
    if (!exchange.current) {
      exchange.current = (async () => {
        const clerkToken = await getToken();
        if (!clerkToken) {
          throw new Error("Không lấy được mã xác thực từ Clerk. Vui lòng thử lại.");
        }

        await authApi.loginWithClerk(clerkToken);
        setCompleted(true);

        try {
          await clerk.signOut(() => Promise.resolve());
        } catch {
          void 0;
        }

        const pendingProperty = Number(sessionStorage.getItem(CLERK_OAUTH_SAVE_PROPERTY_KEY));
        const returnTo = sessionStorage.getItem(CLERK_OAUTH_RETURN_TO_KEY) || "/";
        sessionStorage.removeItem(CLERK_OAUTH_SAVE_PROPERTY_KEY);
        sessionStorage.removeItem(CLERK_OAUTH_RETURN_TO_KEY);

        if (pendingProperty) {
          try {
            await favoriteApi.set(pendingProperty, true);
          } catch {
            void 0;
          }
        }

        return returnTo;
      })();
    }

    exchange.current.then(
      (returnTo) => {
        if (active) navigate(returnTo, { replace: true });
      },
      (err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Đăng nhập không thành công. Vui lòng thử lại.");
        }
      },
    );

    return () => {
      active = false;
    };
  }, [clerk, getToken, isLoaded, isSignedIn, navigate]);

  const displayError =
    error ||
    (isLoaded && !isSignedIn && !completed
      ? "Không tìm thấy phiên đăng nhập từ Google/Facebook. Vui lòng thử lại."
      : "");

  if (displayError) {
    return <CallbackShell title="Đăng nhập chưa thành công" message={displayError} isError />;
  }

  return (
    <CallbackShell
      title="Đang đăng nhập vào Nhà Thật…"
      message="Đang đồng bộ tài khoản và thiết lập phiên làm việc của bạn."
    />
  );
}

function CallbackShell({ title, message, isError = false }: { title: string; message: string; isError?: boolean }) {
  return (
    <div className="sso-callback-page">
      <div className="sso-callback-card">
        <Logo />
        <title>{`${title} | Nhà Thật`}</title>
        {isError ? (
          <State
            tone="error"
            icon={<CircleAlert />}
            title={title}
            text={message}
            action={
              <Link className="button button-primary" to="/login">
                Về trang đăng nhập
              </Link>
            }
          />
        ) : (
          <>
            <PageHeader title={title} />
            <p role="status">
              <LoaderCircle className="spin" /> {message}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
