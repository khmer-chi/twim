---
title: 自簽憑證 curl 可以、Rust 卻連不上：CaUsedAsEndEntity
createtime: 202612171010
description: 用 openssl req -x509 產生的自簽憑證，rustls 會拒絕連線並回報 CaUsedAsEndEntity。說明原因，並附上先建 CA 再簽伺服器憑證的完整指令。
---

本機測試 HTTPS 時，網路上最常見的自簽憑證指令是這個：

```bash
openssl req -x509 -newkey rsa:2048 -nodes \
  -keyout server.key -out server.crt -days 30 \
  -subj /CN=localhost \
  -addext 'subjectAltName=DNS:localhost,IP:127.0.0.1'
```

用 `curl --cacert server.crt` 連線正常，換成 Rust 寫的程式（用 rustls）就失敗：

```txt
invalid peer certificate: Other(OtherError(CaUsedAsEndEntity))
```

有些程式只會顯示「憑證無效」，連 `CaUsedAsEndEntity` 都看不到，更難猜。

## 原因

`openssl req -x509` 產生的其實是一張 **CA 憑證**。看一下內容就知道：

```bash
openssl x509 -in server.crt -noout -ext basicConstraints
```

```txt
X509v3 Basic Constraints: critical
    CA:TRUE
```

CA 憑證是用來簽發其他憑證的，伺服器出示的應該是一般憑證（end entity）。拿 CA 憑證直接當伺服器憑證，就像拿印章當身分證。

curl 搭配 OpenSSL 時接受這種用法，rustls 比較嚴格，直接拒絕。錯誤名稱的意思就是「CA 被當成終端憑證使用」。

我用同一張憑證實際測試：

| 用戶端 | `CA:TRUE` 的自簽憑證 | 下面的做法 |
| --- | --- | --- |
| curl | 成功 | 成功 |
| Rust（rustls 0.23） | `CaUsedAsEndEntity` | 成功 |

## 正確做法：先建 CA，再簽伺服器憑證

### 1. 建立自己的 CA

```bash
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes \
  -keyout ca.key -out ca.crt -days 3650 \
  -subj '/CN=My Local CA' \
  -addext 'basicConstraints=critical,CA:TRUE' \
  -addext 'keyUsage=critical,keyCertSign,cRLSign'
```

### 2. 產生伺服器的金鑰和簽署要求

```bash
openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes \
  -keyout server.key -out server.csr \
  -subj /CN=localhost
```

### 3. 寫好憑證的用途

存成 `server.ext`：

```ini
basicConstraints=critical,CA:FALSE
keyUsage=critical,digitalSignature
extendedKeyUsage=serverAuth
subjectAltName=DNS:localhost,IP:127.0.0.1
```

### 4. 用 CA 簽發

```bash
openssl x509 -req -in server.csr \
  -CA ca.crt -CAkey ca.key -CAcreateserial \
  -out server.crt -days 825 -extfile server.ext
```

### 5. 檢查

```bash
openssl verify -CAfile ca.crt server.crt
# server.crt: OK
```

伺服器使用 `server.crt` 和 `server.key`，用戶端只要信任 `ca.crt`。

## 其他常見錯誤

- **連線用的名稱不在 `subjectAltName` 裡。** 現在的用戶端不看 `CN`，只看這個欄位。用區網 IP 連線，就要加上 `IP:192.168.1.10`。
- **把網域和 IP 寫反。** IP 要用 `IP:` 開頭，寫成 `DNS:127.0.0.1` 有些用戶端不接受。
- **程式不讀系統的信任清單。** 很多 Rust 程式用自己內建的根憑證，把 CA 加到 macOS 鑰匙圈也沒用，要在程式裡載入 `ca.crt`。

## 兩件要注意的事

`ca.key` 要收好。任何人拿到它，都能簽出你的電腦會信任的憑證，**不要放進 git**。

如果只是自己開發網頁、不需要控制細節，[mkcert](https://github.com/FiloSottile/mkcert) 會自動做完以上步驟。知道原理之後，遇到 CI、容器或手機測試，就能自己處理。
