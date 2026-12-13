# Cookies, Sessions & Security Flags

- **`HttpOnly`**: Prevents client JS from reading the session ID.
- **`SameSite=Lax`**: Mitigates common CSRF attacks on state-changing requests.
- **`Max-Age=0`**: Tells the browser to drop the cookie immediately on logout while the server deletes the session record.
