# GigaNexus Gateway — Endpoint Server 與端點 Agent 開發手冊(Node.js 後端 + Rust Agent,WebSocket)

> 適用對象:RustIt 的 Endpoint Server(`RustIt/ItAgentBack`,Node.js + Fastify)、Rust Agent(`RustIt/RustAgent/crates/agent`)、Rust Watchdog 的開發者(W6)。
> 對應 PRD 版本:**v0.9**(2026-10-01)。相關規格:[PRD.md](PRD.md) §7.4(WebSocket)、§7.6(Agent 通道);[ARCHITECTURE.md](ARCHITECTURE.md) T6、T8、D2、D3;一般下游後端規範見 [BACKEND-GUIDE.md](BACKEND-GUIDE.md);RustIt 的產品規格見 `../RustIt/docs/PRD.md`。

---

## 1. 文件資訊

| 項目 | 內容 |
| --- | --- |
| 文件版本 | v0.13(2026-10-28:RustIt P7 軟體派送收尾,補齊 2026-10-22 之後合併的行為〔RustIt develop:收尾 !56 / !57、Agent 0.9.2 !58、Agent 0.9.3 !65;migration 0009、0010 已套測試區〕:§8.3 補 `GET /api/endpoint/batches`〔批次清單,`state=pending_approval` 即待核可清單〕;`software.install` 的套件 `timeout_sec`〔300–7200,預設 1800〕與主機指令逾時換算;結果的 `installed_version`、`already_installed`、`previous_version`、`version_unknown`〔0.9.2 版本比對〕;`running` 的 `result.deferred`〔電池 / 計量網路延後中,0.9.3,不是獨立指令狀態〕;Windows Installer 忙碌與 `INSTALL_BUSY` / `installer_busy`〔0.9.3〕;§5.9 / §10 E4 軟體庫與版本檔目錄測試 / 正式分開〔`RustIT\test\`、`RustIT\prod\`〕;更正 `system.reboot` 沒有多台批次 API、只能單台建立,單台累計超過門檻時自動成為待核可批次並走 `/approve-command`;0.9.3 VM 重驗結果待驗收報告,本版不寫)。v0.12(2026-10-22:RustIt P7 軟體派送測試區完成〔P7-1 後端 MR !50、P7-2 / P7-3 Agent 0.9.0 MR !51,OpenAPI v56〕:§5.9 套件下載 API `GET /agent/v1/packages/{id}`;§6.6 本機信任清單 `[software]`;§8.2 `endpoint.software.manage` 擴及軟體目錄與覆核;§8.3 軟體目錄 / 派送 / 批次第二人核可〔`approve` 與 `approve-command` 兩條路由〕API,指令類型 `software.install` / `software.uninstall` / `system.reboot` / `system.reboot.cancel` 已實作〔等級、有效期與逾時、每台上限、參數快照、錯誤代碼、本機重開機上限、`REBOOT_PENDING`〕與告警 `software_install_failed` / `reboot_pending` / `software_file_tampered`;§11 補軟體派送項目;設計見 `RustIt/docs/P7-SOFTWARE-DESIGN.md`,失敗處理與簽章者換新見 `RustIt/docs/RUNBOOK.md` §3、§4;VM 驗收待補)。v0.11(2026-10-21:RustIt P6 升級測試區完成:§6.5 / §7.4 升級流程定案〔目標版本由發佈環下發、`GET /agent/v1/releases/…` 下載、SHA-256 + Authenticode + 簽章者〔主機清單 ∩ 本機清單〕+ 版本資源驗證、2 分鐘健康檢查與自動還原、失敗 2 次停止與 30 分鐘冷卻;Watchdog 升級 Agent、Agent 替換 Watchdog〕;§7.1 / §7.2 版本看守與管道 `prepare_shutdown` 實作、新增 `replace_watchdog`;§7.3 回應 `target`、請求 `upgrade`;§8.2 `endpoint.software.manage` 用於版本與發佈環;§8.3 版本 / 發佈環 / 所屬環 / 升級狀態 API、`agent.upgrade` 已實作、告警 `upgrade_failed` / `version_mismatch`;§8.6 GigaItApp「Agent 版本」;§10.2 E4 測試區版本檔目錄;§11 補升級項目;設計見 `RustIt/docs/P6-UPGRADE-DESIGN.md`,發版流程見 `RustIt/docs/RUNBOOK.md`)。v0.10(2026-10-20:RustIt P5 完成驗收:§7 Watchdog 0.1.0 / Agent 0.6.0 測試區 VM 驗收通過;§8.3 事件類告警只保留第一次觸發的 `detail`;§8.6 GigaItApp 告警畫面與權限對應〔關閉告警等同一般指令權限〕;§11 註記測試區已驗證項目)。v0.9(2026-10-19:配合 RustIt P5 監測實作:§6.3 心跳 `health`、hello `cert_not_after`;§6.4 / §7.2 本機管道訊息定案〔`get_status` / `status`,加 `previous_exit` 等欄位;`prepare_shutdown` 只定義、P6 實作〕;§7.1 Watchdog 看守規則與 Installer 判斷;§7.3 `watchdog/report` 契約、路徑白名單與 Watchdog 事件類型;§8.2 / §8.3 告警與健康 API(關閉告警沿用 `endpoint.command.basic`);§10.1 G8 憑證到期日改由 Nginx 轉送;§11 補 Watchdog 項目;設計見 `RustIt/docs/P5-MONITOR-DESIGN.md`)。v0.8(2026-10-16:配合 RustIt E6 資料範圍實作:§8.2 資料範圍定案〔依 `cos`;全部公司角色由 Endpoint Server 設定 `ENDPOINT_SCOPE_ALL_ROLES` 指定;電腦所屬公司由憑證 FQDN / 回報網域自動判定或 IT 指定;範圍外一律 404〕、§8.3 加 `PUT /devices/{deviceId}/company` 與清單 `company` 篩選、§10.2 E6 改已決定、§11 加憑證 CN 須為 FQDN;設計見 `RustIt/docs/E6-COMPANY-SCOPE-DESIGN.md`)。v0.7(2026-10-16:配合 RustIt P3 資料呈現實作:§8.3 清單改為分頁 + 篩選、補事件 / 下載資產 JSON / 合併 API,`PUT /status` 加退役;§10 E6 註記已列為上線前必辦,設計見 `RustIt/docs/P3-DATA-DESIGN.md`)。v0.6(2026-10-15:配合 RustIt P4 指令通道實作:§8.3 補指令紀錄 / 批次 / 日誌下載 API 與 Agent 指令附檔上傳、§8.4 補 `command_update_ack`、`prepare_shutdown` 重連秒數,正式契約以 `RustIt/docs/contracts/` 為準)。v0.5(2026-10-13:配合 RustIt 第二階段計畫 `../../RustIt/docs/PLATFORM-PLAN.md` §10:權限 `endpoint.software.manage`、指令類型 `message.show` / `agent.diagnose` / `logs.collect` / `agent.log_level`、使用者端程式(托盤)與監控服務分開、資產完整回報由 Server 比對、Agent 本機持久化與離線紀錄、主機忙碌 `429` 與最低支援版本、硬體指紋協助合併、升級套件路徑 E4)。v0.4(2026-10-06:Endpoint Server 由 Rust Axum 改為 Node.js〔`RustIt/ItAgentBack`〕,Rust 只負責端點的 Agent、Watchdog、托盤;資料存 SQL Server + MongoDB + Redis;通道、port、權限、API 不變。v0.3〔2026-10-01〕:Agent 通道由 gRPC 改為 HTTPS / WebSocket) |
| 建立日期 | 2026-09-25 |
| 適用範圍 | 端點電腦上的程式(Rust Agent、Rust Watchdog)經 Gateway `:9443` 連到 Endpoint Server 的通道;同一台電腦上的本機通道;IT 管理頁面經 BFF 管理電腦與下指令(§8) |
| 不在範圍 | Endpoint Server 的業務功能與正式訊息格式(由 W6-1 定義);端點電腦的軟體派送方式 |
| 維護者 | Gateway 負責人(通道規格)、W6 負責人(§5–§7 的程式規範) |

**為什麼不用 gRPC(2026-09-29 決定)**:1,000 台以內的端點,一條 WebSocket 接收指令、HTTPS 回報資料已足夠;gRPC 的效益在萬台規模才明顯。WebSocket 可直接沿用 Nginx、瀏覽器與 Node.js(`ws`)的既有支援,除錯工具也較普及。

**HTTPS / WebSocket 經 `:9443` 只用在端點電腦**。其他後端(例如 MES)對外的 API 一律走 HTTP/JSON,經 BFF 轉送([BACKEND-GUIDE.md](BACKEND-GUIDE.md))。`:9443` 只接受 Agent 專用中繼 CA 簽發的裝置憑證。

**實作狀態**:

| 項目 | 狀態 |
| --- | --- |
| Gateway `:9443` 設定(`nginx/conf.d/agent.conf`) | ✅ 2026-10-07 改為 HTTPS / WebSocket(`proxy_pass https://$endpoint_agent_upstream`,HTTP/1.1,§4);測試區只信任臨時 Agent 中繼 CA(`allowlists/test/agent-issuers.conf`);正式區 2026-10-30 起只信任正式區臨時 Agent 中繼 CA(`allowlists/prod/agent-issuers.conf`,`deploy/host3-prod-temp-pki.sh` 產生),AD CS 到位後替換 |
| §3.4、§6–§7 的 Rust 寫法 | 建議做法,**尚未實測**,開發時先做 PoC(特別是 Windows 憑證存放區的不可匯出私鑰) |
| Endpoint Server(`RustIt/ItAgentBack`,§5) | 測試區運作中(2026-10-07,回報、WebSocket 心跳、電腦清單;指令 P4、監測 P5、升級 P6、軟體派送 P7 已上測試區〔Agent 0.9.3 pilot〕,2026-10-21 Agent 0.8.2 / Watchdog 0.3.2 經發佈環升級驗證);後續階段依 `../../RustIt/docs/PLATFORM-PLAN.md`(P1–P8)。基本階段 `../../RustIt/docs/archive/INTEGRATION-PLAN.md`、決策 `../../RustIt/docs/decisions/0004-node-endpoint-server.md` |

---

## 2. 全貌

```mermaid
flowchart LR
    subgraph PC ["端點電腦(網域電腦或同內網的非網域電腦)"]
        AG["Rust Agent<br/>Windows 服務"]
        WD["Rust Watchdog<br/>Windows 服務"]
        TR["RustIt 托盤<br/>(使用者身分)"]
        CS[("電腦憑證存放區<br/>私鑰不可匯出")]
        WD <-->|"C3 具名管道"| AG
        TR <-->|"具名管道(唯讀 / 使用者功能)"| AG
        AG -.-> CS
        WD -.-> CS
    end

    subgraph GW ["Gateway(:9443 以 IP 存取)"]
        N9[":9443<br/>mTLS 必要 + HTTP/1.1"]
        N4[":443"]
        BFF["BFF"]
    end

    subgraph EPS ["Endpoint Server(RustIt/ItAgentBack,Node.js)"]
        G[":51241<br/>Agent 通道 HTTPS / WSS"]
        H[":51240<br/>管理 API / 瀏覽器 WebSocket"]
    end

    B["瀏覽器<br/>IT 端點管理台"]

    AG -->|"C1 HTTPS 回報 + WSS 指令"| N9
    WD -->|"C2 HTTPS 上報"| N9
    N9 -->|"proxy_pass https://<br/>+ x-client-cert-*"| G
    B --> N4
    N4 -->|"C4 /api/endpoint/*"| BFF -->|"X-Internal-Token"| H
    N4 -->|"C5 /ws/endpoint/*<br/>auth_request 後直連"| H
```

| # | 通道 | 路徑 | 協定 | 身分 | 規範 |
| --- | --- | --- | --- | --- | --- |
| C1 | Agent 上行 | Rust Agent → Nginx `:9443` → Endpoint Server `:51241` | HTTPS(回報資料)+ 一條 WebSocket 長連線(心跳、接收指令、回報指令進度) | 電腦憑證(mTLS) | §4–§6 |
| C2 | Watchdog 上行 | Rust Watchdog → Nginx `:9443` → Endpoint Server `:51241` | HTTPS 單次請求 | **同一張**電腦憑證 | §7.3 |
| C3 | 本機 | Rust Watchdog ↔ Rust Agent(同一台電腦) | Windows 具名管道,JSON 訊息 | Windows 帳號(管道 ACL) | §7.2 |
| C4 | 管理 API | 瀏覽器 → `:443/api/endpoint/*` → BFF → `:51240` | HTTP/JSON | `X-Internal-Token`(`aud` = `endpoint-api`) | §8、[BACKEND-GUIDE.md](BACKEND-GUIDE.md) |
| C5 | 串流 WebSocket | 瀏覽器 → `:443/ws/endpoint/{pc}` → `:51240` | WebSocket | `X-Internal-Token`(Nginx `auth_request` 取得) | §5.8 |

### 2.1 分工

| 項目 | Gateway(Nginx) | Endpoint Server | Rust Agent | Rust Watchdog | IT |
| --- | --- | --- | --- | --- | --- |
| 驗證裝置憑證(簽發者、效期、CRL) | ✅ | 只讀 Nginx 傳來的標頭 | 出示憑證 | 出示憑證 | 發放 / 撤銷憑證 |
| 裝置登錄、停用、DN ↔ 電腦對應 | — | ✅ | — | — | 維護 |
| 同一張憑證的連線數上限、逾時 | ✅ | — | 退避重連 | 退避重試 | — |
| 單則訊息 / 請求大小上限 | 不限制(§4) | ✅ | — | — | — |
| 應用層心跳、離線判斷 | — | ✅ | ✅ | — | — |
| Agent 存活 / 健康 / 版本監控、重啟、升級 | — | 下達目標版本 | 提供本機狀態(C3) | ✅ | — |
| CRL 更新到 Nginx | ✅(未完成,§10 G1) | — | — | — | 發布 CRL |

---

## 3. 裝置身分與憑證

### 3.1 兩種電腦

| 項目 | 網域電腦(碩禾 / 碩禾_新 / 鹽城碩禾) | 非網域電腦(同一內網,例如禾迅) |
| --- | --- | --- |
| 發放 | AD CS 範本「GigaNexus Agent」+ GPO **電腦憑證自動註冊** | IT 以同一範本另行簽發(建議流程如下) |
| 存放 | `LocalMachine\My`,私鑰不可匯出 | 同左 |
| 根憑證 | GPO 派送到 `LocalMachine\Root` | 安裝時一併匯入 `LocalMachine\Root`(PRD §14.1) |
| 續約 | 自動(到期前由 Windows 自動續約,指紋會改變) | **人工**;Watchdog 回報剩餘天數(§7.3),到期前 30 天通知 IT |
| 撤銷 | IT 在 AD CS 撤銷 → CRL → Nginx(§10 G1) | 同左 |

非網域電腦的建議流程(金鑰在電腦上產生,不經過 IT 的電腦):

1. 在該電腦以系統管理員執行 `certreq -new agent.inf agent.csr`(`agent.inf` 設定 `MachineKeySet = TRUE`、`Exportable = FALSE`、Subject 依 §3.2)。
2. IT 以「GigaNexus Agent」範本簽發 `agent.csr`,把 `agent.cer` 交回。
3. 在該電腦執行 `certreq -accept agent.cer`,憑證與私鑰配對後存入 `LocalMachine\My`。

> RustIt PRD 另規劃「首次註冊以一次性 enrollment token 取得裝置憑證」。與上述 AD CS 方式擇一,於 W6-1 定案(§10 E8)。

### 3.2 憑證規格

| 項目 | 規則 |
| --- | --- |
| 簽發者 | **Agent 專用中繼 CA**;Nginx 只接受 `nginx/allowlists/<區域>/agent-issuers.conf` 列出的簽發者,其他 CA 簽發的一律 403 |
| 用途(EKU) | Client Authentication |
| 金鑰 | ECDSA P-256 或 RSA 2048 以上;私鑰不可匯出 |
| Subject | PRD §7.6 為 `CN=<電腦名稱>`;**三個網域加上非網域電腦的電腦名稱可能重複**,建議改用電腦 FQDN,非網域電腦用 `CN=<公司代碼>-<電腦名稱>`(待確認,§10 E1) |
| SAN | 網域電腦帶 AD 電腦物件 GUID(PRD §7.6);Nginx **不會轉送 SAN**,Endpoint Server 只看得到 Subject DN 與指紋 |

### 3.3 Endpoint Server 如何識別裝置

- 以 **`x-client-cert-dn` 完整字串**作為裝置鍵,不要只取 CN(理由見 §3.2)。
- `x-client-cert-fp` 在續約後會改變:同一 DN 出現新指紋時,更新登錄表並寫稽核紀錄;同一 DN 同時有兩個不同指紋在線上時告警(可能是憑證被複製或電腦被複製)。
- 電腦改名等於新的 DN,視為新裝置,由 IT 在管理台合併。
- 為協助合併,Agent 在 `hello` 帶硬體指紋(BIOS 序號 + 主機板 UUID);新登錄裝置的指紋與既有裝置相同時(重灌、改名、換憑證)標記「疑似同一台」,**由 IT 確認後合併**,不自動合併(虛擬機或序號空白會誤併)。裝置鍵仍是 DN。

### 3.4 程式如何取用電腦憑證

Agent 與 Watchdog 都以 **LocalSystem** 執行,才能使用 `LocalMachine\My` 的私鑰。挑選規則相同:簽發者為 Agent 專用中繼 CA、EKU 含 Client Authentication、在效期內,多張時取 `NotAfter` 最晚的一張。**每次建立連線都重新挑選**,自動續約後不需要重啟。

| 做法(未實測,需 PoC) | 說明 |
| --- | --- |
| `rustls` + `rustls-cng` | 以 Windows CNG 開啟 `LocalMachine\My` 的憑證,私鑰留在 CNG 內簽章(不可匯出也能用),實作 `rustls::client::ResolvesClientCert`,每次握手重新挑選 |
| 不建議 `native-tls` | 其用戶端憑證需以 PKCS#12 載入,私鑰必須可匯出 |

HTTP 用 `reqwest`、WebSocket 用 `tokio-tungstenite`,兩者共用同一個 `rustls::ClientConfig`。本機開發沒有 Windows 憑證存放區時,改用 PEM 檔(§9)。程式應把「憑證來源」抽成 trait:正式環境讀存放區,開發環境讀檔案。

---

## 4. Gateway 提供的 `:9443` 通道

設定檔:`nginx/conf.d/agent.conf`(2026-10-07 已依本節改寫)。

| 項目 | 規格 |
| --- | --- |
| 位址 | `<gateway-ip>:9443`(測試區、正式區各自的主機 IP;不用主機名稱,PRD Q1) |
| 協定 | **HTTP/1.1** over TLS 1.2 / 1.3。WebSocket 以 HTTP/1.1 `Upgrade` 建立;Nginx 不支援以 HTTP/2 承載 WebSocket,`:9443` 不開 `http2` |
| 伺服器憑證 | 企業 CA 簽發,SAN 帶 Gateway IP;端點電腦需信任企業根 CA(`LocalMachine\Root`) |
| 用戶端憑證 | **必要**;簽發者限定 Agent 專用中繼 CA;檢查效期與 CRL |
| 轉送 | **所有路徑**都轉給 Endpoint Server `:51241`(`proxy_pass https://`),新增 API 不需要改 Nginx |
| Nginx → Endpoint Server | TLS,Nginx 以企業根 CA 驗證 Endpoint Server 的憑證(`proxy_ssl_verify on`,§5.1) |
| WebSocket | `proxy_http_version 1.1`、`Upgrade` / `Connection` 標頭映射(沿用 `snippets/websocket.conf` 的寫法) |
| 逾時 | `proxy_read_timeout` / `proxy_send_timeout` 1 小時:**任一方向超過 1 小時沒有資料就中斷**(心跳見 §5.3) |
| 同時連線數 | 每張裝置憑證 **10 條**(`limit_conn`,以憑證指紋計算;Agent 與 Watchdog 使用同一張憑證,共用額度),超過回 429。HTTP/1.1 下一條 TCP 連線同時只處理一個請求,Agent 的 WebSocket 佔 1 條、回報請求以 keep-alive 重用 1–2 條 |
| 請求大小 | 不限制(`client_max_body_size 0`);單則訊息 / 請求上限由 Endpoint Server 設定 |

建議設定(改寫時參考;實際以 `nginx -t` 與 E2E 為準):

```nginx
location / {
    proxy_http_version 1.1;
    proxy_set_header Upgrade    $http_upgrade;
    proxy_set_header Connection $connection_upgrade;
    proxy_set_header x-client-cert-dn  $ssl_client_s_dn;
    proxy_set_header x-client-cert-fp  $ssl_client_fingerprint;
    proxy_set_header x-client-verify   $ssl_client_verify;
    proxy_set_header x-request-id      $request_id;
    proxy_read_timeout 1h;
    proxy_send_timeout 1h;
    client_max_body_size 0;
    proxy_ssl_trusted_certificate /etc/nginx/pki/ca.crt;
    proxy_ssl_verify on;
    proxy_ssl_server_name on;
    proxy_pass https://$endpoint_agent_upstream;
}
```

### 4.1 轉送給 Endpoint Server 的標頭

| 標頭 | 內容 | 範例 |
| --- | --- | --- |
| `x-client-cert-dn` | 用戶端憑證 Subject,RFC 2253 格式(**RDN 順序與憑證相反**) | `O=GigaNexus Dev,CN=PC-001` |
| `x-client-cert-fp` | 憑證 SHA-1 指紋,小寫十六進位 40 字 | `574f45a0357c7d134a9e2f78cd7ed4dc0444ee77` |
| `x-client-verify` | 驗證結果;能到達上游的一定是 `SUCCESS` | `SUCCESS` |
| `x-request-id` | Nginx 產生的請求 ID;**一條 WebSocket 連線只有一個** | `fa514d1f828b4bed79db8e6a1f2eaf32` |

- Agent 自己送的同名標頭會被 Nginx **覆寫**(`proxy_set_header`);其他標頭(例如 `user-agent`)原樣轉送,**不可當作身分依據**。
- Endpoint Server 看到的連線來源是 Nginx,不是 Agent;不要用連線的對端位址判斷裝置或 IP。電腦的 IP 由 Agent 在訊息中回報。

### 4.2 被拒絕時用戶端看到什麼

| 情況 | Nginx 回應 | 用戶端處理 |
| --- | --- | --- |
| 沒有憑證、過期、已撤銷、非企業 CA 簽發、CRL 過期 | HTTP 400(TLS 握手成功後才回,見 §10 G2);WebSocket 升級失敗 | **憑證問題**:不要快速重試,退避到每 10 分鐘;寫 Windows 事件記錄(Subject、到期日、指紋) |
| 簽發者不是 Agent 專用中繼 CA | HTTP 403 | 同上 |
| 同一張憑證超過 10 條連線 | HTTP 429 | 退避重試 |
| Endpoint Server 忙碌(大量補傳) | HTTP 429 + `Retry-After`(秒) | 依 `Retry-After` 等待並加隨機延遲,不計入一般錯誤退避 |
| Endpoint Server 停止或無回應 | HTTP 502 / 504;已建立的 WebSocket 中斷 | 退避重試 |
| Nginx reload / 重啟、連線閒置超過 1 小時 | WebSocket 關閉(close frame 或 TCP 中斷) | 重建連線(含隨機延遲) |

---

## 5. Endpoint Server 規範(RustIt `ItAgentBack`,Node.js + Fastify)

### 5.1 監聽與 TLS

- `:51241` 提供 Agent 通道,**HTTPS + WebSocket over TLS**(BACKEND-GUIDE §3.3 登記為 `endpoint-agent`);防火牆**只允許 Gateway 主機**連入。
- 伺服器憑證由企業 CA 簽發,**SAN 必須包含 Nginx 連線時使用的名稱**,也就是 `ENDPOINT_AGENT_UPSTREAM` 的主機部分:與 Gateway 在同一個 Docker 網路時為 `endpoint-server`(DNS),跨主機以 IP 連線時放 IP(`iPAddress`)。名稱不符時 Nginx 回 502。
- 不要求用戶端憑證(Nginx 不會出示);裝置身分只看 §4.1 的標頭。
- `:51240`(管理 API、瀏覽器 WebSocket)與 `:51241` 分開監聽,避免 Agent 通道的路由被瀏覽器流量誤用。

### 5.2 裝置身分(Fastify hook)

`:51241` 的所有路由都先經過身分 hook 取得裝置,未通過一律 401,不進入業務邏輯(`:51240` 是另一個 Fastify 實例,只認 `X-Internal-Token`,兩者不共用 hook):

```ts
// 只信任 Nginx 以 proxy_set_header 設定的值(Agent 自送的同名標頭會被覆寫)
agentApp.addHook('onRequest', async (req, reply) => {
  const h = (k: string) => String(req.headers[k] ?? '');
  if (h('x-client-verify') !== 'SUCCESS' || !h('x-client-cert-dn') || !h('x-client-cert-fp')) {
    return reply.code(401).send({ code: 'DEVICE_UNAUTHORIZED' });
  }
  // 以完整 DN 查裝置登錄表(§3.3):停用 → 403;新指紋 → 更新並寫稽核
  req.device = await devices.identify({ dn: h('x-client-cert-dn'), fp: h('x-client-cert-fp') });
});
```

### 5.3 WebSocket 長連線與離線判斷

- 每台 Agent 只維持**一條** WebSocket(`GET /agent/v1/ws`),用來接收指令、送心跳與指令進度;資產與事件等資料量大的回報走 HTTPS(§6.3),不佔用 WebSocket。
- WebSocket 的 ping / pong frame 會穿過 Nginx,但**仍要有應用層心跳**:Agent 每 30 秒送一則 `heartbeat` 訊息,Endpoint Server 回 `heartbeat_ack`。心跳同時帶 Agent 狀態,也確保兩個方向都有資料,不會被 Nginx 的 1 小時逾時切斷。
- 連續 3 次(90 秒)沒收到心跳即判定離線;WebSocket 關閉也立即標記離線。
- Nginx 對上游不做多工:**每一條 Agent WebSocket 都是 Nginx 到 Endpoint Server 的一條獨立 TCP / TLS 連線**。200 台 × 1 條 ≈ 200 條長連線,Node.js 可輕鬆處理(1,000 條上限以實測為準),連線數監控以此估算。

### 5.4 撤銷與停用

- CRL 只在 TLS 握手時檢查。**已建立的 WebSocket 在 CRL 更新後不會被中斷**,直到重連為止。
- 因此 Endpoint Server 要自己維護裝置狀態:IT 停用裝置時,立即以 close code `4403` 關閉該裝置的 WebSocket,HTTPS 請求回 403,重連時也直接拒絕(不等 CRL 更新)。

### 5.5 訊息大小

- Nginx 不限制請求大小(`client_max_body_size 0`)。
- WebSocket 單則訊息上限由 Endpoint Server 設定(建議 1 MB);資產快照、日誌等大資料走 HTTPS 回報,必要時分段。

### 5.6 訊息格式與相容性

- WebSocket 使用 **JSON 文字訊息**,共用信封:`{ "v": 1, "type": "<類型>", "id": "<UUID>", "body": { ... } }`。正式類型清單由 W6-1 定義,資料結構以 `RustIt/docs/contracts/` 的 JSON Schema 與範例檔為準,Agent(Rust)與 Server(Node.js)各自以同一份範例做契約測試。
- 路徑帶版本:`/agent/v1/...`。Agent 是分批升級的,**Endpoint Server 必須同時支援目前版本與前一版的 Agent**。
- 只新增欄位、不改既有欄位的意義;收到不認得的欄位忽略、不認得的 `type` 回 `unsupported`。不相容的變更以新路徑(`/agent/v2/`)並存。
- Agent 在 WebSocket 的第一則訊息 `hello` 回報自己的版本(並以 `user-agent: giganexus-agent/<版本>` 標示),Endpoint Server 依版本決定可用的功能。
- Endpoint Server 在 `hello_ack` 宣告 `min_agent_version`;低於此版本的 Agent 只允許回報與升級,其他指令回 `AGENT_TOO_OLD`。

### 5.7 日誌

每一筆日誌記錄 `x-request-id`、裝置 DN、指紋。一條 WebSocket 只有一個 `x-request-id`,連線內的每則訊息以信封的 `id` 追蹤。

### 5.8 其他入口(`:51240`)

| 入口 | 身分來源 | 注意 |
| --- | --- | --- |
| 管理 API(C4) | `X-Internal-Token`,`aud` = `endpoint-api` | 依 [BACKEND-GUIDE.md](BACKEND-GUIDE.md) §4 驗證;路由由 OpenAPI 匯入 |
| 串流 WebSocket(C5)`/ws/endpoint/{pc}` | Nginx `auth_request` 向 BFF 驗證(權限 `endpoint.remote.operate`)後帶 `X-Internal-Token`、`X-Auth-User`、`X-Request-Id` 直連 | 內部 Token 效期 60 秒,**只在升級(upgrade)時驗證一次**;連線最長 1 小時,每 30 秒送 ping(PRD §7.4) |

### 5.9 套件下載(RustIt P7)

`GET /agent/v1/packages/{packageId}`(`:9443`、同一張裝置憑證、不跟隨重新導向):`software.install` 的安裝檔下載,與升級用的 `/agent/v1/releases/…`(§7.4)分開。

- 只給**有尚未結束(`sent` / `acked` / `running`)的此套件 `software.install` 指令**的裝置,且指令快照須與目前軟體目錄一致;否則 `404 ITA_PACKAGE_NOT_FOUND`(不洩漏套件是否存在)。
- 支援 `Range` / `206`;起點超出檔案 `416`(`Content-Range: bytes */大小`)。
- 主機回應前複驗 SHA-256:檔案被換掉 `503 ITA_PACKAGE_CHANGED`(同時取消該套件排隊中的安裝〔`PACKAGE_FILE_CHANGED`〕並開 `software_file_tampered` 告警);軟體庫讀不到 `503 ITA_PACKAGE_UNAVAILABLE`(Agent 稍後重試;主機拒絕的 4xx 不重試)。
- 回應標頭 `x-file-sha256` 僅供除錯,**端點以指令快照的 `sha256` 驗證**,驗證失敗(`HASH_MISMATCH`、`SIGNATURE_INVALID`、`SIGNER_NOT_TRUSTED`)不啟動安裝程式。
- 軟體庫(測試區已於 2026-10-27 切到 NAS `RustIT\test\software\`,正式區用 `RustIT\prod\software\`,各區唯讀掛載,見 §10 E4)由 Endpoint Server 讀取,Agent 不直接連 NAS。

---

## 6. Rust Agent 規範(RustIt `RustAgent/crates/agent`)

### 6.1 安裝型態

| 項目 | 規則 |
| --- | --- |
| 執行方式 | Windows 服務 `GigaNexusAgent`(`windows-service` crate),以 **LocalSystem** 執行(需使用電腦憑證私鑰) |
| 失敗復原 | 服務復原選項:第 1、2、後續失敗皆重新啟動(間隔 10 秒、30 秒、60 秒),1 天後重設計數 |
| 目錄 | 程式 `%ProgramFiles%\GigaNexus\Agent\`;設定與日誌 `%ProgramData%\GigaNexus\Agent\`(ACL 只允許 SYSTEM、Administrators) |
| 簽章 | 執行檔以企業程式碼簽章憑證簽署(Authenticode,RustIt ADR 0003),Watchdog 升級時會驗證(§7.4) |
| 安裝 | MSI,經 GPO 派送(RustIt PRD);Gateway 位址(`<gateway-ip>:9443`)依部署區不同,由安裝程式寫入設定檔 |

### 6.2 連線

- 建立**一個** `rustls::ClientConfig`(用戶端憑證依 §3.4 每次握手重新挑選;信任 `LocalMachine\Root` 的企業根 CA),HTTPS(`reqwest::Client`,keep-alive 重用連線)與 WebSocket(`tokio-tungstenite`)共用。
- 整個程式只維持**一條** WebSocket;斷線時依 §6.3 重建。

### 6.3 主流程

1. 服務啟動時先隨機延遲 0–30 秒再連線,避免 Gateway 或 Endpoint Server 重啟後 200 台同時湧入。
2. 開啟 WebSocket `wss://<gateway-ip>:9443/agent/v1/ws`,第一則送 `hello`(Agent 版本、作業系統、電腦名稱、IP、開機時間、裝置憑證到期日 `cert_not_after`)。
3. 之後每 30 秒送 `heartbeat`,帶健康摘要 `health`(CPU、記憶體、最小剩餘磁碟比例與磁碟代號、開機秒數、Agent 記憶體;取不到的欄位省略,主機下發 `health_enabled: false` 時不帶,RustIt P5-1);同時持續接收 Endpoint Server 下達的 `command`,以 `command_update` 回報進度。
4. 資產快照、事件、指令的大量結果以 HTTPS `POST /agent/v1/...` 回報(開機完整回報、每 24 小時完整掃描;一律送**完整資產**,內容沒變只比對雜湊,軟硬體變更由 Endpoint Server 比對前後兩份產生事件 `software_installed` / `software_removed` / `software_updated` / `software_changed_bulk` / `hardware_changed`,RustIt P5-1)。
4a. **先記本機,再送主機**:快照、事件、指令結果先寫本機加密持久化(SQLite + AES-256-GCM + DPAPI,`%ProgramData%\GigaNexus\Agent\state\`),主機確認後才刪除;連不上時記錄斷線時間與原因,重連後以 `POST /agent/v1/sync` 補傳並送 `offline_period` 事件(RustIt PLATFORM-PLAN §4.2)。
5. WebSocket 結束或出錯時,依 §4.2 判斷原因,**等待後重建**:一般錯誤 1 秒起指數退避(上限 2 分鐘,加 ±20% 隨機);憑證錯誤每 10 分鐘。

### 6.4 本機狀態服務

Agent 在本機具名管道上提供狀態查詢(§7.2),讓 Watchdog 讀取健康狀態與版本。狀態包含:WebSocket 是否連線、最後一次收到 `heartbeat_ack` 的時間、最近一次錯誤(含憑證錯誤)、憑證到期日、上次結束原因。

Agent 正常收尾時在本機記下結束原因(`stop` / `shutdown` / `restart_command`),下次啟動放進 `agent_started` 事件的 `previous_exit` 與管道 `status`;沒有紀錄即 `unexpected`(被結束行程、當掉、斷電),首次執行為 `first_run`。Endpoint Server 以此計算非正常重啟(RustIt P5-1)。

### 6.5 升級

Agent **不覆寫自己**;由 Watchdog 停止服務、替換檔案、重新啟動(§7.4)。Agent 收到本機管道的 `prepare_shutdown` 時停止接新指令、送完待送的 `command_update` 與事件(上限 20 秒)、以 1000 關閉 WebSocket 後回覆;執行中的指令最多等 60 秒,逾時記 `failed` / `AGENT_UPGRADING`。反過來,Watchdog 的新版由 **Agent 替換**(管道 `replace_watchdog`,§7.4)。IT 對單台下 `agent.upgrade`(§8.3)時,Agent 只把要求交給 Watchdog(管道 `status.upgrade_requested`),指令 `succeeded` 只代表已交出,實際結果看升級狀態與事件(RustIt P6,Agent 0.7.0 起)。

### 6.6 本機軟體信任清單 `[software]`(RustIt P7)

軟體派送的簽章者信任**分成兩層,實際簽章者必須同時符合**:(1)主機套件的 `signer_thumbprints`(登錄時填,葉憑證 SHA-1 指紋);(2)端點 `agent.toml` 的 `[software] trusted_signers`(由 MSI `-SoftwareSigners` 或 GPO 寫入,主機無法改)。

- 與升級用的 `[upgrade] trusted_signers` **分開**:升級與替換 Watchdog 仍只看 `[upgrade]`,軟體派送只看 `[software]`。
- **本機清單空白 = 不接受任何派送的套件**(不是接受全部)。`draft` 套件(只會派到 `pilot` 環測試機)主機清單為空,仍需簽章有效且簽章者在本機清單內。
- 含 `[software]` 區段的 `agent.toml` 不可給 0.9.0 以前的 Agent 讀(設定結構拒絕未知欄位,舊版啟動失敗),Agent 版本與設定要一起換。
- 廠商換簽章憑證時,先把新指紋加進本機清單(舊的保留),再於主機登錄新版套件時新舊並列;流程見 `RustIt/docs/RUNBOOK.md` §4。

---

## 7. Rust Watchdog 與本機通道

> 原規劃為 C# Watchdog(2026-09-24),2026-10-01 改為 Rust,與 Agent 同在 RustIt 的 Cargo workspace(`RustAgent/crates/watchdog`,`rustit-watchdog` 0.1.0,RustIt P5-2 實作,2026-10-19 合併 develop 並於測試區 VM 驗收通過:結束行程、停止服務、改啟動類型、一般使用者停止被拒、MSI 解除安裝不互拉,見 `RustIt/docs/test-reports/2026-10-19-p5-watchdog-0.6.0.md`),共用憑證來源與訊息契約;與 Agent 由同一個監控 MSI 安裝。P6(2026-10-21 測試區完成)起負責升級 Agent(Watchdog 0.2.0),自己的新版由 Agent 替換(Watchdog 0.3.0 / Agent 0.8.0);目前發佈版本 Agent 0.8.2 / Watchdog 0.3.2。正式契約以 `RustIt/docs/contracts/`(`pipe.schema.json`、`watchdog.schema.json`、`event.schema.json`)為準。

### 7.1 定位

| 項目 | 規則 |
| --- | --- |
| 執行方式 | Windows 服務 `GigaNexusWatchdog`,以 **LocalSystem** 執行 |
| 存活 | 每 30 秒查詢 `GigaNexusAgent` 服務狀態與行程 |
| 健康 | 每 30 秒呼叫本機 `get_status`;連續 3 次失敗(行程在但無回應)→ 停止服務(逾時則結束行程)→ 重新啟動。管道從未成功過(沒有管道的舊版 Agent)不判定卡住;結束行程前先握住行程控制代碼並確認是服務設定的程式與 PID |
| 被停止 / 改設定 | 服務被手動停止(結束代碼 0、不在關機中)立即啟動;啟動類型被改回自動;程式不見或不是同目錄的 `rustit-agent.exe` 只記錄。當掉(結束代碼非 0)先交給 SCM 失敗復原,90 秒寬限後仍停止才啟動 |
| 安裝中 | Windows Installer 執行中(`Global\_MSIExecute` 擁有者為 SYSTEM 且 `msiserver` 執行中,最長 30 分鐘)兩邊都不看守,MSI 安裝 / 升級 / 解除安裝時不互相拉起 |
| 版本 | 依 `watchdog/report` 回應的 `target` 執行升級(§7.4,RustIt P6 已實作);升級期間進入「維護中」,看守暫停,不把升級造成的停止當成竄改 |
| 上報 | **自己**經 `:9443` 回報(§7.3),不經過 Agent |
| 憑證 | 回報電腦憑證剩餘天數(非網域電腦需人工續約) |
| 互相看守 | Agent 也定期檢查 `GigaNexusWatchdog` 服務,停止時以 SCM 重新啟動;兩個服務都設定失敗復原選項 |

**Watchdog 為什麼要自己上報**:Agent 當掉或卡住時,Endpoint Server 只知道「WebSocket 斷了」,不知道原因。Watchdog 能回報「Agent 服務一直重啟失敗」、「版本不符」、「憑證過期」,IT 不必到現場查看。

使用者看得到的介面由 **RustIt 使用者端程式**(托盤 + 視窗,`RustAgent/crates/desktop`,以登入者身分、一般權限執行)負責:我的電腦(電腦名稱、IP、登入人員,供報修與遠端協助回報)、公告通知、嵌入 Gateway 網頁應用(報修、入口網、BPM、信箱、AI 等)。它**與 Agent / Watchdog 分開發版**,以**使用者登入**經 `:443` 連 Gateway,不持有、不使用裝置憑證;使用者結束它不影響監控。與 Agent 只經唯讀管道 `\\.\pipe\giganexus-agent-user-v1`(讀 Agent 狀態、接收提示),不可呼叫 Agent 的管理操作(§10 E3)。

### 7.2 本機通道(C3):具名管道

| 項目 | 規則 |
| --- | --- |
| 管道名稱 | `\\.\pipe\giganexus-agent-v1` |
| 伺服端 | Rust Agent(`tokio::net::windows::named_pipe::ServerOptions`,以安全性描述元限制存取) |
| ACL | `D:P(A;;GA;;;SY)(A;;GA;;;BA)`:只允許 SYSTEM 與 Administrators(托盤另開唯讀管道,權限另訂) |
| 用戶端 | Rust Watchdog(`ClientOptions::open`) |
| 訊息 | 每則一行 JSON(與 §5.6 相同的信封),請求 / 回應:`get_status` → `status`(P6 加 `upgrade_requested`);`prepare_shutdown` / `prepare_shutdown_ack`(Agent 0.7.0 起實作);`replace_watchdog` / `replace_watchdog_ack`(Watchdog → Agent,Agent 0.8.0 起;只接受 `ProgramData\GigaNexus\Agent\cache\watchdog\` 底下的檔案,Agent 自己再驗一次雜湊與簽章)。`prepare_shutdown`、`replace_watchdog` 只接受 SCM 查到的 Watchdog PID。契約 `RustIt/docs/contracts/pipe.schema.json` |
| 伺服端限制 | `first_pipe_instance`(不加入別人先建立的同名管道),隨時保留一個等待中的執行個體;每則請求 1 KB、5 秒逾時,同時最多 4 個連線 |
| 防冒充 | Watchdog 連線後、送出請求前以 `GetNamedPipeServerProcessId` 取得管道伺服端的 PID,與 SCM 查到的 `GigaNexusAgent` 服務 PID 比對,不一致即中斷並記 `agent_pipe_impersonation` |

**不用 `localhost` TCP 的原因**:同一台電腦的任何使用者程式都能連 `localhost` port,只能再自建驗證;可能與其他軟體 port 衝突;防火牆軟體可能跳出提示。具名管道直接以 Windows 帳號控管存取。

`status` 回應(RustIt P5-2;另有 `pid`、`device_status`、`outbox_pending`、`events_pending`、`previous_exit`,見契約):

```json
{ "v": 1, "type": "status", "id": "…", "body": {
  "version": "1.4.2",
  "started_at": "2026-10-01T08:00:00Z",
  "ws_connected": true,
  "last_heartbeat_ack": "2026-10-01T08:30:00Z",
  "last_error": "certificate rejected by gateway (HTTP 400)",
  "cert_not_after": "2027-09-30T00:00:00Z"
} }
```

### 7.3 Watchdog 上行(C2)

- 與 Agent 使用**同一個位址 `:9443`、同一張電腦憑證**,呼叫 `POST /agent/v1/watchdog/report`。
- **Nginx 不需要調整**:`:9443` 轉送所有路徑。Endpoint Server 以路徑區分 Agent 與 Watchdog,以 DN 對應到同一台裝置。
- 兩支程式持有同一把私鑰,Endpoint Server **無法以密碼學區分**是誰呼叫;兩者都以 SYSTEM 執行,能取得 SYSTEM 的人本來就控制了整台電腦,可以接受。Endpoint Server 仍應只讓 `watchdog/*` 路徑做 Watchdog 的事,不要因為 DN 相同就開放所有功能。
- 以**單次 HTTPS 請求**為主:每 5 分鐘及狀態改變時上報,不佔用長連線。每台電腦同時的連線約為 Agent 1 條 WebSocket + 1–2 條 HTTPS,加 Watchdog 0–1 條,在每張憑證 `limit_conn` 10 條以內。
- 上報內容(RustIt P5-2,契約 `RustIt/docs/contracts/watchdog.schema.json`):`watchdog_version`、`agent`(服務狀態、啟動類型、PID、程式是否存在、最後一次 `get_status` 結果)、`agent_restarts_24h`、`cert_not_after`、`events[]`(0–50 筆,先寫本機 `state\watchdog.db`,主機回 `accepted` 才刪)。回應:`accepted[]`、`report_interval_sec`(預設 300)、`target`(P6:`{ agent, watchdog }` 各為 `null` 或 `{ version, url, sha256, size_bytes, signer_thumbprints }`,§7.4)。請求另帶 `upgrade`(進行中升級的元件、目標、狀態、失敗次數、錯誤代碼)。停用 / 退役的裝置回 `403`。
- **路徑白名單**:Watchdog 事件(`agent_restarted`、`agent_service_stopped`、`agent_start_type_changed`、`agent_binary_missing`、`agent_binary_changed`、`agent_start_failed`、`agent_pipe_impersonation`)只收 `watchdog/report`,`/agent/v1/events` 不收;Agent 看守 Watchdog 的事件(`watchdog_stopped`、`watchdog_missing`、`watchdog_binary_changed`)反之。收到不屬於該路徑的類型回 accepted、不寫入、記 warn。服務被停止、改啟動類型、程式被換、Watchdog 被停或不存在時,Endpoint Server 開 `agent_tampered` 告警(§8.3)。

### 7.4 升級流程(RustIt P6 實作,2026-10-21 測試區)

```mermaid
sequenceDiagram
    participant EP as Endpoint Server
    participant WD as Rust Watchdog
    participant AG as Rust Agent
    WD->>EP: POST watchdog/report(目前版本、upgrade 進度)
    EP-->>WD: target.agent(版本、url、SHA-256、預期簽章者)
    WD->>EP: GET /agent/v1/releases/agent/{版本}/{檔名}(Range 續傳)
    WD->>WD: 驗證 SHA-256、Authenticode、簽章者、版本資源
    WD->>AG: prepare_shutdown(本機管道,等 90 秒)
    AG-->>WD: prepare_shutdown_ack(已關閉 WebSocket)
    WD->>WD: 停止服務、舊版移到 previous\、目的地再驗雜湊後換上、啟動
    WD->>AG: get_status(2 分鐘內每 10 秒)
    alt 版本正確、WebSocket 已連線、PID 穩定
        WD->>EP: report(succeeded)
    else 失敗
        WD->>WD: 換回 previous\ 並啟動(rolled_back;還原也失敗 → ROLLBACK_FAILED)
        WD->>EP: report(failed、原因)
    end
```

| 項目 | 規則 |
| --- | --- |
| 目標版本 | 由 IT 設定**發佈環**(`pilot` / `it` / `all`,裝置各屬一環)的目標版本,或對單台下 `agent.upgrade` 指定版本(§8.3);`it` / `all` 只能設已發佈的版本,`pilot` 未滿 24 小時就推進下一環回 `409`(可 `force`,寫稽核);同時升級台數有上限(預設 20),其餘下次上報再排 |
| 下載 | `GET /agent/v1/releases/{component}/{version}/{file}`(`:9443`、同一張裝置憑證、不跟隨重新導向);只允許下載**這台目前被指派的目標**(否則 `404`),停用裝置 `403`;支援 `Range` / `206`;Endpoint Server 下載前再比對一次 SHA-256 |
| 驗證(端點必須自己驗) | 整個檔案的 SHA-256 = `target.sha256`(不信任回應標頭);`WinVerifyTrust` 鏈到受信任的根;簽章者 SHA-1 指紋必須**同時**在主機下發的 `signer_thumbprints` 與本機信任清單(`agent.toml [upgrade] trusted_signers`,由 MSI 寫入,上線前改 GPO)內,主機被入侵也無法單獨放行;exe 的 ProductVersion = 目標版本 |
| 失敗處理 | 錯誤代碼 `DOWNLOAD_FAILED`、`HASH_MISMATCH`、`SIGNATURE_INVALID`、`SIGNER_NOT_TRUSTED`、`PREPARE_TIMEOUT`、`STOP_TIMEOUT`、`REPLACE_FAILED`、`HEALTH_CHECK_FAILED`、`ROLLBACK_FAILED`、`DISK_FULL`;驗證失敗不停止服務;任何失敗後冷卻 30 分鐘,同一目標失敗 2 次不再自動嘗試(`agent.upgrade` 可重設);升級中途重開機,重啟後依本機紀錄收尾,不會停在半套 |
| 互相升級 | Watchdog 升級 Agent;Watchdog 的新版由 Watchdog 下載驗證後經管道 `replace_watchdog` 交給 **Agent** 再驗一次、停止 / 替換 / 健康檢查 / 還原(兩者都不覆寫自己) |
| 版本下限 | Agent 0.7.0、Watchdog 0.3.0(更舊的版本不認得升級設定;要回到更舊只能重派 MSI) |
| 事件 | `upgrade_started`、`upgrade_succeeded`、`upgrade_failed`(`component`、`from`、`to`、耗時、錯誤代碼、`rolled_back`);升級 Agent 的事件只收 `watchdog/report`,替換 Watchdog 的事件只收 `/agent/v1/events`(§7.3 路徑白名單延伸) |
| 發版 | 建置(GitLab Windows Runner,產出未簽章檔)→ 簽章人員在自己的電腦以程式碼簽章憑證簽章(CI 不持有私鑰,ADR 0003)→ 上架版本檔目錄 → IT 登錄、先給 `pilot` 驗證再發佈推進;回滾即把環目標設回舊版(`RustIt/docs/RUNBOOK.md`) |

- 套件經 `:9443` 下載屬於**下行**方向,不受請求大小限制影響;首次安裝用 GPO / MSI(§10 E4)。MSI 本身不經這個通道升級(控制台顯示的版本停在首次安裝的版本,GigaItApp 以端點回報的 exe 版本為準)。

---

## 8. 端點管理:IT 頁面、BFF 與指令派送

> **已決定(2026-09-25)**:端點管理的 API **以 BFF 的權限為準**;IT 管理系統的後端(itapp-api,Node.js)**只負責 IT 應用本身**,例如選單、Tab、按鈕要不要顯示。Rust(Endpoint Server)與 Node.js(itapp-api)兩個後端並行,各管一塊(PRD Q27、ARCHITECTURE D9)。

### 8.1 分工

```
                        ┌─ /it/api/*        ─▶ itapp-api (Node)            選單、Tab、按鈕顯示權限、IT 人員與部門
IT 前端 /it/ ─▶ Nginx ─┤
                        ├─ /api/endpoint/*  ─▶ BFF ─▶ Endpoint Server (Node.js)   電腦清單、指令(權限在 BFF 檢查)
                        └─ /ws/endpoint/*   ─▶ Endpoint Server (Node.js)          遠端畫面(Nginx 先向 BFF 驗證)

Rust Agent ×200 ─▶ Nginx :9443 ─▶ Endpoint Server (Node.js)   指令即時從 Agent 的 WebSocket 推送
```

| 項目 | itapp-api(Node) | BFF | Endpoint Server(Node.js) | IT 前端 |
| --- | --- | --- | --- | --- |
| 選單、Tab、按鈕要不要顯示 | ✅(職級 × 部門) | 提供 `/api/auth/me` 的權限 | — | 取兩者交集(§8.6) |
| 能不能查詢電腦、下指令 | ❌ 不檢查、不轉送 | ✅ 依路由的 `endpoint.*` 權限 | 資料範圍(§8.2)、指令類型與路徑相符 | — |
| 操作人身分 | — | 簽發內部 Token(工號、公司、角色) | 從內部 Token 取得並寫入稽核 | 顯示目前的 Gateway 登入者 |
| 指令保存、派送、結果 | — | — | ✅ | 輪詢結果(§8.4) |
| 稽核 | IT 應用本身的操作 | 路由 `x-audit-level: meta` | ✅ 每一筆指令(§8.5) | — |

- itapp-api **不轉送**端點 API,也**不持有**能呼叫 Endpoint Server 的服務帳號;端點相關的請求一律由瀏覽器帶著 Gateway 的登入狀態經 BFF。
- `ItAgentBack`(Endpoint Server)與 `itapp-api` 兩個 Node.js 後端**不互相呼叫**;Endpoint Server 需要的操作人資訊都在內部 Token 裡。

### 8.2 權限代碼(BFF)

BFF 一條路由只能檢查一個權限代碼,Endpoint Server 也看不到權限代碼(內部 Token 只帶角色),所以**依風險等級拆成不同路徑**,由 BFF 檢查。

| 權限代碼 | 名稱 | 可以做什麼 |
| --- | --- | --- |
| `endpoint.device.read` | 端點查詢 | 電腦清單、資產、線上狀態、指令紀錄與結果 |
| `endpoint.command.basic` | 端點一般指令 | 對電腦沒有破壞性的指令(收集資產、重啟 Agent);取消自己建立的指令;關閉告警(RustIt P5) |
| `endpoint.command.admin` | 端點管理指令 | 會影響使用者的指令(派送 / 移除軟體、重新開機、升級 Agent)、停用 / 啟用裝置 |
| `endpoint.software.manage` | 端點軟體與版本管理 | 維護軟體目錄(登錄、修改、`mark-tested`、發佈、撤回;發佈人須為登錄人以外的第二人,RustIt P7)、Agent / Watchdog / 使用者端程式版本登錄、發佈環目標版本、覆核與軟體派送批次的第二人核可(RustIt PLATFORM-PLAN §5.3);版本、發佈環與軟體目錄是全公司共用設定,Endpoint Server 另要求全部公司角色(§8.2 資料範圍,RustIt P6 / P7) |
| `endpoint.remote.operate` | 端點遠端操作 | 遠端畫面(`/ws/endpoint/*`,已實作,E2E 已驗證) |

- 角色與 AD 群組的對應由 IT 決定(PRD §8.3);建議查詢與一般指令給 IT 人員,管理指令與遠端操作只給 IT 管理員。
- **資料範圍**(§10.2 E6,2026-10-16 定案;RustIt `docs/E6-COMPANY-SCOPE-DESIGN.md`):Endpoint Server 依內部 Token 的 `cos`(所屬公司名稱)只回傳、只接受該公司的電腦,範圍外的電腦、指令、批次、附檔一律回與「不存在」相同的 `404`(不洩漏存在)。
  - **全部公司**:Token 的 `roles` 含 Endpoint Server 設定 `ENDPOINT_SCOPE_ALL_ROLES` 任一個角色(測試區 `it-admin`);正式區若一般 IT 只管自己公司,改設專用標記角色。`cos` 為空(含 API Key 呼叫)看不到任何電腦。
  - **電腦所屬公司**:憑證 CN 為 FQDN 時依網域尾碼 → 否則依 Agent 回報的網域(`part_of_domain`)→ 判不出為「未指定」(只有全部公司角色看得到);網域 → 公司對應為 Endpoint Server 設定 `ENDPOINT_COMPANY_DOMAINS`,公司名稱與 `gw.company.comp_name` 相同。IT 以 `PUT /devices/{deviceId}/company` 指定後不再自動變更。

### 8.3 API 草案

以 `endpoint-api`(`:51240`)提供,OpenAPI 自動註冊為草稿後由 IT 發佈([BACKEND-GUIDE.md](BACKEND-GUIDE.md) §6、§7.5;Endpoint Server 使用 Node.js `@giganexus/backend-sdk` 自動註冊,OpenAPI 根層必須帶 `x-gateway.project: RustIt`,BACKEND-GUIDE §6.1)。路徑中的 `{deviceId}` 由 Endpoint Server 指派(電腦名稱可能重複,§3.2),畫面上顯示電腦名稱。

| 方法 | 對外路徑 | `x-permission` | 說明 |
| --- | --- | --- | --- |
| `GET` | `/api/endpoint/devices` | `endpoint.device.read` | 電腦清單;分頁(`page`、`pageSize` ≤ 200,回 `total`),篩選關鍵字(名稱、使用者、IP、MAC、裝置代碼)、軟體名稱、作業系統、在線、狀態(預設不含退役與已合併)、公司(`company`;空字串 = 未指定);只列資料範圍內的電腦(§8.2) |
| `GET` | `/api/endpoint/devices/{deviceId}` | `endpoint.device.read` | 電腦詳細、資產、硬體指紋相同的其他裝置(疑似同一台,§3.3)、Watchdog 最近回報、健康摘要、憑證到期日、未結束告警(清單每台也帶 `health`、`openAlerts`) |
| `GET` | `/api/endpoint/devices/{deviceId}/events` | `endpoint.device.read` | 該電腦的事件(主機稽核 + Agent 端點事件),新到舊,`nextCursor` 分頁 |
| `GET` | `/api/endpoint/devices/{deviceId}/inventory.json` | `endpoint.device.read` | 下載最新一份資產原樣(資料契約 snake_case);`x-audit-level: meta` |
| `GET` | `/api/endpoint/devices/{deviceId}/commands` | `endpoint.device.read` | 該電腦的指令紀錄 |
| `GET` | `/api/endpoint/commands/{commandId}` | `endpoint.device.read` | 指令狀態與結果 |
| `POST` | `/api/endpoint/devices/{deviceId}/basic-commands` | `endpoint.command.basic` | 建立一般指令,回 `202` + `commandId` |
| `POST` | `/api/endpoint/devices/{deviceId}/admin-commands` | `endpoint.command.admin` | 建立管理指令,回 `202` + `commandId` |
| `POST` | `/api/endpoint/batches/basic-commands`、`/admin-commands` | 同上 | 多台電腦同一指令,回 `batchId` 與各台的 `commandId` |
| `POST` | `/api/endpoint/commands/{commandId}/cancel` | `endpoint.command.basic` | 只能取消**自己建立**、尚未送出的指令 |
| `GET` | `/api/endpoint/commands` | `endpoint.device.read` | 所有電腦的指令紀錄;依 `state`、`kind`、`batchId` 篩選,`nextCursor` 分頁 |
| `GET` | `/api/endpoint/batches` | `endpoint.device.read` | 批次清單(RustIt P7),新到舊;`state` 篩選(`pending_approval` = 待核可清單,只列 24 小時核可期限內的)、`limit` 1–100(預設 50)、`nextCursor` 分頁;含資料範圍外電腦的批次不列出(§8.2);各台明細以 `GET /commands?batchId=` 查 |
| `GET` | `/api/endpoint/batches/{batchId}` | `endpoint.device.read` | 批次的指令類型、台數、同時執行上限、狀態(含第二人核可資訊)與各狀態台數;不存在 `404 ITA_BATCH_NOT_FOUND` |
| `GET` | `/api/endpoint/commands/{commandId}/files/{fileId}` | `endpoint.device.read` | 下載指令附檔(`logs.collect` 的日誌 zip,保存 14 天,過期 `410`);`x-audit-level: meta` |
| `PUT` | `/api/endpoint/devices/{deviceId}/status` | `endpoint.command.admin` | 停用 / 啟用 / 退役裝置(`active` / `disabled` / `retired`);停用與退役時立即關閉其 WebSocket(§5.4) |
| `POST` | `/api/endpoint/devices/{deviceId}/merge` | `endpoint.command.admin` | 合併疑似同一台(重灌、改名、換憑證,§3.3):`sourceDeviceId` 併入路徑上的舊裝置,舊裝置改用來源的憑證、`deviceId` 不變,兩台未完成的指令取消;硬體指紋由端點自行回報,只是提示,指紋不同或兩台曾同時使用時需 `force`;重送回 `alreadyMerged`。`x-audit-level: meta` |
| `GET` | `/api/endpoint/alerts` | `endpoint.device.read` | 告警清單(RustIt P5-1):篩選 `state`(預設 `open`)、`rule`、`severity`、`deviceId`,`limit` ≤ 100、`nextCursor` 分頁;只列資料範圍內的電腦(§8.2) |
| `POST` | `/api/endpoint/alerts/{alertId}/resolve` | `endpoint.command.basic` | 關閉告警,`{ note }`(1–500 字);只能關未結束的(`409 ITA_ALERT_NOT_OPEN`);自動類規則條件仍成立時,下次評估(5 分鐘)會再開一筆。`x-audit-level: meta` |
| `GET` | `/api/endpoint/devices/{deviceId}/health` | `endpoint.device.read` | 健康走勢:`hours` 1–24,5 分鐘分桶(CPU / 記憶體平均、磁碟取最小) |
| `PUT` | `/api/endpoint/devices/{deviceId}/company` | `endpoint.command.admin` | 指定電腦所屬公司(§8.2 資料範圍);只有全部公司角色可用,其他回 `403 ITA_SCOPE_ALL_REQUIRED`;`company: null` 改回自動判定;寫稽核事件。`x-audit-level: meta` |
| `GET` | `/api/endpoint/releases`、`/api/endpoint/releases/files` | `endpoint.device.read` | 版本清單(篩選 `component`、`status`);版本檔目錄內尚未登錄的檔案(RustIt P6) |
| `POST` | `/api/endpoint/releases` | `endpoint.software.manage` | 登錄版本(`component`、`version`、`fileName`、`signerThumbprints`、`notes`);SHA-256 與大小由 Endpoint Server 讀檔計算;登錄後為 `draft`。`x-audit-level: meta` |
| `POST` | `/api/endpoint/releases/{releaseId}/publish`、`/revoke` | `endpoint.software.manage` | 發佈 / 撤回;撤回時以它為目標的環改為不升級(回 `clearedRings`)。`x-audit-level: meta` |
| `GET` | `/api/endpoint/release-rings` | `endpoint.device.read` | 各環 × 元件的目標版本與進度(到目標 / 進行中 / 失敗 / 等待) |
| `PUT` | `/api/endpoint/release-rings/{ring}/{component}` | `endpoint.software.manage` | `{ targetVersion: string \| null, force? }`;`it` / `all` 只能設已發佈版本,`pilot` 未滿 24 小時回 `409 ITA_RING_TOO_EARLY`。`x-audit-level: meta` |
| `PUT` | `/api/endpoint/devices/{deviceId}/ring` | `endpoint.command.admin` | 調整裝置所屬環;放進或移出 `pilot` 需全部公司角色。`x-audit-level: meta` |
| `GET` | `/api/endpoint/devices/{deviceId}/upgrade` | `endpoint.device.read` | 該電腦所屬環與各元件升級狀態(目標、狀態、失敗次數、最後錯誤) |
| `GET` | `/api/endpoint/software`、`/api/endpoint/software/files`、`/api/endpoint/software/{packageId}` | `endpoint.device.read`(`files` 為 `endpoint.software.manage`) | 軟體目錄清單(已發佈套件含已安裝台數)/ 軟體庫內尚未登錄的檔案 / 詳情(狀態、覆核人、測試機結果、已安裝電腦依資料範圍過濾)(RustIt P7) |
| `POST` | `/api/endpoint/software` | `endpoint.software.manage` | 登錄套件(`name`、`version`、`fileName`、`installerType`、`installArgs`、`uninstallArgs`、`detectType`、`detectValue`、`rebootPolicy`、`licenseLimit`、`notes`);登錄後為 `draft`;安裝參數依類型逐項檢查。`x-audit-level: meta` |
| `PUT` | `/api/endpoint/software/{packageId}` | `endpoint.software.manage` | 修改;改安裝參數 / 偵測規則 / 重開機政策會退回 `draft`、取消尚未送出的舊快照指令(`PACKAGE_CHANGED`)。`x-audit-level: meta` |
| `POST` | `/api/endpoint/software/{packageId}/mark-tested`、`/publish`、`/revoke` | `endpoint.software.manage` | `mark-tested` 帶 `signerThumbprints`(須等於測試機回報的簽章者);`publish` 的發佈人不得是登錄人(`403 ITA_REVIEWER_SAME_AS_CREATOR`)或上次發佈後的修改人(`ITA_REVIEWER_SAME_AS_EDITOR`),需有工號(`ITA_REVIEWER_NOT_PERSON`);`revoke` 取消尚未送出的安裝(`PACKAGE_REVOKED`)。`x-audit-level: meta` |
| `POST` | `/api/endpoint/software/{packageId}/deploy` | `endpoint.command.admin` | 批次派送 `{ action: "install" \| "uninstall", deviceIds, maxConcurrent? }`;> `BATCH_APPROVAL_THRESHOLD`(20)台進入 `pending_approval`;`draft` / `tested` 套件只能派 `pilot` 環(`409 ITA_PACKAGE_NOT_PUBLISHED`),未發佈套件派到測試機需全部公司角色(`403 ITA_SCOPE_ALL_REQUIRED`) |
| `POST` | `/api/endpoint/batches/{batchId}/approve`、`/reject` | `endpoint.software.manage` | **軟體派送批次**第二人核可 / 駁回(`reject` 帶 `reason`);核可人不得是建立人(`403 ITA_APPROVER_SAME_AS_CREATOR`),資料範圍須涵蓋批次全部電腦。`x-audit-level: meta` |
| `POST` | `/api/endpoint/batches/{batchId}/approve-command`、`/reject-command` | `endpoint.command.admin` | **軟體派送以外**批次的核可 / 駁回(目前只有 `system.reboot`:沒有多台一次建立的批次 API,只能單台經 `POST /devices/{deviceId}/admin-commands`,同一人 24 小時內累計超過門檻時,該筆自動成為 1 台的待核可批次,由第二人走這兩條路由);批次類型與路由不符(軟體批次走 `/approve`、其他走 `/approve-command`)`403 ITA_APPROVAL_ROUTE_MISMATCH`。`x-audit-level: meta` |

- Endpoint Server 必須檢查「指令類型」屬於該路徑的等級(例:`basic-commands` 送來 `system.reboot` → `400 ENDPOINT_COMMAND_LEVEL_MISMATCH`),否則等於繞過 BFF 的權限。
- `POST` 支援 `Idempotency-Key`(BFF 只對冪等方法自動重試,使用者重複按下時不會建立兩筆指令)。
- 這些路由不設 `x-cache-ttl`;建立指令、停用 / 退役 / 合併裝置、下載資產與日誌、關閉告警的路由設 `x-audit-level: meta`。
- **告警規則**(RustIt P5,固定規則、門檻以 Endpoint Server 環境變數設定;同一台同一規則只有一筆未結束):`offline_long`、`disk_low`、`hardware_changed`(IT 確認)、`agent_restarts`、`cert_expiring`、`clock_skew`、`agent_tampered`(IT 確認)、`agent_silent`(Watchdog 有回報但 Agent 沒心跳);P6 加 `upgrade_failed`(同一版本失敗 2 次或還原失敗,升級成功或目標改變時自動關)、`version_mismatch`(在線且 Watchdog 正常,但環目標設定超過 24 小時仍未到目標版本)。條件與預設門檻見 `RustIt/docs/P5-MONITOR-DESIGN.md` §4。事件類規則(`hardware_changed`、`agent_tampered`)已有未結束告警時,後續事件只更新 `lastSeenAt`,`detail` 保留**第一次觸發**的內容(完整歷程看裝置事件)。本階段只在 GigaItApp 顯示(「告警」Tab,2026-10-20 上測試區),不寄信。

**指令類型(初版建議)**:不提供任意 shell 指令,只開放固定類型;新增類型時 Agent 與 Endpoint Server 一起發版,舊版 Agent 收到不認得的類型回 `UNSUPPORTED_COMMAND`。

| 類型 | 等級 | 說明 |
| --- | --- | --- |
| `inventory.collect` | basic | 立即收集並回報資產 |
| `agent.restart` | basic | Agent 結束行程,由服務失敗復原重新啟動 |
| `agent.upgrade` | admin | 升級到指定版本(交給 Watchdog,§7.4) |
| `software.install` / `software.uninstall` | admin | 派送 / 移除 IT 核可清單中的軟體(RustIt P7,Agent 0.9.0 起) |
| `system.reboot` | admin | 重新開機;先提示使用者,可延後(P7,Agent 0.9.0 起) |
| `system.reboot.cancel` | admin | 取消倒數中的重新開機(P7-3,Agent 0.9.0 起) |
| `message.show` | basic | 對使用者顯示訊息;使用者端程式在執行由它顯示,否則以 `WTSSendMessage` 跳系統訊息框 |
| `agent.diagnose` | basic | 檢查連線、DNS、時間、憑證效期、磁碟、WMI 回應時間並回報 |
| `logs.collect` | basic | 壓縮最近 N 天 Agent / Watchdog 日誌經 HTTPS 上傳 |
| `agent.log_level` | basic | 暫時調高日誌等級,到期自動恢復 |

已實作(RustIt P4,2026-10-15 測試區):`inventory.collect`、`agent.restart`、`message.show`、`agent.diagnose`、`logs.collect`、`agent.log_level`;`agent.upgrade`(RustIt P6,2026-10-21 測試區;`params: { component: "agent" | "watchdog", version? }`,省略版本 = 依所屬環目標立即檢查,指定版本必須已發佈,會重設失敗次數與冷卻;單台,經 `admin-commands`);各類型的參數、結果、有效期限 / 執行逾時、每台上限與錯誤代碼以 `../../RustIt/docs/contracts/command-kinds.md` 為準。大量結果(日誌)由 Agent 以 `POST /agent/v1/commands/{commandId}/files`(`:9443`,zip 原始位元組 + `x-file-sha256`,上限 20 MB)上傳為指令附檔,`command_update.result` 只帶 `file_id`。

**軟體派送與重新開機(RustIt P7,2026-10-22 測試區;參數、結果與錯誤代碼以 `command-kinds.md` 為準)**

| 類型 | 等級 | 有效期限 / 執行逾時 | 每台上限 | 串行 |
| --- | --- | --- | --- | --- |
| `software.install` | admin | 24 小時 / 4 小時(含下載與電池延後;安裝本身由套件 `timeout_sec` 控制,300–7200 秒,預設 1800;超過 1800 的部分加在指令逾時上) | 3 | 是 |
| `software.uninstall` | admin | 24 小時 / 1 小時 | 3 | 是 |
| `system.reboot` | admin | 4 小時 / 30 分鐘 | 1 | 是 |
| `system.reboot.cancel` | admin | 1 小時 / 5 分鐘 | 1 | 否(不取串行鎖) |

- **參數快照**:IT 只送 `params: { packageId, ignorePower? }`;主機查軟體目錄、檢查後把 `params` 換成**目錄快照**(名稱、版本、`url` = `/agent/v1/packages/{id}`、`sha256`、`size_bytes`、`installer_type`、`install_args`、`signer_thumbprints`、`detect`、`timeout_sec`、`reboot_policy`、`ignore_power`)。**Agent 只信任快照**;安裝參數有字元白名單並依安裝程式類型逐項檢查,命令列由 Agent 寫死、不經 cmd.exe / PowerShell。
- **安裝 / 移除逾時 `timeout_sec`**(migration 0009,套件設定;`software.uninstall` 快照也帶,指令逾時基準 1 小時,超過 1800 的部分同樣加上):300–7200 秒,預設 1800,快照帶給 Agent;Agent 0.9.2 起只接受 300–7200,其他 `INVALID_PARAMS`,沒帶(舊主機)當 1800。主機的指令逾時 = 類型的 4 小時 + 超過 1800 的部分。逾時回 `INSTALL_TIMEOUT`,逾時前的半成品不回復。
- **安裝結果**(`command_update.result`,序列化後 4,000 字元內):`exit_code`、`reboot_required`、`signer`、`duration_ms`、`log_tail` 外,Agent 0.9.2 起一律帶 `installed_version`(偵測到的版本,≤ 50 字)。`detect` 找到項目時比對 DisplayVersion 與快照 `version`:較舊 → 繼續安裝並帶 `previous_version`;相同或較新 → 直接 `succeeded` + `already_installed = true`(數字分段比較,段數不同補 0;安裝後登錄檔確認 120 秒內要等到版本相同或較新,否則 `DETECT_FAILED`);版本字串無法解析 → 保守視為已安裝並帶 `version_unknown = true`。0.9.1 以前的 Agent 不比對、不帶這些欄位。
- **延後中(A6,Agent 0.9.3 起)**:電池 / 計量網路延後下載時**不是獨立的指令狀態**,指令維持 `running`、`progress = 0`,`result.deferred = { reason: "battery" | "metered", next_check_at }`(每 5 分鐘檢查一次、Agent 日誌一行)。主機只採用已知原因代碼與可解析的時間,存為該指令的 `result`(GigaItApp 顯示「延後中(原因)」),並重設執行逾時(延後最多 4 小時);解除時 Agent 送不帶 `deferred` 的 `running`,主機清除。超過上限回 `DEFERRED_TIMEOUT`。只有 `software.install` 採用,進度 > 0 後不再接受延後;0.9.2 以前的 Agent 延後時只送 `running`。
- **Windows Installer 忙碌(Agent 0.9.3 起)**:執行 msiexec 前若 Windows Installer 仍在執行,每 30 秒檢查、最多等 15 分鐘,仍忙碌回 `INSTALL_BUSY`(未啟動安裝程式,`result.installer_busy = true`,不撞 1618);`INSTALL_BUSY` 另含結束代碼 1618 重試 3 次(間隔 60 秒)仍失敗。`INSTALL_TIMEOUT` 的 `result.installer_busy` 表示逾時後 60 秒內 Windows Installer 是否仍在執行(MSI 的 deferred 自訂動作在 msiserver 內繼續)。exe 類型不等,1618 由重試處理。
- **簽章與雜湊**:SHA-256、Authenticode 有效、簽章者須同時在主機 `signer_thumbprints` 與本機 `[software] trusted_signers`(§6.6);失敗不啟動安裝程式。
- **移除限制**:監控本身(GigaNexus / RustIt)與防毒 / EDR 內建不可移除(`UNINSTALL_NOT_SUPPORTED`);只有從 `published` 撤回的套件可對所有電腦派送移除,其餘只限 `pilot`。
- **A6**:電池或計量網路時延後下載(上限 4 小時,`DEFERRED_TIMEOUT`);`ignore_power` 只略過電池。
- **錯誤代碼**(Agent 回報):`DOWNLOAD_FAILED`、`HASH_MISMATCH`、`SIGNATURE_INVALID`、`SIGNER_NOT_TRUSTED`、`DISK_FULL`、`INSTALL_FAILED`、`INSTALL_TIMEOUT`、`INSTALL_BUSY`(1618 重試 3 次仍失敗,或 0.9.3 起等 Windows Installer 15 分鐘仍忙碌)、`DETECT_FAILED`、`UNINSTALL_NOT_SUPPORTED`、`DEFERRED_TIMEOUT`、`REBOOT_LIMITED`、`REBOOT_PENDING`;主機取消指令的 `PACKAGE_REVOKED`、`BATCH_REJECTED`、`APPROVAL_EXPIRED`、`PACKAGE_CHANGED`、`PACKAGE_FILE_CHANGED` 只出現在管理 API。各代碼的處置見 `RustIt/docs/RUNBOOK.md` §3。
- **`system.reboot` 本機上限**(Agent 自行檢查,主機被入侵時無法讓電腦反覆重開機):開機未滿 30 分鐘不接受;24 小時內最多排程 3 次(取消的也算);有人登入時倒數至少 60 秒(`force` 也一樣),超過回 `REBOOT_LIMITED`。`delay_sec` 預設 300;訊息前綴「【IT 部門通知】」、結尾附發送人。
- **倒數中拒絕**:重新開機倒數期間(含倒數 + 5 分鐘內開機時間未變新),`software.*`、`agent.upgrade`、`agent.restart` 回 `REBOOT_PENDING`,避免被中斷;用 `system.reboot.cancel`(`{ aborted }`)取消後重派。
- **重開機政策**:安裝結束代碼 3010 / 1641 只標記 `reboot_required`,不自動重開機;超過 7 天未重開機開告警 `reboot_pending`。
- **新增告警規則**:`software_install_failed`(warn,同一台再派同一套件成功自動關)、`reboot_pending`(warn)、`software_file_tampered`(critical,下載時發現軟體庫檔案與登錄雜湊不符,不自動關閉)。
- **並行**:同時執行的 `software.*` 總數(跨批次與單台)受 `SOFTWARE_MAX_CONCURRENT`(預設 20)限制,其餘排隊。

**批次第二人核可(RustIt P7,PLATFORM-PLAN B1)**:admin 批次 > `BATCH_APPROVAL_THRESHOLD`(預設 20)台,或**同一人 24 小時內累計**(逐台與多批小批次;軟體安裝 / 移除一組、`system.reboot` 另一組;已由第二人核可的批次不計,取消的單台照計)超過門檻時,批次 `state = pending_approval`、指令留在 `queued` 不送出(`CommandView.batchState` 可在清單看出單台指令是否在等核可)。核可由建立人以外的人進行:軟體批次走 `/batches/{id}/approve`(`endpoint.software.manage`),非軟體批次走 `/approve-command`(`endpoint.command.admin`;目前只會有累計超過門檻的單台 `system.reboot` 批次,沒有多台 `system.reboot` 批次 API),路由與批次類型必須相符(`403 ITA_APPROVAL_ROUTE_MISMATCH`)。核可後指令有效期限自核可時起算;24 小時無人核可 → `expired`,指令 `canceled`(`APPROVAL_EXPIRED`);駁回 → `BATCH_REJECTED`。`system.reboot.cancel` 不受批次與累計核可限制。

**軟體派送測試區 VM 驗收(RustIt P7)**:第一輪(Agent 0.9.1 / 0.9.2,2026-10-27)結果見 `RustIt/docs/test-reports/2026-10-27-p7-vm-acceptance.md`(步驟 1、2、4~10 通過;#3 只有 2 台、#11 部分通過;L3 未通過,0.9.3 修正、重驗中;#12 批次 > 20 台第二人核可與下載 429 在測試區未驗證)。0.9.3 重驗結果以該報告為準,本文不重複。

### 8.4 指令派送

```mermaid
stateDiagram-v2
    [*] --> queued: 建立(先寫入資料庫)
    queued --> sent: 從 Agent 的 WebSocket 推送
    queued --> canceled: 取消
    queued --> expired: 超過有效期限仍未送出
    sent --> acked: Agent 確認收到
    sent --> queued: WebSocket 中斷且未確認(重連後重送)
    acked --> running
    running --> succeeded
    running --> failed
    acked --> failed: 不支援的類型 / 逾時
```

- **即時送達**:Agent 在線上時,Endpoint Server 寫入資料庫後立即從該 Agent 的 WebSocket 推送;離線的電腦排隊,重連後依建立順序送出。
- **有效期限**:每筆指令有 `expires_at`(預設 1 小時,依類型調整),避免電腦幾天後開機才執行過時的指令。
- **至少送達一次**:WebSocket 中斷且 Agent 未確認的指令會重送,**Agent 以 `command_id` 去重**。
- **結果回傳給頁面**:先以輪詢 `GET /api/endpoint/commands/{commandId}`(執行中每 2 秒)。指令送達本身是即時的,輪詢只影響畫面更新;需要伺服器主動推送時再新增事件 WebSocket(需調整 Nginx 與 BFF 路由)。
- **批次**:多台電腦的派送 / 重開機限制同時執行台數(例如 20 台),避免頻寬與服務同時中斷。
- Endpoint Server 先以**單一實例**部署。之後若要多實例,指令必須轉給握有該 Agent WebSocket 的實例(例如 Redis pub/sub)。

WebSocket 上的訊息草案(信封見 §5.6;正式內容由 W6-1 定義):

| 方向 | `type` | `body` 主要欄位 |
| --- | --- | --- |
| Agent → Server | `hello` | `version`、`os`、`hostname`、`ips`、`boot_at` |
| Agent → Server | `heartbeat` | `seq`、狀態摘要 |
| Server → Agent | `heartbeat_ack` | `seq` |
| Server → Agent | `command` | `command_id`(UUID,Agent 以此去重)、`kind`(例:`inventory.collect`)、`params`、`expires_at`(過期不執行,回 `failed` / `EXPIRED`)、`issued_by`(操作人工號,Agent 寫入本機日誌) |
| Agent → Server | `command_update` | `command_id`、`state`(`acked` / `running` / `succeeded` / `failed`)、`progress`(0–100)、`result`(摘要;大量資料改走 HTTPS)、`error_code`(例:`UNSUPPORTED_COMMAND`、`EXPIRED`)、`error_message` |
| Server → Agent | `command_update_ack` | `command_id`、`accepted`、`state`;Agent 的指令結果先寫本機,收到 ack 才標記已回報(未收到則重連後重送)|
| Server → Agent | `prepare_shutdown` | `reason`、`reconnect_after_sec`(選填);Agent 送完待送的 `command_update`、以 1000 關閉後隨機延遲重連 |

正式訊息格式以 `../../RustIt/docs/contracts/ws-envelope.schema.json` 為準(上表欄位名稱為草案,例如 `hello` 實際為 `agent_version`、`host_name`)。

### 8.5 稽核

Endpoint Server 為每一筆指令保存:`commandId`、`batchId`、`X-Request-Id`、操作人(內部 Token 的 `emp`、`name`)、裝置(`deviceId`、DN)、類型、參數(敏感值遮罩)、建立 / 送出 / 完成時間、狀態、結果摘要、錯誤代碼。BFF 另依路由的 `x-audit-level` 記錄 API 呼叫。**不以來源 IP 作為稽核依據**(Windows 主機上的 Docker 目前看不到真實來源 IP,[DEPLOYMENT.md](DEPLOYMENT.md) §6.1)。

### 8.6 IT 前端(GigaItApp)

| 項目 | 規則 |
| --- | --- |
| 呼叫方式 | `/api/endpoint/*` 一律經 `@giganexus/web-kit`(處理 CSRF 與 Token 更新,[FRONTEND-GUIDE.md](FRONTEND-GUIDE.md));`/it/api/*` 維持現狀 |
| Gateway 登入 | 進入端點管理頁時呼叫 `/api/auth/me`;回 401 時導向 Gateway 登入頁,登入後回到原頁面 |
| 同一人檢查 | `/api/auth/me` 的 `emp` 必須等於 GigaItApp 登入者的 `employeeNo`;不一致時(例如共用電腦上留著別人的 Gateway 登入)不顯示端點功能,要求重新登入 Gateway |
| 按鈕顯示 | **itapp 的按鈕權限 ∧ `/api/auth/me` 有對應的 `endpoint.*` 權限**;兩者都有才顯示,避免按下去才被拒絕 |
| 被拒絕 | BFF 回 `403 PERMISSION_DENIED` 時顯示「權限不足」,並以 BFF 的結果為準(itapp 權限只影響顯示) |
| 身分顯示 | 端點管理頁顯示「以 `<工號> <姓名>` 身分操作」,與稽核紀錄一致 |
| 監測畫面(RustIt P5-3) | 電腦清單健康欄與未結束告警數、詳情「健康與 Agent」Tab、「告警」Tab(節點 `it.endpoint-alert.list` → `endpoint.device.read`)、關閉告警按鈕(`it.endpoint-alert.resolve` → `endpoint.command.basic`)。告警 `detail`、事件 `data` 來自端點,一律以文字顯示 |
| Agent 版本(RustIt P6-5) | 「Agent 版本」Tab(`it.endpoint-release.list` → `endpoint.device.read`):版本清單、發佈環目標與進度;登錄 / 發佈 / 撤回、設定環目標(`it.endpoint-release.manage` → `endpoint.software.manage`,只授予 IT 管理員);電腦詳情顯示所屬環與升級狀態 |

itapp 的按鈕權限代碼建議與 BFF 權限一一對應(例如 itapp 按鈕 `endpoint.command.admin` 對應 BFF 同名權限),GigaItApp 的權限表由 GigaItApp 專案維護。

**注意**:關閉告警沿用 `endpoint.command.basic`(不另立權限代碼),授予「關閉告警」的角色在 BFF 端也能下一般指令(重啟 Agent、傳送訊息、收集日誌);只授予本來就有「下達一般指令」的角色。要分開時,由 Endpoint Server 註冊新權限代碼(例如 `endpoint.alert.resolve`)。

---

## 9. 開發與測試

- 測試區 `:9443` 在 `10.10.130.124:9443`;臨時 PKI(根 CA、`agent-server.crt`、Agent CA 與 CRL)由 `deploy/gen-temp-pki.sh` 產生,放在主機 2 的 `${GW_SECRETS_DIR}/pki/`(不進版控)。正式的裝置憑證由 AD CS 簽發(§3)。
- Endpoint Server 改接位址以環境變數 `ENDPOINT_GRPC_UPSTREAM` 指定(`agent.conf` 改寫時更名為 `ENDPOINT_AGENT_UPSTREAM`),寫在主機 2 的 `test.env`。
- Agent 開發時以 PEM 檔作為憑證來源(§3.4),並以臨時根 CA 作為信任的根。
- 對應驗收場景:`docs/Gherkin/gateway/agent-mtls.feature`;E2E 只驗證 `:9443` 拒絕沒有用戶端憑證的連線(`bff/test/e2e/01-nginx-entry`),HTTPS / WebSocket 通道的 E2E 於 `agent.conf` 改寫時補上。

---

## 10. 未完成與待確認

### 10.1 Gateway 端

| # | 項目 | 影響 | 狀態 |
| --- | --- | --- | --- |
| G0 | `agent.conf` 由 gRPC 改為 HTTPS / WebSocket(§4),環境變數改名 `ENDPOINT_AGENT_UPSTREAM`,並補上通道的 E2E | Agent 上線前必須完成 | ✅ 2026-10-07 完成;E2E `01-nginx-entry`(無憑證 400、Agent CA 憑證轉送、非 Agent CA 403) |
| G1 | CRL 定期更新並 reload Nginx | **CRL 過期時 Nginx 會拒絕所有 Agent**(HTTP 400);撤銷的憑證也不會生效 | 未開始;**上線前必須完成** |
| G2 | 無效憑證在 TLS 握手後才回 HTTP 400,不是在 TLS 層拒絕 | 與 PRD 舊版「TLS 層拒絕」字面不同;不會到達 Endpoint Server | **已接受**(2026-10-01 需求方確認) |
| G3 | 200 條 WebSocket 維持 1 小時壓測 | — | 未做;需 k6 或自寫 Node.js / Rust 測試工具 |
| G4 | Windows 主機上 Nginx 看到的來源 IP | 主機 2 已以 Traefik + PROXY protocol 保留來源 IP(`:443`,2026-10-01);`:9443` 開放時在 Traefik 加 `agent` 入口 → `127.0.0.1:19443`(Nginx 已有 `19443 proxy_protocol`,[DEPLOYMENT.md](DEPLOYMENT.md) §6.1)。`limit_conn` 以裝置憑證計算 | `:443` 已處理;`:9443` 2026-10-07 已加 Traefik `agent` 入口,防火牆暫時只開放 10.10.112.13(S112009),上線時改端點網段 |
| G5 | 子公司經 NAT 連入 | 同一公司的電腦共用來源 IP;`limit_conn` 已改以裝置憑證計算,不受影響 | 已處理(2026-09-25) |
| G6 | reload 時,舊的 Nginx worker 要等 WebSocket 結束才會退出(未設定 `worker_shutdown_timeout`) | CRL 更新頻繁 reload 時,舊 worker 可能累積最多 1 小時 | 建議與 G1 一起處理 |
| G7 | 只轉送已知路徑(例:`/agent/v1/*`) | 目前規劃轉送所有路徑,由 Endpoint Server 回 404 | 訊息協定定案後再評估 |
| G8 | `:9443` 轉送憑證到期日(`$ssl_client_v_end` → `x-client-cert-not-after`) | 目前憑證到期告警(`cert_expiring`)依 Agent / Watchdog 自行回報的 `cert_not_after`;端點可謊報,改由 Nginx 轉送較可信 | 未開始;RustIt P5 列為後續,需 Gateway 改 `agent.conf` 與 E2E |

### 10.2 待決事項

| # | 問題 | 建議 | 決定者 |
| --- | --- | --- | --- |
| E1 | 裝置憑證的 Subject 格式;三個網域與非網域電腦的電腦名稱可能重複 | 網域電腦用 FQDN;非網域電腦用 `CN=<公司代碼>-<電腦名稱>`;Endpoint Server 以完整 DN 為鍵 | IT(W2)+ W6 負責人 |
| E2 | 三個 AD 網域是否都能從同一個企業 CA 自動註冊「GigaNexus Agent」範本(是否同一樹系) | 若不同樹系,各自的簽發 CA 都要列入 `agent-issuers.conf` 與 `agent-ca-chain.pem` | IT |
| E3 | 托盤程式可讀取哪些 Agent 狀態、可做哪些使用者功能 | ✅ 已決定(2026-10-13):使用者端程式經唯讀管道 `giganexus-agent-user-v1` 讀 Agent 狀態、接收提示;使用者功能以使用者登入經 `:443`;不可呼叫管理操作(§7.1) | 提案人 + W6 負責人 |
| E4 | Agent / Watchdog 的升級套件來源:經 `:9443` 下載,或用既有軟體派送(GPO / MSI) | ✅ 已決定(2026-10-13):經 `:9443` `GET /agent/v1/releases/{component}/{version}/{file}`(路徑 2026-10-20 加元件段,§7.4),檔案在 NAS `RustIT\{test,prod}\releases\`(測試 / 正式分開,2026-10-27 測試區已切換;Endpoint Server 唯讀掛載,Agent 不持有 NAS 帳密);首次安裝用 GPO MSI。**實作(RustIt P6,2026-10-21)**:P6 當時在 NAS 帳密到位前暫用主機 2 本機目錄 `/srv/giganexus/ita-releases/`,2026-10-27 已隨 P7 軟體庫切到 NAS | W6 負責人 + IT |
| E5 | 非網域電腦的憑證由誰申請、安裝、續約 | §3.1 的 `certreq` 流程,由 IT 執行;Watchdog 提前 30 天提醒 | IT |
| E6 | 端點管理的資料範圍:IT 人員是否只能管理自己公司(`cos`)的電腦;哪些角色可管理全部 | ✅ **已決定(2026-10-16,需求方)**:依 `cos`;全部公司角色以 Endpoint Server 設定 `ENDPOINT_SCOPE_ALL_ROLES` 指定(測試區 it-admin);電腦所屬公司混合判定(憑證 FQDN → 回報網域 → 未指定,IT 指定優先),見 §8.2。RustIt ItAgentBack 已上測試區(MR !25);GigaItApp 公司欄與指定按鈕待做 | 主管 + IT |
| E7 | 指令類型清單與各類型的等級、有效期限(§8.3 初版) | 第一批 `inventory.collect`、`agent.restart`、`message.show`、`agent.diagnose`、`logs.collect`、`agent.log_level`,其餘依 RustIt PLATFORM-PLAN P6、P7 開放 | W6 負責人 + IT |
| E8 | 裝置憑證取得方式:AD CS 自動註冊(本文 §3.1)或 RustIt PRD 的 enrollment token | 網域電腦用 AD CS;非網域電腦評估 enrollment token 以減少 IT 人工 | W6 負責人 + IT |

---

## 11. 上線檢查清單

**Gateway**

- [ ] `agent.conf` 已改為 `proxy_pass` + WebSocket(§4),E2E 改寫並通過
- [ ] CRL 定期更新(G1)

**Endpoint Server**

- [ ] `:51241` 只允許 Gateway 主機連入;伺服器憑證 SAN 符合 `ENDPOINT_AGENT_UPSTREAM` 的主機名稱或 IP
- [ ] 裝置身分只取 `x-client-cert-*`,並要求 `x-client-verify = SUCCESS`;以完整 DN 為裝置鍵
- [ ] 停用裝置時立即關閉其 WebSocket(不等 CRL)
- [ ] 設定 WebSocket 單則訊息上限;大資料走 HTTPS
- [ ] 應用層心跳與離線判斷
- [ ] 同時支援前一版 Agent
- [ ] 日誌記錄 `x-request-id`、DN、指紋
- [ ] 指令 API 依等級拆路徑(§8.3),並檢查指令類型與路徑等級相符;依 `cos` 過濾資料範圍(測試區已完成,2026-10-16)
- [ ] 正式區裝置憑證 CN 為電腦 FQDN(§3.2、E1):所屬公司才會依憑證判定;否則依端點回報的網域,端點可改回報讓自己脫離所屬公司 IT 的檢視
- [ ] 正式區 `ENDPOINT_SCOPE_ALL_ROLES` 只指定 IT 主管等少數角色(§8.2)
- [ ] 指令先寫入資料庫再推送;有效期限、重送、每筆指令的稽核欄位(§8.5)
- [ ] `watchdog/report` 與 `/agent/v1/events` 依路徑白名單收事件(§7.3;測試區已完成,2026-10-19)

**Rust Agent / Rust Watchdog**

- [ ] 以 LocalSystem 執行的 Windows 服務,設定失敗復原選項
- [ ] 每次連線重新挑選電腦憑證(續約後不需重啟)
- [ ] 單一 WebSocket、30 秒心跳、指數退避加隨機、啟動時隨機延遲
- [ ] 憑證錯誤(HTTP 400 / 403)降低重試頻率並寫事件記錄
- [ ] 本機管道 ACL 只允許 SYSTEM 與 Administrators;Watchdog 比對管道伺服端 PID
- [ ] Agent 與 Watchdog 互相看守;服務 ACL 一般使用者只能查詢;MSI 安裝 / 升級 / 解除安裝時不互相拉起(§7.1;測試區 VM 已驗證,2026-10-19,正式區上線前以正式 MSI 再驗一次)
- [ ] 升級前驗證 SHA-256 與簽章,失敗自動還原(測試區 VM 已驗證,2026-10-21:成功、壞版還原、未簽章 / 簽章者不符拒絕、降版、升級中重開機)
- [ ] 正式程式碼簽章憑證(IT AD CS)取代測試憑證,簽章加時間戳記;端點移除測試根憑證,本機信任清單只列正式指紋(改由 GPO 寫入)
- [ ] 版本檔目錄與軟體庫改為 NAS 唯讀掛載(§10 E4;測試區已切到 NAS `RustIT\test\`〔2026-10-27〕,正式區 `RustIT\prod\` 待掛載,NAS 掛載帳號與查重用 SQL 帳號改唯讀見 `RustIt/docs/HANDOFF.md` §2)
- [ ] 軟體派送:本機 `[software] trusted_signers` 只列正式指紋(由 GPO / MSI 寫入,與 `[upgrade]` 分開);空白 = 不接受任何套件(§6.6)
- [ ] 軟體派送:驗證 SHA-256、Authenticode、簽章者交集,失敗不啟動安裝程式;`system.reboot` 本機上限與 `REBOOT_PENDING`(測試區單元 / 整合測試通過;VM 驗收第一輪 2026-10-27,0.9.3 重驗進行中;未涵蓋項目見驗收報告)
- [ ] 軟體目錄與批次第二人核可:發佈人 ≠ 登錄人、批次 > 20 台需第二人核可、非軟體批次走 `approve-command`;migration 0008 已套用
- [ ] Agent 以 `command_id` 去重;過期或不認得的指令回 failed,不執行

**IT 前端(GigaItApp)**

- [ ] `/api/endpoint/*` 經 web-kit 呼叫;Gateway 登入者與 GigaItApp 登入者為同一工號
- [ ] 端點按鈕顯示取 itapp 按鈕權限與 BFF 權限的交集
- [ ] 「關閉告警」只授予已有「下達一般指令」的角色(§8.6)
