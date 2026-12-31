import { Link } from "../ui/Navigation";

/** Bản gốc ở design/logo/c. Chữ là nét vẽ riêng, không phải font. */
export function Logo() {
  return (
    <Link className="logo" to="/" aria-label="Nhà Thật, về trang chủ">
      <svg viewBox="0 0 280 64" aria-hidden="true">
        <g transform="scale(2)">
            <path fill="var(--c-brand)" fillRule="evenodd" d="M2 13q0-2.6 2.2-4.1l10-7a3.2 3.2 0 0 1 3.6 0l10 7Q30 10.4 30 13v6q0 6-6 6h-9l-9 6v-6.3Q2 23.6 2 19Z M9 19h6v-5h-3q0-2 3-3V9q-6 1-6 7Zm8 0h6v-5h-3q0-2 3-3V9q-6 1-6 7Z"/>
          </g>
          <g fill="currentColor" fillRule="evenodd">
            <path d="M76 47V15h7.2L97 35V15h7v32h-7L83 27v20Z"/>
            <path d="M109 47V14h7v12.2a9 9 0 0 1 7.6-3.8c5.7 0 9.4 3.9 9.4 10.3V47h-7V33.8c0-3.5-1.6-5.2-4.6-5.2-3.3 0-5.4 2.3-5.4 6V47Z"/>
            <path d="M136 35c0-7.3 4.9-12.6 11.5-12.6a10 10 0 0 1 7.7 3.4V23h6.8v24h-6.8v-2.8a10 10 0 0 1-7.7 3.4C140.9 47.6 136 42.3 136 35Zm7 0c0 3.8 2.5 6.5 6.1 6.5s6.1-2.7 6.1-6.5-2.5-6.5-6.1-6.5S143 31.2 143 35Zm-3.4-22h8l4.4 6.5h-5.8Z"/>
            <path d="M174 15h26v6.5h-9.4V47h-7.2V21.5H174Z"/>
            <path d="M203 47V14h7v12.2a9 9 0 0 1 7.6-3.8c5.7 0 9.4 3.9 9.4 10.3V47h-7V33.8c0-3.5-1.6-5.2-4.6-5.2-3.3 0-5.4 2.3-5.4 6V47Z"/>
            <path d="M230 35c0-7.3 4.9-12.6 11.5-12.6a10 10 0 0 1 7.7 3.4V23h6.8v24h-6.8v-2.8a10 10 0 0 1-7.7 3.4C234.9 47.6 230 42.3 230 35Zm7 0c0 3.8 2.5 6.5 6.1 6.5s6.1-2.7 6.1-6.5-2.5-6.5-6.1-6.5S237 31.2 237 35Zm-3-15.5 6-6.5h6l6 6.5h-6.4l-2.6-2.7-2.6 2.7Z"/>
            <path d="M263 29h-4v-6h4v-6l7-2v8h6v6h-6v9c0 2.4 1.1 3.2 3.4 3.2 1 0 1.9-.1 2.6-.4v5.9c-1.3.5-2.9.8-4.6.8-5.7 0-8.4-3-8.4-8.7Z"/>
          </g>
          <path fill="var(--c-brand)" d="M239.5 54a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0Z"/>
      </svg>
    </Link>
  );
}
