import { preconnect } from "react-dom";
import { createBrowserRouter, createRoutesFromElements, Navigate, Outlet, Route, RouterProvider, ScrollRestoration, useNavigation } from "react-router-dom";
import { imageOrigin } from "./config/imageDelivery";
import { ToastHost } from "./components/ui/ToastHost";
import { AssistantProvider } from "./features/assistant/AssistantProvider";
import { ChatProvider } from "./features/live-chat/ChatProvider";
import { PublicLayout } from "./layouts/PublicLayout";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import { NotFound, RouteError } from "./screens/common/CommonScreens";
import { HomePage } from "./screens/home/HomeScreen";
import "./styles/index.css";

function NavigationFrame() {
  const loading = useNavigation().state === "loading";
  return (
    <ChatProvider>
      <AssistantProvider>
        {loading && <div className="route-progress" role="progressbar" aria-label="Đang mở trang" />}
        <Outlet />
        <ToastHost />
        <ScrollRestoration />
      </AssistantProvider>
    </ChatProvider>
  );
}

const auth = () => import("./screens/auth/AuthScreen");
const support = () => import("./screens/support/SupportScreens");
const post = () => import("./screens/seller/PostPropertyScreen");
const detail = () => import("./screens/properties/PropertyDetailScreen");
const adminForm = () => import("./screens/admin/AdminPropertyFormScreen");
const messages = () => import("./screens/messages/MessagesScreen");

const router = createBrowserRouter(createRoutesFromElements(
  <Route element={<NavigationFrame />} errorElement={<RouteError />} hydrateFallbackElement={<div className="route-progress" />}>
    <Route element={<PublicLayout />}>
      <Route index element={<HomePage />} />
      <Route path="properties" lazy={async () => ({ Component: (await import("./screens/properties/PropertiesScreen")).PropertiesPage })} />
      <Route path="compare" lazy={async () => ({ Component: (await import("./screens/properties/CompareScreen")).ComparePage })} />
      <Route path="gioi-thieu" lazy={async () => ({ Component: (await import("./screens/landing/LandingScreen")).LandingPage })} />
      <Route path="faq" lazy={async () => ({ Component: (await support()).FAQPage })} />
      <Route path="terms" lazy={async () => ({ Component: (await support()).TermsPage })} />
      <Route path="privacy" lazy={async () => ({ Component: (await support()).PrivacyPage })} />
      <Route path="forgot-password" lazy={async () => ({ Component: (await import("./screens/auth/ForgotPasswordScreen")).ForgotPasswordPage })} />
      <Route element={<ProtectedRoute><Outlet /></ProtectedRoute>}>
        <Route path="properties/:id" lazy={async () => ({ Component: (await detail()).PropertyDetailPage })} />
        <Route path="saved" lazy={async () => ({ Component: (await import("./screens/account/SavedScreen")).SavedPage })} />
        <Route path="account" lazy={async () => ({ Component: (await import("./screens/account/AccountScreen")).AccountPage })} />
        <Route path="messages" lazy={async () => ({ Component: (await messages()).MessagesPage })} />
      </Route>
    </Route>

    <Route path="login" lazy={async () => { const { AuthPage } = await auth(); return { element: <AuthPage mode="login" /> }; }} />
    <Route path="register" lazy={async () => { const { AuthPage } = await auth(); return { element: <AuthPage mode="register" /> }; }} />
    <Route path="sso-callback" lazy={async () => ({ Component: (await import("./screens/auth/ClerkSsoCallbackScreen")).ClerkSsoCallbackPage })} />

    <Route element={<ProtectedRoute><Outlet /></ProtectedRoute>}>
      <Route path="seller" lazy={async () => ({ Component: (await import("./layouts/SellerLayout")).SellerLayout })}>
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" lazy={async () => ({ Component: (await import("./screens/seller/SellerOverviewScreen")).SellerOverview })} />
        <Route path="properties" lazy={async () => ({ Component: (await import("./screens/seller/SellerPropertiesScreen")).SellerProperties })} />
        <Route path="post" lazy={async () => ({ Component: (await post()).PostProperty })} />
        <Route path="properties/:id/edit" lazy={async () => ({ Component: (await post()).EditRejectedProperty })} />
        <Route path="properties/:id" lazy={async () => { const { PropertyDetailPage } = await detail(); return { element: <PropertyDetailPage owned /> }; }} />
        <Route path="customers" lazy={async () => ({ Component: (await import("./screens/seller/SellerCustomersScreen")).SellerCustomers })} />
        <Route path="messages" lazy={async () => { const { MessagesPage } = await messages(); return { element: <MessagesPage seller /> }; }} />
      </Route>
    </Route>

    <Route element={<ProtectedRoute><Outlet /></ProtectedRoute>}>
      <Route path="admin" lazy={async () => ({ Component: (await import("./layouts/AdminLayout")).AdminLayout })}>
        <Route index lazy={async () => ({ Component: (await import("./screens/admin/AdminOverviewScreen")).AdminOverviewScreen })} />
        <Route path="review" lazy={async () => ({ Component: (await import("./screens/admin/AdminReviewScreen")).AdminReviewScreen })} />
        <Route path="properties" lazy={async () => ({ Component: (await import("./screens/admin/AdminPropertiesScreen")).AdminPropertiesScreen })} />
        <Route path="properties/new" lazy={async () => ({ Component: (await adminForm()).AdminPropertyFormScreen })} />
        <Route path="properties/:id/edit" lazy={async () => ({ Component: (await adminForm()).AdminPropertyFormScreen })} />
        <Route path="interactions" lazy={async () => ({ Component: (await import("./screens/admin/AdminInteractionsScreen")).AdminInteractionsScreen })} />
        <Route path="staff" lazy={async () => ({ Component: (await import("./screens/admin/AdminStaffScreen")).AdminStaffScreen })} />
        <Route path="schedule" lazy={async () => ({ Component: (await import("./screens/admin/AdminScheduleScreen")).AdminScheduleScreen })} />
        <Route path="users" lazy={async () => ({ Component: (await import("./screens/admin/AdminUsersScreen")).AdminUsersScreen })} />
        <Route path="catalogs/:kind" lazy={async () => ({ Component: (await import("./screens/admin/AdminCatalogScreen")).AdminCatalogScreen })} />
      </Route>
    </Route>

    <Route path="*" element={<NotFound />} />
  </Route>,
));

export default function App() {
  if (imageOrigin) preconnect(imageOrigin);
  return <RouterProvider router={router} />;
}
