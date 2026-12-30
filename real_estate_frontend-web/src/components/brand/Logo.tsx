import { Link } from "../ui/Navigation";

export function Logo() {
  return (
    <Link className="logo" to="/" aria-label="Nhà Thật, về trang chủ">
      <svg className="logo-mark" viewBox="0 0 32 32" aria-hidden="true">
        <path fill="currentColor" d="M16 2.5 2 14v13.5A2.5 2.5 0 0 0 4.500 30h23a2.500 2.500 0 0 0 2.500-2.500V14z" />
        <path fill="var(--c-bg)" d="m9.200 18.200 2.600-2.500 3 3.100 6-6.300 2.600 2.500-8.600 9z" />
      </svg>
      <span>Nhà <em>Thật</em></span>
    </Link>
  );
}
