#!/usr/bin/env python3
"""Gửi video vào mục nháp (inbox) TikTok qua Content Posting API, chế độ Upload.

Cách dùng:
  python3 tiktok_draft.py login              # kết nối tài khoản TikTok (làm 1 lần)
  python3 tiktok_draft.py upload video.mp4   # gửi 1 video vào nháp
  python3 tiktok_draft.py status <publish_id>
"""
import json, os, secrets, sys, time, urllib.parse, urllib.request, urllib.error

HERE = os.path.dirname(os.path.abspath(__file__))
CONFIG = os.path.join(HERE, "config.env")
TOKENS = os.path.join(HERE, "tokens.json")
AUTH_URL = "https://www.tiktok.com/v2/auth/authorize/"
API = "https://open.tiktokapis.com/v2"
SCOPES = "user.info.basic,video.upload"
MIN_CHUNK = 5 * 1024 * 1024
CHUNK = 10 * 1024 * 1024


def load_config():
    cfg = {}
    if not os.path.exists(CONFIG):
        sys.exit(f"Thiếu {CONFIG}.")
    for line in open(CONFIG, encoding="utf-8"):
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            cfg[k.strip()] = v.strip()
    for k in ("CLIENT_KEY", "CLIENT_SECRET", "REDIRECT_URI"):
        if not cfg.get(k) or cfg[k].startswith("DIEN_"):
            sys.exit(f"Chưa điền {k} trong config.env")
    return cfg


def http(method, url, data=None, headers=None, raw=None):
    headers = dict(headers or {})
    body = raw
    if data is not None:
        if headers.get("Content-Type", "").startswith("application/json"):
            body = json.dumps(data).encode()
        else:
            body = urllib.parse.urlencode(data).encode()
            headers.setdefault("Content-Type", "application/x-www-form-urlencoded")
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            txt = r.read().decode() or "{}"
            return r.status, json.loads(txt) if txt.strip().startswith("{") else {}
    except urllib.error.HTTPError as e:
        txt = e.read().decode()
        try:
            return e.code, json.loads(txt)
        except ValueError:
            return e.code, {"raw": txt}


def save_tokens(tok):
    tok["obtained_at"] = int(time.time())
    with open(TOKENS, "w") as f:
        json.dump(tok, f, indent=2)
    os.chmod(TOKENS, 0o600)


def token_request(cfg, extra):
    data = {"client_key": cfg["CLIENT_KEY"], "client_secret": cfg["CLIENT_SECRET"], **extra}
    code, res = http("POST", f"{API}/oauth/token/", data, {"Cache-Control": "no-cache"})
    if code != 200 or "access_token" not in res:
        sys.exit(f"Lỗi lấy token ({code}): {res}")
    save_tokens(res)
    return res


def cmd_login(cfg):
    state = secrets.token_urlsafe(16)
    q = urllib.parse.urlencode({"client_key": cfg["CLIENT_KEY"], "scope": SCOPES,
                                "response_type": "code", "redirect_uri": cfg["REDIRECT_URI"],
                                "state": state})
    print("1) Mở đường dẫn này trên điện thoại, đăng nhập và bấm đồng ý:\n")
    print(f"   {AUTH_URL}?{q}\n")
    print("2) Trang callback sẽ hiện một mã. Dán mã đó vào đây (hết hạn sau vài phút).")
    code = input("Mã: ").strip()
    if not code:
        sys.exit("Chưa nhập mã.")
    tok = token_request(cfg, {"code": code, "grant_type": "authorization_code",
                              "redirect_uri": cfg["REDIRECT_URI"]})
    print(f"Kết nối thành công. open_id={tok.get('open_id')}, quyền: {tok.get('scope')}")


def access_token(cfg):
    if not os.path.exists(TOKENS):
        sys.exit("Chưa kết nối tài khoản. Chạy: python3 tiktok_draft.py login")
    tok = json.load(open(TOKENS))
    if time.time() > tok["obtained_at"] + int(tok.get("expires_in", 0)) - 300:
        tok = token_request(cfg, {"grant_type": "refresh_token",
                                  "refresh_token": tok["refresh_token"]})
    return tok["access_token"]


def auth_headers(tok):
    return {"Authorization": f"Bearer {tok}", "Content-Type": "application/json; charset=UTF-8"}


def plan_chunks(size):
    if size < MIN_CHUNK:
        return size, 1
    chunk = min(CHUNK, size)
    return chunk, max(1, size // chunk)


def cmd_upload(cfg, path):
    if not os.path.isfile(path):
        sys.exit(f"Không thấy file {path}")
    tok = access_token(cfg)
    size = os.path.getsize(path)
    chunk, count = plan_chunks(size)
    code, res = http("POST", f"{API}/post/publish/inbox/video/init/",
                     {"source_info": {"source": "FILE_UPLOAD", "video_size": size,
                                      "chunk_size": chunk, "total_chunk_count": count}},
                     auth_headers(tok))
    if code != 200 or res.get("error", {}).get("code") not in (None, "ok"):
        sys.exit(f"Lỗi khởi tạo ({code}): {res}")
    publish_id, upload_url = res["data"]["publish_id"], res["data"]["upload_url"]
    with open(path, "rb") as f:
        for i in range(count):
            start = i * chunk
            end = size - 1 if i == count - 1 else start + chunk - 1
            f.seek(start)
            part = f.read(end - start + 1)
            c, r = http("PUT", upload_url, raw=part, headers={
                "Content-Type": "video/mp4", "Content-Length": str(len(part)),
                "Content-Range": f"bytes {start}-{end}/{size}"})
            if c not in (200, 201, 206):
                sys.exit(f"Lỗi tải phần {i + 1}/{count} ({c}): {r}")
            print(f"  Đã tải phần {i + 1}/{count}")
    print(f"Đã gửi. publish_id={publish_id}. Đang chờ TikTok xử lý...")
    wait_status(cfg, publish_id)


def wait_status(cfg, publish_id, tries=20):
    for _ in range(tries):
        code, res = http("POST", f"{API}/post/publish/status/fetch/",
                         {"publish_id": publish_id}, auth_headers(access_token(cfg)))
        st = res.get("data", {}).get("status")
        print(f"  Trạng thái: {st}")
        if st == "SEND_TO_USER_INBOX":
            print("Xong: mở app TikTok, xem thông báo hộp thư để chỉnh sửa và đăng.")
            return
        if st == "FAILED" or code != 200:
            sys.exit(f"Thất bại: {res}")
        time.sleep(5)
    print("Chưa xong, kiểm tra lại sau: python3 tiktok_draft.py status " + publish_id)


def main():
    if len(sys.argv) < 2 or sys.argv[1] not in ("login", "upload", "status"):
        sys.exit(__doc__)
    cfg = load_config()
    if sys.argv[1] == "login":
        cmd_login(cfg)
    elif sys.argv[1] == "upload":
        if len(sys.argv) < 3:
            sys.exit("Dùng: python3 tiktok_draft.py upload video.mp4")
        cmd_upload(cfg, sys.argv[2])
    else:
        wait_status(cfg, sys.argv[2], tries=1)


if __name__ == "__main__":
    main()
