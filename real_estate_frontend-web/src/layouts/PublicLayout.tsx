import { RouteContent } from "../components/ui/RouteContent";
import { BottomNav } from "./BottomNav";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function PublicLayout() {
  return (
    <>
      <a className="skip-link" href="#main">Tới nội dung chính</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <RouteContent />
      </main>
      <Footer />
      <BottomNav />
    </>
  );
}
