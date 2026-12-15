# 新增功能紀錄

> 新紀錄加在最上方;格式見 `AGENT.md` §9。

## 2026-12-15 文件:登記 NetOps NAS Syslog 接收埠 51296
- 內容:依需求方同意(NetOps `docs/NAS-SYSLOG-PLAN.md` NQ11、NS-4),BACKEND-GUIDE §3.3 登記 `netops-nas-receiver` port 51296(Syslog TCP / TLS,不是 Gateway 上游,只供 NAS 連入,狀態規劃中);§3.2 的 51290–51300 一列原寫「未分配」,與 §3.3 不符,改註明 51291–51296 已分配。僅文件。
- 檔案:`docs/BACKEND-GUIDE.md`(§3.2、§3.3)、`docs/DevelopmentProcess/NewFeatures.md`
- 驗證:文件核對;port 51296 在 §3.3 未被使用

## 2026-12-04 文件:登記 NetOps 共用資料庫獨立 schema `netops`
- 內容:配合 NetOps DB-0 / DB-1(ARCHITECTURE D51,MR !222 / !224),於 `docs/DATABASE.md` 開頭加註 `giganexus_gw` 獨立 schema `netops` 屬 NetOps(自有隔離帳號、migration 紀錄表 `netops.__netops_migrations` 不使用 `drizzle` schema,BFF 不讀寫 `netops`)。程式不改。
- 檔案:`docs/DATABASE.md`、`docs/DevelopmentProcess/NewFeatures.md`
- 驗證:文件審閱;對照 `NetOps/docs/DATABASE.md` §0.2

## 2026-11-25 文件:MES 服務代碼改為 mes-api、登記 giga-MES
- 內容:配合 giga-MES(舊 wei_web 轉移)決定後端改用 Node.js。BACKEND-GUIDE §3.3 的 51210 由 `go-mes` 改為 `mes-api`(port 不變,系統代碼 `mes`、SPA `/mes/`、API `/api/mes/*`),§3.2 註明下文範例的 `go-mes` 只是示意;AGENT.md §10.2 專案登記、§10.3 相依關係加 giga-MES。程式不改。
- 檔案:`docs/BACKEND-GUIDE.md`(§3.2、§3.3)、`AGENT.md`(§10.2、§10.3)
- 驗證:文件審閱;配合 giga-MES `docs/mes-design` 分支(MIGRATION-PLAN §13 Q1)

## 2026-11-18 註冊「已有帳號」提示、人員註冊 / 登入紀錄 API
- 內容:正式區問題 #2(需求方決定方案 A + C)。① `register()` 已有本機帳號(active / locked / pending_verify(IT 代建)/ pending_approval / disabled)改回新錯誤代碼 `REGISTRATION_ACCOUNT_EXISTS`(409,「此工號可能已有帳號,請直接登入或使用忘記密碼」);其他原因維持 `REGISTRATION_NOT_ALLOWED`;節流仍在判斷之前;auth_log 照舊記 `already_{狀態}`。PRD §8.1.1 已登記。② 新增 `GET /api/admin/users/:id/auth-logs`(`gw.admin.user.read`,:id 為 user_id 或工號,工號查無使用者也可查):username = 工號或 user_id 相同者,回 logId / occurredAt / authMethod / event / reason / ip / userAgent,新到舊、分頁;未指定區間預設 30 天,區間最長 366 天
- 檔案:`bff/src/errors.ts`、`bff/src/modules/auth/local-account.ts`、`bff/src/modules/admin/users.ts`、`builtin-routes.generated.json`、`docs/PRD.md`、`bff/test/integration/register-auth-log.test.ts`、`bff/test/e2e/03-self-service.test.ts`
- 驗證:typecheck、lint、unit 230、build 通過;test:int 新檔 9 項通過(既有 `notify-announce-http`「發布畫面選項」1 項失敗,develop 上同樣失敗,與本次無關)

## 2026-11-05 文件:SSE 可經 BFF 長連線(配合 NetOps S0)
- 內容:NetOps S0 在測試區驗證 SSE 經 Nginx 與 BFF 長連線通過(單一連線 375 秒不中斷、心跳 15 秒、斷線重連、BFF 沒有逾時或斷路器紀錄;NetOps !32)。程式不改:Nginx 依上游的 `X-Accel-Buffering: no` 關閉緩衝,BFF 串流轉送回應本體,undici `bodyTimeout` 是閒置時間。更正 MONITORING-PLAN D6「長連線會被切斷」的說法,BACKEND-GUIDE `x-timeout-ms` 一列補 SSE 的條件。
- 檔案:`docs/archive/MONITORING-PLAN.md`(D6)、`docs/BACKEND-GUIDE.md`(§6.1 表格)
- 驗證:NetOps `docs/test-reports/2026-11-05-s0-sse.md` §3

## 2026-11-04 登記 NetOps PA 即時監控的 port 與 Python
- 內容:依使用者同意,BACKEND-GUIDE §3.3 登記 `netops-pa` 的 log 接收 port 51293(HTTP Log Forwarding)、51294(Syslog,TRAFFIC 量大改用),兩者都不是 Gateway 上游;`netops-api` 51292 狀態改為測試區。TECH-STACK 新增「下游服務語言(例外)」:Python 3.12(pan-os-python)。AGENT §10.2、§10.3 的 NetOps 列同步(AI 中控台已取消,AI 主機改 10.10.130.46)。僅文件。配合 NetOps `docs/netops-pa-live-plan` 分支。
- 檔案:`docs/BACKEND-GUIDE.md`、`docs/TECH-STACK.md`、`AGENT.md`
- 驗證:文件核對;port 51293、51294 在 §3.3 未被使用

## 2026-10-30 登記 NetOps(規劃中)
- 內容:配合 NetOps 接入規劃,登記專案、系統代碼 `netops`、SPA `/netops/`、`netops-api` port 51292。只改文件;Nginx location 與路由在 NetOps D1 另行修改。
- 檔案:`AGENT.md` §10.2、§10.3,`docs/BACKEND-GUIDE.md` §3.3,`docs/PRD.md` SPA 路徑表
- 驗證:文件異動,無程式變更

## 2026-10-28 Nginx:端點軟體安裝檔上傳直送 Endpoint Server
- 內容:`portal.conf` 新增 `location = /api/endpoint/software/uploads`:POST 以 `auth_request /_auth/verify` 驗證(登入、路由 `endpoint.software.upload.create` 的權限、CSRF)並取得內部 Token,本體串流到 `$endpoint_ws_upstream`(endpoint-server 管理 API `/v1/software/uploads`,查詢字串照轉),`client_max_body_size 4g`、`proxy_request_buffering off`;其他方法經 BFF。作法與附件上傳 `POST /api/file/files` 相同。起因:RustIt S1-3 套件上傳(RustIt `docs/S1-SIGNING-DESIGN.md` §4.5 A,需求方 2026-10-28 同意改 Gateway);安裝檔常超過 BFF 本體上限 10 MB。
- 檔案:`nginx/conf.d/portal.conf`、`docs/BACKEND-GUIDE.md`(port 表)、`docs/ARCHITECTURE.md` D2
- 驗證:依 CI `check:nginx` 步驟在本機以臨時憑證執行 `nginx -t` 通過。**未實測**:測試區上傳大檔(要等 RustIt S1-3 部署、路由發佈)

## 2026-10-28 OpenAPI `x-auth-mode: api_key`:系統對系統路由可由 OpenAPI 宣告
- 內容:OpenAPI 轉路由(CLI 匯入、後端自動註冊共用)新增 operation 擴充 `x-auth-mode`,只接受 `api_key`;此時 `x-permission` 必須是權限代碼,路由 `auth_mode = api_key`、`permission_code` 為 API Key 須具備的權限。不可搭配 `public` / `authenticated`(不開放「任何有效的 API Key」)。過去 `api_key` 路由只能由 IT 手動修改,自動註冊重新產生草稿時會被蓋回 `permission`。起因:RustIt S1 簽章上架優化(RustIt `docs/S1-SIGNING-DESIGN.md` §2),上架腳本改以 API Key 查詢版本號,不再 ssh 以 root 進主機。
- 檔案:`bff/src/cli/openapi.ts`、`bff/test/unit/openapi.test.ts`、`docs/BACKEND-GUIDE.md`(v0.8,§6 表格)、`docs/Gherkin/router/api-import.feature`、`docs/Gherkin/TEST-MAP.md`
- 驗證:`tsc --noEmit`;`vitest run test/unit/openapi.test.ts test/unit/auth-router.test.ts` 57 項通過(新增 3 項)

## 2026-10-22 ENDPOINT-AGENT-GUIDE v0.12:RustIt P7 軟體派送測試區完成(只改文件)
- 內容:RustIt P7-1 後端(軟體目錄、兩人覆核、批次第二人核可、套件下載 API;MR !50)與 P7-2 / P7-3 Agent 0.9.0(`software.install` / `software.uninstall`、A6 電池 / 計量網路延後、`system.reboot` 與 `system.reboot.cancel`、本機重開機上限、`REBOOT_PENDING`、`[software]` 信任清單;MR !51)已合併 develop 並部署測試區,Gateway OpenAPI v56 已發佈。需求方同意回寫上位規範。新增 §5.9 套件下載 `GET /agent/v1/packages/{id}`、§6.6 本機信任清單 `[software]`;§8.2 `endpoint.software.manage` 擴及軟體目錄;§8.3 軟體目錄 / 派送 / `approve`、`approve-command` API 與四個指令類型的等級、有效期、上限、參數快照、錯誤代碼、本機上限、告警;批次第二人核可;§11 補軟體派送項目。VM 驗收小節留 TODO,待報告完成補入。
- 檔案:`docs/ENDPOINT-AGENT-GUIDE.md`
- 驗證:文件;內容與 RustIt `P7-SOFTWARE-DESIGN.md` §8.1.1~§8.1.3、`contracts/command-kinds.md`、ItAgentBack `src/commands/kinds.ts`、Agent `reboot.rs` 數值逐項核對;配合 RustIt MR !50、!51 與 RustIt `docs/p7-6-wrapup`(RUNBOOK §3、§4)

## 2026-10-21 ENDPOINT-AGENT-GUIDE v0.11:RustIt P6 升級測試區完成(只改文件)
- 內容:RustIt P6(版本登錄、發佈環、Watchdog 升級 Agent、Agent 替換 Watchdog、Windows Runner + 人工簽章)測試區完成,Agent 0.8.2 / Watchdog 0.3.2 已發佈(RustIt MR !37 ~ !48、GigaItApp MR !9)。指南回寫:§6.5 / §7.4 升級流程由「建議」改為實作規則(目標來源、下載路徑、端點驗證、失敗處理與版本下限、互相升級、事件、發版);§7.1 / §7.2 版本看守與管道 `prepare_shutdown`、`replace_watchdog`;§7.3 `target` / `upgrade`;§8.2 `endpoint.software.manage` 需全部公司角色;§8.3 版本 / 發佈環 / 所屬環 / 升級狀態 API、`agent.upgrade` 已實作、告警 `upgrade_failed` / `version_mismatch`;§8.6 GigaItApp「Agent 版本」;§10.2 E4 測試區版本檔目錄;§11 補升級與正式簽章憑證項目。
- 檔案:`docs/ENDPOINT-AGENT-GUIDE.md`
- 驗證:文件;內容與 RustIt `P6-UPGRADE-DESIGN.md`、`RUNBOOK.md`、測試報告 `2026-10-21-p6-4-first-release.md`、GigaItApp `deploy/gateway-rbac.yaml`(`it.endpoint-release.*`)一致

## 2026-10-20 ENDPOINT-AGENT-GUIDE v0.10:RustIt P5 監測完成驗收(只改文件)
- 內容:RustIt P5-2(Watchdog 0.1.0、Agent 0.6.0)2026-10-19 測試區 VM 驗收 7 項通過(RustIt MR !34);P5-3 GigaItApp 監測畫面上測試區並驗證告警 Tab 與關閉告警(GigaItApp MR !7)。需求方同意回寫(RustIt P5-4)。§7 改為已驗收並附測試報告;§8.3 註明事件類告警 `detail` 保留第一次觸發;§8.6 加監測畫面與 itapp 節點對應,註明關閉告警等同一般指令權限(資安審查建議);§11 註記測試區已驗證項目,IT 前端加「關閉告警只授予已有一般指令的角色」。
- 檔案:`docs/ENDPOINT-AGENT-GUIDE.md`
- 驗證:文件;內容與 RustIt `P5-MONITOR-DESIGN.md` §8、測試報告 `2026-10-19-p5-watchdog-0.6.0.md`、GigaItApp `deploy/gateway-rbac.yaml` 一致

## 2026-10-19 ENDPOINT-AGENT-GUIDE v0.9:配合 RustIt P5 監測實作(只改文件)
- 內容:RustIt P5-1(健康摘要、資產變更事件、告警;RustIt MR !31,測試區)與 P5-2(Watchdog 0.1.0、Agent 0.6.0、本機管道與互相看守;RustIt MR !32,待真機驗收)已合併 develop(設計 `RustIt/docs/P5-MONITOR-DESIGN.md`),需求方同意回寫上位規範。§6.3 心跳 `health`、hello `cert_not_after`、資產變更事件類型;§6.4 上次結束原因 `previous_exit`;§7 Watchdog 已實作、§7.1 看守規則(被停止 / 改設定、Installer 判斷)、§7.2 管道訊息定案與伺服端限制、§7.3 上報契約與路徑白名單;§8.2 `endpoint.command.basic` 可關閉告警;§8.3 新增 `GET /alerts`、`POST /alerts/{alertId}/resolve`、`GET /devices/{deviceId}/health` 與告警規則摘要;§10.1 新增 G8(憑證到期日由 Nginx 轉送,未開始);§11 補兩項。Nginx、權限代碼不變。另含尚未合併的 v0.8(E6,2026-10-16)。
- 檔案:`docs/ENDPOINT-AGENT-GUIDE.md`
- 驗證:文件;路由與 RustIt ItAgentBack OpenAPI 一致(P5-1 草稿批次待 IT 發佈)

## 2026-10-16 ENDPOINT-AGENT-GUIDE v0.8:配合 RustIt E6 資料範圍實作(只改文件)
- 內容:RustIt E6 已在測試區完成(RustIt MR !25,endpoint-server `3081af75`;設計 `RustIt/docs/E6-COMPANY-SCOPE-DESIGN.md`),需求方要求回寫上位規範。§8.2 資料範圍定案(依 `cos`、全部公司角色 `ENDPOINT_SCOPE_ALL_ROLES`、電腦所屬公司判定、範圍外 404);§8.3 清單加 `company` 篩選、新增 `PUT /devices/{deviceId}/company`;§10.2 E6 改已決定;§11 加正式區憑證 CN 須為 FQDN、全部公司角色只給少數人。
- 檔案:`docs/ENDPOINT-AGENT-GUIDE.md`
- 驗證:文件;路由與 RustIt ItAgentBack OpenAPI(測試區批次 112,待 IT 發佈)一致

## 2026-10-16 ENDPOINT-AGENT-GUIDE v0.7:配合 RustIt P3 資料呈現實作(只改文件)
- 內容:RustIt P3 已在測試區完成(RustIt MR !23,GigaItApp MR !4、!5;設計 `RustIt/docs/P3-DATA-DESIGN.md`),需求方同意回寫上位規範。§8.3:電腦清單改為分頁 + 篩選(關鍵字、軟體、作業系統、在線、狀態)、詳情加疑似同一台、新增 `GET /devices/{id}/events`、`GET /devices/{id}/inventory.json`、`POST /devices/{id}/merge`(`endpoint.command.admin`),`PUT /status` 加退役;稽核層級補下載與合併。§10 E6 註記為上線前必辦(資安稽核指出目前未依 `cos` 過濾)。
- 檔案:`docs/ENDPOINT-AGENT-GUIDE.md`
- 驗證:文件;路由與 RustIt ItAgentBack OpenAPI(測試區批次 110 已發佈)一致

## 2026-10-15 ENDPOINT-AGENT-GUIDE v0.6:配合 RustIt P4 指令通道實作(只改文件)
- 內容:RustIt P4(指令通道)已在測試區完成(RustIt MR !14、!17、!19,GigaItApp MR !2),依 RustIt `docs/P4-COMMAND-DESIGN.md` §7 第 5 項回寫指南:§8.3 新增 `GET /api/endpoint/commands`、`/batches/{batchId}`、`/commands/{commandId}/files/{fileId}`(日誌下載,`endpoint.device.read`),註明六個 basic 類型已實作、詳細以 `RustIt/docs/contracts/command-kinds.md` 為準、Agent 以 `POST /agent/v1/commands/{commandId}/files` 上傳日誌附檔;§8.4 新增 `command_update_ack`(結果先寫本機,收到 ack 才標記已回報)、`prepare_shutdown` 的 `reconnect_after_sec`,訊息格式以 `RustIt/docs/contracts/ws-envelope.schema.json` 為準。權限、路由、Nginx 不變(`:9443` 的 `client_max_body_size 0`,上限由 Endpoint Server 決定)。
- 檔案:`docs/ENDPOINT-AGENT-GUIDE.md`
- 驗證:文件審閱;測試區 BFF 路由 v51 已發佈相同的 API

## 2026-10-13 ENDPOINT-AGENT-GUIDE v0.5:配合 RustIt 第二階段計畫(只改文件)
- 內容:依 RustIt `docs/PLATFORM-PLAN.md` §10 修訂端點指南:§8.2 新增權限 `endpoint.software.manage`(軟體目錄、版本登錄、發佈環);§8.3 新增指令類型 `message.show`、`agent.diagnose`、`logs.collect`、`agent.log_level`(basic),E7 更新第一批;§7.1 托盤改為「使用者端程式」(登入者身分經 `:443`、與監控服務分開發版、唯讀管道 `giganexus-agent-user-v1`),E3 決定;§6.3 資產一律完整回報、變更由 Server 比對,新增 4a 本機持久化與離線紀錄(`/sync`、`offline_period`);§4.2 新增 Endpoint Server 忙碌 `429` + `Retry-After`;§5.6 新增 `min_agent_version` / `AGENT_TOO_OLD`;§3.3 新增硬體指紋協助合併(IT 確認,不自動合併);E4 決定升級套件經 `:9443` 自 NAS `RustIT\releases\` 提供;實作狀態更新(Endpoint Server 測試區運作中)。通道、port、既有權限與 API 不變。配合 RustIt f886a19、根目錄 cbf6db9。
- 檔案:`docs/ENDPOINT-AGENT-GUIDE.md`
- 驗證:文件審查;與 RustIt PLATFORM-PLAN §4–§6、§10 對照一致

## 2026-10-08 登記附件服務 file-api port 51272(只改文件)
- 內容:BACKEND-GUIDE §3.3 分配紀錄新增 51272 `file-api`(giga-file-service,系統代碼 `file`,API `/api/file/*`,狀態開發中);AGENT §10.2 移除「port 尚未登記」註記。F1 file-api 已實作(另一個 repo),上傳 ≤ 10 MB 先經 BFF 路由,50 MB 直送待 Nginx 變更(另行同意)
- 檔案:`docs/BACKEND-GUIDE.md`、`AGENT.md`
- 驗證:文件審查;51272 未與既有分配重複

## 2026-10-08 附件服務資料表併入 giganexus_gw(schema file_svc,只改文件)
- 內容:附件服務(giga-file-service)只有三張表,需求方決定不另建 `giganexus_file`,改放在 `giganexus_gw` 的獨立 schema `file_svc`(`file` 為 T-SQL 保留字)。該服務自有 app / migrate 帳號只授權 `file_svc`,migration 紀錄表放 `file_svc`,與 Gateway 的 `drizzle` schema 分開,`reset-test-db` 不受影響;BFF 不讀寫 `file_svc`。DATABASE.md 開頭加註。AGENT.md §10.2 / §10.3 已於同日登記該專案
- 檔案:`docs/DATABASE.md`
- 驗證:文件審查;`reset-test-db.ts` 只清 `gw` 與 `drizzle` 兩個 schema(已確認)

## 2026-10-07 web-kit 0.3.0 通知與公告模組
- 工作項目:W10-3(NOTIFY-PLAN N2)
- 內容:`notifyApi`(發布端與收件端全部 API)、`createNotifyClient`(/ws/notify?app=,指數退避重連,4401 先換發 Token)、`useNotifyCenter(app)`(同一應用共用收件匣狀態、未讀數、onArrive / onRevoked、已讀 / 確認)、`useAnnouncementArchive`、桌面通知 L1(`enableDesktopNotify`,分頁在背景時跳 Windows 通知)、`sanitizeHtml`(DOMParser 白名單清洗,不引入第三方套件,避免入口網以原始碼引用 web-kit 時缺套件)、`notify-content.css`。純邏輯在 `notify-core.ts`。FRONTEND-GUIDE §7.6。
- 檔案:`web-kit/src/notify.ts`、`notify-core.ts`、`notify-content.css`、`index.ts`、`web-kit/package.json`(0.3.0)、`bff/test/unit/web-kit-notify.test.ts`、`docs/FRONTEND-GUIDE.md`
- 驗證:單元 9 項;以 GigaItApp 的 vue-tsc(DOM、Vue 型別)檢查 web-kit 原始碼通過。`sanitizeHtml` 於 N3 瀏覽器實測。

## 2026-10-07 公告(全公司通知)BFF:資料表、API、廣播、Email 逐人寄、設定
- 工作項目:W10-2(NOTIFY-PLAN N1)
- 內容:情境「總經理告知全體員工特休」。一則公告一筆 `gw.notify_announcement`(不逐人複製),對象 = 指定工號 ∪ AD 群組 ∪ ((全公司 ∪ 公司 ∪ 部門含下層) ∩ 職級門檻),展開 `gw.user`(人員同步的全體在職員工)。管道:`portal` / `itapp` 經 Redis `gw:notify:broadcast` 一則廣播,各 BFF 以 `/ws/notify?app=` 連線的使用者比對後推播,收件匣 `/api/notify/feed` 補漏;`email` 逐人寫 `gw.notify_log` 入既有 `notify` 佇列(沿用 `MAIL_RATE_PER_SEC`,圖片 CID 內嵌);`agent` 待 N4。內文 HTML 以 sanitize-html 白名單清洗,圖片只接受 `/api/notify/assets/{id}`(以檔頭判斷格式、不收 SVG)。已讀 / 確認已閱讀回條、已讀名單 CSV、撤回、提醒未讀、排程發布(延遲工作)、公告查詢(含已到期)、通知設定(保留期限預設永久,每日 03:00 清理)。權限 `notify.announce.publish`(只能發本部門)、`.publish.all`、`notify.settings.write`,seed 給 `gw-super-admin`;新錯誤代碼 `AUDIENCE_NOT_ALLOWED`。新套件 sanitize-html、html-to-text。
- 檔案:`db/migrations/20261007031924_notify_announcement/`、`bff/src/db/schema/notify.ts`、`bff/src/modules/notify/announce.ts`、`announce-routes.ts`、`audience.ts`、`html.ts`、`settings.ts`、`plugin.ts`、`ws.ts`、`bff/src/modules/admin/notify-settings.ts`、`bff/src/workers/announce.worker.ts`、`notify.worker.ts`、`bff/src/worker.ts`、`bff/src/plugins/queues.ts`、`metrics.ts`、`bff/src/app.ts`、`bff/src/errors.ts`、`bff/src/db/seed.ts`、`db/seed/data.mts`、`bff/src/modules/admin/builtin-routes.generated.json`、`bff/package.json`、`bff/test/unit/notify-announce.test.ts`、`bff/test/integration/notify-announce*.test.ts`、`docs/archive/NOTIFY-PLAN.md`、`docs/PRD.md`、`docs/DATABASE.md`、`docs/PROJECT-MAP.md`
- 驗證:`npm test` 217 項、`npm run test:int` 36 項(新增 21 項,`giganexus_gw_poc_test`;Redis / 佇列以替身,未連測試區)、typecheck、lint、prettier、build、`db:check-2012`、`gen:builtin` 通過。測試中修正:重送先判斷 idempotencyKey;廣播依序處理(撤回不會先於公告送達)。尚未部署測試區。

## 2026-10-07 :9443 轉送 X-Forwarded-For
- 工作項目:W6(RustIt 監控接 giga-observe)
- 內容:`agent.conf` 加 `proxy_set_header X-Forwarded-For $remote_addr`,讓 Endpoint Server 的監控紀錄顯示電腦來源 IP;**不作為身分依據**(身分只看 `x-client-cert-*`,電腦 IP 以 Agent 回報為準)。
- 檔案:`nginx/conf.d/agent.conf`
- 驗證:測試區部署 40d633a;giga-observe `endpoint-agent` 紀錄的來源 IP 為 10.10.112.13。

## 2026-10-07 :9443 Agent 通道改 HTTPS / WebSocket、主機 2 開放 :9443(G0、G4)
- 工作項目:W6-11(RustIt 整合 M4)
- 內容:`agent.conf` 由 `grpc_pass` 改為 `proxy_pass https://$endpoint_agent_upstream`(HTTP/1.1、不開 http2、WebSocket Upgrade、身分標頭由 Nginx 覆寫、`proxy_ssl_verify` 以 `pki/ca.crt` 驗證 Endpoint Server);環境變數 `ENDPOINT_GRPC_UPSTREAM` 改名 `ENDPOINT_AGENT_UPSTREAM`(Dockerfile、compose、env 範本);`nginx.conf` 加 `map_hash_bucket_size 256`(DN 鍵值過長時 `nginx -t` 失敗);測試區 `agent-issuers.conf` 加入臨時 Agent 中繼 CA。主機 2:Traefik 加 `agent` 入口(備份 `*.bak-20261007-082032`),防火牆「GigaNexus Agent 9443」只允許 10.10.112.13。經需求方同意(2026-10-07)。配合 RustIt ItAgentBack 部署。
- 檔案:`nginx/conf.d/agent.conf`、`nginx/nginx.conf`、`nginx/templates/00-env.conf.template`、`nginx/Dockerfile`、`nginx/allowlists/test/agent-issuers.conf`、`deploy/docker-compose.yml`、`deploy/*.env.example`、`deploy/windows-l4/`、`docs/ENDPOINT-AGENT-GUIDE.md`、`docs/DEPLOYMENT.md`
- 驗證:主機 2 以測試區 pki 在 Gateway 網路執行 `nginx -t` 通過;自 10.10.112.13 連 `https://10.10.130.124:9443/` 無憑證回 400、`:443 /it/` 仍 200。
- 後續修正(5f5b989):`$ssl_client_i_dn` 的 RDN 順序與 `openssl -nameopt RFC2253` 相同(本例 `O=GigaNexus,CN=...`),原寫反導致 Agent 被 403。新增 E2E(`01-nginx-entry`):Agent 中繼 CA 現場簽發的憑證經 `https://nginx:9443/healthz` 到達 Endpoint Server(200)、根 CA 直接簽發者 403;`01-nginx-entry` 15 項、typecheck 通過。RustIt Agent 實機經 :9443 回報與 WebSocket 心跳成功;`BACKEND-GUIDE` port 表 51240 / 51241 改為測試區、`agent-mtls.feature` 更新實作狀態。


## 2026-10-06 Endpoint Server 改為 Node.js(ItAgentBack),文件同步
- 工作項目:W6(端點管理)文件
- 內容:依需求方決定,Endpoint Server 由 Rust Axum 改為 Node.js(`RustIt/ItAgentBack`,Fastify),Rust 只負責端點(`RustIt/RustAgent`:Agent、Watchdog、托盤);儲存為 SQL Server `giganexus_It_Agent` + MongoDB + Redis。`ENDPOINT-AGENT-GUIDE.md` 升 v0.4(標題、適用對象、§2 圖、§5 改 Fastify hook 範例、§5.6 契約改以 JSON Schema、§8.1 / §8.3 與 G3 用語);`AGENT.md` §10.2 / §10.3 / §10.7.2、`PROJECT-MAP.md`、`ARCHITECTURE.md` 的 Axum 字樣。通道、port、權限代碼、API 路徑**不變**。僅文件,無程式變更。配合 RustIt `docs/decisions/0004-node-endpoint-server.md`。
- 檔案:`docs/ENDPOINT-AGENT-GUIDE.md`、`AGENT.md`、`docs/PROJECT-MAP.md`、`docs/ARCHITECTURE.md`
- 驗證:`grep Axum` 僅剩版本說明中的歷史描述;文件內連結路徑檢查。

## 2026-10-06 API / Nginx 監控(W9):SDK 監控、BFF 接 giga-observe、Nginx 流量彙總、前端監控、套件 Registry
- 工作項目:W9-1 ~ W9-9(GigaItApp 畫面 W9-10 / 11 見其紀錄)
- 內容:① 規劃 `docs/archive/MONITORING-PLAN.md`(決策 D1–D13:監控放進 backend-sdk、資料後端為由 DevOpsDiagram 複製的 giga-observe、測試 / 正式區隔離、舊系統留原平台、保存期限)。② **backend-sdk 0.3.0**:`Monitor`(非同步批次、1 秒逾時、緩衝丟最舊、遮罩、心跳、排程回報)、`@giganexus/backend-sdk/fastify` 的 `setupGateway`(監控 + `req.monitor` + 背景自動註冊);樣本後端改用。③ **BFF**:`plugins/observe.ts` 每筆請求帶 routeCode / upstream / routeType、心跳帶 SQL Server / Redis;`POST /api/telemetry/web` 前端事件轉送(sendBeacon、依 IP 限流、CSRF 豁免);`scripts/gen-builtin-routes.ts` 解析原始碼產生 109 支內建 API 與權限,路由目錄預設併入(builtin,唯讀)。④ **nginx-log-agent**:另寫 access log 到共用 volume,每分鐘彙總流量、Top 20 IP / 路徑送 giga-observe。⑤ **web-kit 0.2.0**:`installMonitor`(JS 錯誤、API 失敗帶 requestId、Web Vitals 抽樣、換頁)。⑥ CI:`check:sdk`、build 加 nginx-log-agent、`publish:packages` 發佈 SDK / web-kit 到 GitLab npm Registry。⑦ 文件:BACKEND-GUIDE v0.7 §11 API 監控。⑧ 修正:CI 無 `sdk/node/node_modules` 時 tsconfig paths 需指向 `fastify.d.ts`;Docker 建置需複製 `sdk/node/package.json`(type: module)。
- 檔案:`sdk/node/src/{monitor,fastify,index,client}.ts`、`sdk/node/test/monitor.test.ts`、`samples/node-backend/*`、`bff/src/plugins/observe.ts`、`bff/src/modules/telemetry/routes.ts`、`bff/src/modules/admin/{builtin-routes.ts,builtin-routes.generated.json,registration.ts}`、`bff/scripts/gen-builtin-routes.ts`、`bff/src/{app,config}.ts`、`bff/src/modules/auth/plugin.ts`、`bff/{Dockerfile,tsconfig.json,.prettierignore}`、`bff/test/unit/{observe,builtin-routes,web-kit-monitor}.test.ts`、`nginx/{nginx.conf,Dockerfile}`、`nginx/log-agent/*`、`web-kit/src/{monitor,monitor-core,http,index}.ts`、`deploy/{docker-compose.yml,test.env.example,prod.env.example}`、`.gitlab-ci.yml`、`docs/{MONITORING-PLAN,BACKEND-GUIDE}.md`
- 驗證:SDK 12 項、樣本 13 項、BFF unit 199 項、nginx-log-agent 5 項通過;測試區部署 `71c1ea1` 後 BFF 紀錄、Nginx 流量、心跳、前端事件(202)都進到 giga-observe;`observe-api` 上游與 13 條 `/api/observe/*` 發佈為版本 37;`publish:packages` 發佈 backend-sdk 0.3.0、web-kit 0.2.0,GigaItApp 以群組 Deploy Token 安裝成功

## 2026-10-02 M0 正式複驗、P2-3a itapp-api 上游登記、待辦狀態整理
- 工作項目:M0、P2-3a、W3-1.6、W3-4.16
- 內容:① **M0 正式複驗**:DBA 依新增的 `db/dba/05-poc-test-db.sql` 建立整合測試專用庫 `giganexus_gw_poc_test`(SQL Server 2012 RTM,相容層級 110,沿用 `gw_app` / `gw_migrate`),`test:int` 15 項全數通過 → M0 Go(Drizzle)。第 10 項(外部唯讀來源)原寫死 S112009 在 BPM / LOS 的職稱、主管、部門、離職日,人事異動後失敗,改為只驗欄位對應與格式;`bff/.env.example` 的 `GW_TEST_DB_NAME` 改為此庫。② **P2-3a**:GigaItApp 改用單一入口、各管理頁以使用者身分呼叫 `/api/admin/*`(GigaItApp 2026-10-02 新增功能紀錄);測試區以本機 CLI `apply` 套用 `GigaItApp/deploy/gateway-rbac.yaml`(`it.*` 選單權限、`it-admin` 角色;本機無 Redis,pv 快取未清除,不影響),經需求方同意以 SQL 指派 S112009 `gw-super-admin` + `it-admin`(寫入 `gw.audit_log`);再由 GigaItApp 畫面新增上游 `itapp-api`(`http://itapp-api:51291`,健康檢查 200)與路由 `it.dashboard.overview` / `work`(草稿)。③ 狀態:W3-1.6 兩區 SQL Agent 作業已建立;W3-4.16 **不實施**(正式區由使用者自行重新申請帳號);507 個兼任帳號不追查。IMPL-PLAN §2 / §5、PRD §13 W3-4、COMPANY-ENV-PLAN §6–§7、TECH-STACK §4.1 同步;甘特圖 W3-1.6、W3-4.16 標為完成,新增 P2-3c。
- 檔案:`db/dba/05-poc-test-db.sql`(新增)、`bff/test/integration/poc-drizzle.test.ts`、`bff/.env.example`、`docs/IMPL-PLAN.md`、`docs/PRD.md`、`docs/archive/COMPANY-ENV-PLAN.md`、`docs/TECH-STACK.md`
- 驗證:`GW_TEST_DB_NAME=giganexus_gw_poc_test npm run test:int` → 15 passed;GigaItApp 畫面操作結果見其新增功能紀錄

## 2026-10-01 使用者、公司與本機帳號管理 API(P2-3)
- 工作項目:P2-3
- 內容:① `modules/admin/users.ts`:使用者清單(工號 / 姓名 / Email 搜尋、公司、部門、停用、驗證方式篩選、分頁)與明細(所屬公司、個別指派角色、本機帳號狀態、登入工作階段數);`PATCH /api/admin/users/:id` 停用 / 啟用與取代個別指派角色(可設到期、原因;**新增或移除的角色所含權限須是操作人具備的**,否則 403,防止 `gw-it-admin` 自行取得 `gw-super-admin`;不可停用自己);強制登出(遞增 pv + 撤銷 Refresh Token 家族)。公司清單(網域、預設角色、成員數、可用網域代碼)、`PATCH` 全名 / 字首 / 啟用、`PUT …/ad-domains`(陣列順序即嘗試順序,只接受 `LDAP_DOMAINS` 登記的代碼)、`PUT …/roles`(公司預設角色,成員 pv 遞增)。本機帳號清單(依狀態、新到舊)、代建、核准、重設、解鎖、停用。`:id` 可為 `user_id` 或工號;修改使用者與公司需帶 `rowVer`。② 本機帳號邏輯由 CLI 抽到 `admin/local-account-admin.ts`,CLI `local:create` / `local:approve` / `local:reset` / `local:unlock` 改為呼叫同一套,新增 `local:disable`(停用、撤銷登入、遞增 pv、作廢未使用的連結);**代建時 AD 查詢失敗改為中止**(原 CLI 視為查無,可能讓同一工號同時有 AD 與本機帳號);代建也拒絕已鎖定的帳號(應使用重設 / 解鎖)。③ 稽核寫入抽成 `admin/audit-log.ts`(記錄使用者 ID、IP、requestId),`routing.ts` 改用;`authorize.ts` 的操作人可取得自身權限清單。`session.ts` 新增 `userSessionCount`、`permission.ts` 匯出 `parseGroups`。④ 未做:人員同步紀錄與手動觸發(待 W3-4.6b 排程人員同步)、AD 群組對應 API(維持 CLI `apply`)。⑤ Gherkin 新增 `admin/user-admin.feature`;PRD §8.7 補充行為;E2E 清理加上 `E2E` 開頭的公司
- 檔案:`bff/src/modules/admin/users.ts`、`local-account-admin.ts`、`audit-log.ts`(新增)、`bff/src/modules/admin/authorize.ts`、`bff/src/modules/admin/routing.ts`、`bff/src/modules/auth/session.ts`、`bff/src/modules/rbac/permission.ts`、`bff/src/cli/index.ts`、`bff/src/app.ts`、`bff/test/e2e/08-users-admin.test.ts`(新增)、`bff/test/e2e/gw.ts`、`docs/Gherkin/admin/user-admin.feature`(新增)、`docs/Gherkin/README.md`、`docs/Gherkin/auth/password-reset.feature`、`docs/Gherkin/auth/self-registration.feature`、`docs/PRD.md`、`docs/IMPL-PLAN.md`、`docs/PROJECT-MAP.md`、`README.md`
- 驗證:`typecheck`、`lint`、`format:check` 通過;單元測試 121 項通過;部署 `0386f3b` 至測試區後 E2E `08-users-admin` 15 項通過(清單 / 明細、提權 403、個別指派後須 Refresh 且換發帶新角色、409、強制登出、停用 / 恢復、公司網域與未登記代碼 400、公司預設角色經 Refresh 生效、本機帳號篩選、代建查無 400、核准 → 啟用連結 → 設定密碼、重設 → PASSWORD_CHANGE_REQUIRED、解鎖、停用後不可登入、稽核操作人);CLI 重構迴歸:E2E `02-auth-session`、`03-self-service`、`07-routing-admin` 共 36 項通過。結束後測試區假帳號、E2E 公司、e2e 角色 / API Key / 權限 / 路由皆 0

## 2026-10-01 路由設定管理 API(P2-1)與發佈 / 預覽 / 回滾 API(P2-2)
- 工作項目:P2-1、P2-2
- 內容:① `modules/admin/routing.ts`:上游(清單含本區位址與路由數、新增 / 修改 / 停用、健康檢查)、路由(清單篩選分頁、明細含步驟、新增草稿、修改、停用)、聚合步驟整組取代、限流政策 CRUD;修改 / 刪除需帶 `rowVer`(DELETE 用 `?rowVer=`),不符回 409 `VERSION_CONFLICT`;同方法同路徑回 409 `ROUTE_PATH_CONFLICT`;上游 port 不在 51200–51300 回 `UPSTREAM_PORT_OUT_OF_RANGE`。只寫資料庫,變更都在下次發佈生效;修改已發佈路由改為草稿;停用上游前檢查仍使用的路由 / 步驟;政策仍被參照時不可刪除;mock 路由正式區不可建立;`auth`、`admin` 系統代碼保留給 BFF。每筆寫入與 `gw.audit_log` 同一交易(含 before / after、IP、requestId)。欄位關聯檢查抽成純函式 `routing-rules.ts`。② `modules/admin/releases.ts`:版本清單、版本明細、發佈預覽(`buildSnapshotContent` 新增 `includeDrafts`,草稿視同已發佈計算差異)、發佈、回滾,共用 `db/sync/release.ts`。③ `admin/authorize.ts`:API Key 或登入者的授權(新模組使用;`rbac.ts` 未改)。④ `errors.ts` 補上 PRD §8.1.1 已定義的 `VERSION_CONFLICT`、`ROUTE_PATH_CONFLICT`。⑤ 未做:`POST /api/admin/routes/:id/test`(試打,PRD §8.7 已註記)。⑥ Gherkin 新增 `router/route-admin.feature`;PRD §8.7 補充路由設定 API 的行為;E2E 清理加上聚合步驟與 `e2e-*` 限流政策
- 檔案:`bff/src/modules/admin/routing.ts`、`routing-rules.ts`、`releases.ts`、`authorize.ts`(新增)、`bff/src/modules/router/snapshot.ts`、`bff/src/errors.ts`、`bff/src/app.ts`、`bff/test/unit/routing-rules.test.ts`(新增)、`bff/test/e2e/07-routing-admin.test.ts`(新增)、`bff/test/e2e/gw.ts`、`docs/Gherkin/router/route-admin.feature`(新增)、`docs/Gherkin/README.md`、`docs/PRD.md`、`docs/IMPL-PLAN.md`、`docs/PROJECT-MAP.md`、`README.md`
- 驗證:`typecheck`、`lint`、`format:check` 通過;單元測試 121 項通過(新增 `routing-rules` 10 項);部署 `2085b7e` 至測試區後 E2E `07-routing-admin` 14 項通過(上游新增 / 樂觀鎖 409 / 健康檢查、路由檢查與 `ROUTE_PATH_CONFLICT`、停用上游與政策的參照檢查、預覽 → 發佈 → mock 路由生效、修改後線上維持舊版至再次發佈、回滾產生新版本且路由移除、稽核操作人為 API Key);結束後測試區 e2e 路由 / 上游 / 政策 / API Key / 草稿皆 0,最新版本 8 為測試移除後的發佈

## 2026-10-01 BPM 不送 Webhook:移除 bpm 端點,Webhook 模組保留為通用
- 工作項目:W3-5.10
- 內容:需求方決定 BPM 不做通知(不送 Webhook),BPM 簽核通知先不做;Webhook 模組保留給日後的外部系統。① 測試區刪除 `gw.webhook_endpoint` 的 `bpm`(連同 28 筆測試產生的 `gw.webhook_log`,寫入 `gw.audit_log` `webhook.remove`),刪除主機 2 `secrets/webhook/bpm` 與開發機的密鑰。② Nginx 白名單改通用名稱:`allowlists/<區域>/webhook-bpm.conf` → `webhook-sources.conf`、`$webhook_bpm_allowed` → `$webhook_allowed`(維持空白 = 全部拒絕)。③ E2E `05` 改為測試時建立臨時來源 `e2etest`(主機 2 密鑰檔與端點,結束後刪除);`01` 改打 `/webhook/e2etest`。④ Gherkin `webhook.feature` 改為通用來源 `partner`,刪除「BPM 簽核完成後通知申請人」;PRD §7.5 / §8.6 / 使用者情境、BACKEND-GUIDE §7.6、DATABASE、DEPLOYMENT、COMPANY-ENV-PLAN、IMPL-PLAN、PROJECT-MAP、README、AGENT.md 範例同步
- 檔案:`nginx/allowlists/test|prod/webhook-sources.conf`(改名)、`nginx/templates/00-env.conf.template`、`nginx/conf.d/portal.conf`、`bff/src/workers/webhook.worker.ts`、`bff/.env.example`、`bff/test/e2e/01-nginx-entry.test.ts`、`bff/test/e2e/05-notify-webhook.test.ts`、`bff/test/e2e/gw.ts`、`docs/Gherkin/webhook/webhook.feature`、`docs/Gherkin/README.md`、`docs/PRD.md`、`docs/BACKEND-GUIDE.md`、`docs/DATABASE.md`、`docs/DEPLOYMENT.md`、`docs/archive/COMPANY-ENV-PLAN.md`、`docs/IMPL-PLAN.md`、`docs/PROJECT-MAP.md`、`README.md`、`AGENT.md`
- 驗證:`nginx -t`(GW_ENV test / prod)通過;`typecheck`、`lint` 通過;E2E `05-notify-webhook` 7 項通過(臨時來源 e2etest),結束後 `gw.webhook_endpoint` / `gw.webhook_log` 皆 0、主機 2 無殘留密鑰

## 2026-10-01 部門樹改為直接讀 BPM 組織資料表(不新增 view)
- 工作項目:P2-3a
- 內容:主管明確表示不准在 BPM(10.10.130.190)新增 table;需求方決定改請 DBA 授權 `bpm_reader` 唯讀 `dbo.OrganizationUnit`、`dbo.Organization`(只 GRANT,不新增物件),不使用 GeneralBackend 所用的 sa 帳號。刪除 `db/dba/03-bpm-department.sql`(建 view),新增 `db/dba/03-bpm-org-grant.sql`(GRANT SELECT);`bpmDepartment` view 定義改為 `bpmOrganizationUnit`、`bpmOrganization` 兩張表(欄位同 GeneralBackend `GeneralControlle.js`),`department-sync.ts` 以 OrganizationUnit JOIN Organization、LEFT JOIN 上層單位取得部門與上層;CLI `dept:sync` 權限不足時提示執行授權腳本
- 檔案:`bff/src/db/external/bpm.ts`、`bff/src/db/external/index.ts`、`bff/src/modules/rbac/department-sync.ts`、`bff/src/cli/index.ts`、`db/dba/03-bpm-org-grant.sql`(新增)、`db/dba/03-bpm-department.sql`(刪除)、`docs/DATABASE.md`、`docs/IMPL-PLAN.md`、`docs/PROJECT-MAP.md`、`README.md`
- 驗證:`typecheck`、`lint` 通過;`npm run gw -- dept:sync` 回「`The SELECT permission was denied on the object 'Organization'`」(表存在,待授權),**同步結果待 DBA 執行授權後驗證**

## 2026-10-01 E2E 改為對測試區執行
- 內容:家中環境不再使用,需求方要求 E2E 改寫為對測試區執行。`test/e2e/gw.ts` 改為:HTTP 經 `https://giganexus-test.gigasolar.com.tw`(公司憑證、Cookie jar 依 Path 送出;`/api/auth/login|register|password` 遇 Nginx 429 等 4 秒重試);CLI、Redis 經 `ssh host2` 在測試區容器內執行(`wsl -u root`);資料庫以 `bff/.env` 直連 `giganexus_gw_test`;假工號(`Z99E2E` 開頭)以「自行註冊 → CLI `local:approve` → 啟用連結」建立本機帳號,不使用真實帳密;`cleanupE2E` 刪除假帳號、`e2e-*` 角色 / API Key / 上游、`e2e*` 權限、`E2E_*` 範本與通知紀錄。新的 6 個檔案:`01-nginx-entry`(301、TLS 1.2+、公司憑證、入口網 / IT SPA、快取標頭、安全標頭、404 JSON、Webhook IP 403、`:9443` 無憑證被拒)、`02-auth-session`(本機登入、`me.apps`、鎖定與解鎖、Cookie 屬性、JWT、CSRF、Refresh Rotation 與重用偵測、登出、停用、JWKS 不對外、變更密碼、IT 重設限定憑證)、`03-self-service`(AD 帳號拒絕、待審核、核准啟用、忘記密碼回應一致、重設連結取自佇列工作、PASSWORD_REUSED、重設後撤銷登入、TOKEN_USED / EXPIRED / INVALID、註冊限流)、`04-rbac`(管理 API 權限、應用清單、權限樹、規則 CRUD、試算與 `me.apps` 一致、pv 遞增要求 Refresh、稽核操作人、mock 路由發佈後 401 / 403 / 以規則取得權限 200;有其他人的草稿時不發佈)、`05-notify-webhook`(站內通知入列、skipped、`/ws/notify` 推播、去重、LINE 400、無權限 403;Webhook 在 bff 容器內呼叫驗簽、時間戳、去重、404)、`06-service-registration`(自動註冊草稿、補上位址、搶用上游、格式 / port / kind 錯誤、catalog、IP 限制、停用)。刪除依賴模擬服務或會影響共用測試區的舊檔:AD 登入(模擬 AD)、動態路由 / 聚合 / 斷路器(模擬上游)、gRPC Agent、發佈同步(發佈全部草稿)、demo API、韌性(停止容器)。測試區新增 Webhook 密鑰 `secrets/webhook/bpm`(主機 2,隨機產生,未顯示)
- 檔案:`bff/test/e2e/gw.ts`、`bff/test/e2e/01-nginx-entry.test.ts`、`02-auth-session.test.ts`、`03-self-service.test.ts`、`04-rbac.test.ts`、`05-notify-webhook.test.ts`、`06-service-registration.test.ts`(新增 / 改寫)、舊 `02`–`11`、`99`(刪除)、`bff/test/e2e/sequencer.ts`、`bff/vitest.config.ts`、`docs/IMPL-PLAN.md`
- 驗證:`npm run test:e2e` 對測試區(`e2a1326`)完整執行 60 項:59 通過、1 失敗(05 的通知紀錄計入前一次單獨執行殘留的資料);修正清理與斷言後單獨重跑 05 通過 7 項,結束後確認測試區無殘留(假帳號、e2e 角色 / API Key / 路由 / 上游 / 權限 / 通知紀錄皆 0)。全套約 11 分鐘(登入限流 5r/m 等待為主)。`typecheck`、`lint`、`prettier --check` 通過。**未涵蓋**:AD 帳號登入(不使用真實帳密)、上游代理 / 聚合 / 斷路器(測試區無可用上游)、「記住我」(來源 IP 遺失,所有人都判定為內網)、有 Email / 無 Email 的真實員工註冊

## 2026-10-01 移除家中開發環境的文件與設定;Gherkin 對齊目前實作
- 內容:需求方決定不再使用家中開發環境(`deploy/dev/`、`tools/`、`docker-compose.dev.yml`)。① 刪除 COMPANY-ENV-PLAN 的「交接」與「§0 不進版控的本機測試環境」(保留 Windows 開發機注意事項)、README「本機完整環境」改為「開發環境」(`.env` 直連 `giganexus_gw_test` + 本機 Redis、`npm run dev` / 新增 `npm run dev:worker`)、ENDPOINT-AGENT-GUIDE §9 改為測試區做法,AGENT.md、PROJECT-MAP、TECH-STACK、IMPL-PLAN、`.gitignore`、`Dockerfile.dockerignore`、`.env.example`、compose 註解移除相關內容;刪除只供家中環境的 `nginx/allowlists/dev/`。修正紀錄(DevelopmentProcess)為歷史,不修改。② Gherkin:未實作的 `employee-sync`(W3-4.6b)、`legacy-migration`(P-15)、`agent-mtls`(G0)標 `@wip` 並註明原因;`role-rules`「人事異動後權限自動調整」標 `@wip`(待人員同步);`notification` 的 AD 群組收件人改為「登入過的成員」、死信告警改為 `alert: true` 日誌,新增「查無收件人記為 skipped」「測試區改寄測試信箱」場景。E2E 改寫為對測試區執行另見下一筆
- 檔案:`AGENT.md`、`README.md`、`.gitignore`、`bff/.env.example`、`bff/Dockerfile.dockerignore`、`bff/package.json`、`deploy/docker-compose.yml`、`nginx/allowlists/dev/`(刪除)、`docs/archive/COMPANY-ENV-PLAN.md`、`docs/ENDPOINT-AGENT-GUIDE.md`、`docs/IMPL-PLAN.md`、`docs/PROJECT-MAP.md`、`docs/TECH-STACK.md`、`docs/Gherkin/`(6 個 feature)
- 驗證:18 個 feature 以 `@cucumber/gherkin`(zh-TW)解析通過;除修正紀錄與 E2E 程式外,repo 內已無 `deploy/dev`、`tools/`、`up.sh`、家中環境字樣

## 2026-10-01 角色指派規則、部門樹、權限分類、應用登記與 me.apps(P2-3a)
- 工作項目:P2-3a
- 內容:① migration `20261001043228_rbac_rules_apps`:`gw.role_rule`、`gw.department`、`gw.app`,`gw.permission` 新增 `kind`(預設 `api`)/ `parent_code` / `sort`;`gw.app.permission_code` 不建 FK(DATABASE 原寫 FK,改由 CLI 檢查,已更新文件)。② **權限計算**重構為 `loadUserFacts` → `resolveRoles`(employee、AD 群組、公司、**指派規則**、個別指派,回傳命中來源)→ `permissionsOf` → `appsOf`,登入 / `me` 與權限試算共用;規則比對為純函式 `rbac/rules.ts`(同規則 AND、多規則 OR、部門含下層、公司與部門以同一筆所屬關係比對、空規則不符合、部門樹防循環)。③ `/api/auth/me` 新增 `apps`(啟用中且具備 app 權限,依 `sort`)。④ `x-permissions` / CLI `apply` 的 `permissions:` 支援 `kind` / `parent` / `sort`(格式錯誤列為匯入錯誤;既有權限只更新有宣告的欄位,名稱不覆寫);CLI `apply` 新增 `apps:`(並把其權限改為 `kind = app`)。⑤ 管理 API `modules/admin/rbac.ts`(API Key 或登入者,`gw.admin.rbac.read` / `.write`):權限清單與樹(`?tree=1&app=`)、角色清單、角色權限 GET / PUT(`gw-super-admin` 不開放)、指派規則 GET / POST / PATCH / DELETE(至少一個條件、部門代碼須存在於部門樹或人事資料)、部門樹(含人數)、應用、權限試算;寫入同一交易記 `gw.audit_log`(actor 為實際操作人)並遞增全體 `perm_version`,提交後清 pv 快取。`bumpAllPermVersions` 由 CLI 移到 `rbac/permission.ts` 共用。⑥ **部門樹同步**(需求方要求本次一起做):BPM 目前只有 `vw_gn_employee`,新增 DBA 腳本 `db/dba/03-bpm-department.sql`(`vw_gn_department`,需以 sa 建立並知會 BPM 負責人)、`bpmDepartment` 唯讀定義、`rbac/department-sync.ts`(upsert、BPM 已無者停用、樹結構變更才遞增 pv、0 筆或停用超過 10% 時中止)、CLI `dept:sync [--force]`、worker 佇列 `employee-sync` 每小時排程。⑦ Gherkin `role-rules.feature`、`apps.feature` 移除 `@wip`;`role-rules` 的「PUT …/rules 移除規則」與 PRD §8.7(GET/POST/PATCH/DELETE)不一致,改為依 PRD 的 DELETE
- 檔案:`bff/src/db/schema/identity.ts`、`db/migrations/20261001043228_rbac_rules_apps/`(新增)、`bff/src/modules/rbac/rules.ts`(新增)、`bff/src/modules/rbac/department-sync.ts`(新增)、`bff/src/modules/rbac/permission.ts`、`bff/src/modules/admin/rbac.ts`(新增)、`bff/src/modules/admin/route-import.ts`、`bff/src/modules/auth/identity.ts`、`bff/src/cli/openapi.ts`、`bff/src/cli/index.ts`、`bff/src/db/external/bpm.ts`、`bff/src/db/external/index.ts`、`bff/src/plugins/queues.ts`、`bff/src/worker.ts`、`bff/src/app.ts`、`db/dba/03-bpm-department.sql`(新增)、`bff/test/unit/rbac-rules.test.ts`(新增)、`bff/test/unit/openapi.test.ts`、`docs/DATABASE.md`、`docs/PRD.md`、`docs/BACKEND-GUIDE.md`、`docs/IMPL-PLAN.md`、`docs/Gherkin/rbac/role-rules.feature`、`docs/Gherkin/auth/apps.feature`、`docs/Gherkin/README.md`、`docs/PROJECT-MAP.md`
- 驗證:`npm run db:check-2012` 通過(4 個檔案);**migration 已以 `npm run db:migrate` 套用至公司 SQL Server 2012 `giganexus_gw_test`**(3 張表建立、`gw.permission.kind` 預設值填入既有列)。`typecheck`、`lint`、`prettier --check` 通過;`npm test` 111 項通過(新增規則比對 13 項、`x-permissions` kind 6 項)。本機 BFF + worker 以暫時 API Key 呼叫管理 API 17 項通過:應用清單依 sort、`?tree=1&app=portal` 以 `portal.app.access`(kind app)為根、角色清單、角色權限、空規則 400、不存在部門 400、新增規則(S1800、職級 8)→ 試算 S112009 命中(`sources: ["rule"]`)、職級 7 不命中 → PATCH 後命中、`gw-super-admin` PUT 403、不存在權限 400、DELETE 204、部門樹(空);以假本機帳號登入後 `/api/auth/me` 的 `apps` 為 `portal`;`gw.audit_log` actor 為 `client:e2e-rbac`。測試資料(假帳號、測試角色、API Key)已清除;CLI `apply` 已在 `giganexus_gw_test` 登記 `portal`(sort 10)、`it`(sort 20)兩個應用。**部門同步未實際執行**:BPM 尚無 `vw_gn_department`(CLI 回「請 DBA 執行 03-bpm-department.sql」、worker 記錄失敗),view 建立後執行 `npm run gw -- dept:sync` 驗證。**giga-Portal 需配合**:入口網權限目前都沒有 `parent`,權限樹 `portal.app.access` 下沒有子節點,需在其 `x-permissions` / rbac 設定補 `kind` / `parent` / `sort`。`npm run db:generate` 在公司 Windows 開發機因 repo 路徑含中文而找不到 schema(`drizzle.config.ts` 以絕對路徑給 glob),本次以相對路徑的暫時設定產生,未修改設定檔

## 2026-10-01 通知(W3-5.8)、自行註冊(W3-5.8a)、忘記 / 重設密碼(W3-5.8b)
- 工作項目:W3-5.8、W3-5.8a、W3-5.8b、W3-5.9(推播)
- 內容:① **通知**:`POST /api/notify/send`(X-Api-Key 或登入者,權限 `notify.message.send`,seed 新增此權限;X-Api-Key 且無登入 Cookie 的請求不檢查 CSRF)→ 範本(`{{變數}}` 子集,Email 內文變數自動跳脫,不引入 Handlebars)→ 收件人展開(工號、AD 群組比對 `gw.user.ad_groups`、外部 Email)為「每人 × 每通道」一筆 `gw.notify_log`;查無 / 停用 / 沒有 Email 記為 `skipped`(DATABASE 新增此狀態)→ BullMQ `notify`(attempts 6、指數退避 5 秒起、priority)→ worker:Email 以 nodemailer 經公司 SMTP 中繼 `10.10.130.69:25`,站內通知寫 `gw.notify_message` 並 `PUBLISH gw:notify:user:{id}`(既有 `/ws/notify` 轉送);每次失敗 `failed` + `retry_count`,用盡 `dead` + `alert: true` error log。`idempotencyKey` 24 小時去重(`gw:idem:notify:{key}`)。**非 prod 一律改寄 `MAIL_REDIRECT_TO`**,設 `MAIL_HOST` 卻缺此值時啟動失敗(DEPLOYMENT §5.1)。CLI `apply` 新增 `notifyTemplates:`;BACKEND-GUIDE §7.7。② **自行註冊** `POST /api/auth/register { employeeNo, name, hireDate?, password? }`(`local-account.ts`):AD 任一網域有帳號 / 已註冊 / 離職 / 姓名不符 / 到職日不符 → `REGISTRATION_NOT_ALLOWED`;有 Email → 驗證連結 30 分鐘(只寄 LOS / BPM 登記的 Email,自填欄位移除)202 `VERIFICATION_SENT`;無 Email → 比對 LOS `JobDate` 後以同一請求的 `password` 直接啟用(`self_jobdate`)並通知主管(LOS `BossEMail`,其次主管的 `gw.user.email`);查無 → `pending_approval` 202 `REGISTRATION_PENDING_APPROVAL`,IT 以新 CLI `local:approve` 核准產生 72 小時啟用連結。AD 或 BPM + LOS 都無法查詢時回 500,不放行。限流 `gw:reg:ip`(10 / 小時)、`gw:reg:emp`(3 / 小時)與忘記密碼共用。③ **忘記 / 重設密碼**:`/password/forgot` 一律回 202 同一訊息(含 AD 提示),只對 `active` / `locked` 且有 Email 的本機帳號寄 30 分鐘連結;`/password/reset` 檢查政策與前 3 次、解除鎖定、撤銷所有 Refresh Token 家族;IT 重設以新 CLI `local:reset`(臨時密碼只顯示一次、`must_change_password`)。系統範本 `AUTH_REGISTER_VERIFY`、`AUTH_REGISTER_MANAGER_NOTICE`、`AUTH_PASSWORD_RESET` 由 seed 建立(只新增)。連結網址取 `PUBLIC_BASE_URL`(compose 由 `GW_PUBLIC_HOST` 帶入)。`session.ts` 抽出 `revokeUserSessions` 供 CLI 共用(行為不變)
- 檔案:`bff/src/modules/notify/plugin.ts`、`routes.ts`、`send.ts`、`template.ts`(新增)、`bff/src/workers/notify.worker.ts`(新增)、`bff/src/modules/auth/local-account.ts`(新增)、`bff/src/modules/auth/routes.ts`、`bff/src/modules/auth/plugin.ts`、`bff/src/modules/auth/session.ts`、`bff/src/plugins/queues.ts`、`bff/src/worker.ts`、`bff/src/app.ts`、`bff/src/config.ts`、`bff/src/errors.ts`、`bff/src/cli/index.ts`、`bff/src/db/seed.ts`、`db/seed/data.mts`、`bff/.env.example`、`bff/test/unit/notify-template.test.ts`(新增)、`deploy/docker-compose.yml`、`deploy/test.env.example`、`deploy/prod.env.example`、`docs/PRD.md`、`docs/DATABASE.md`、`docs/BACKEND-GUIDE.md`、`docs/DEPLOYMENT.md`、`docs/IMPL-PLAN.md`、`docs/archive/COMPANY-ENV-PLAN.md`、`docs/archive/TEST-DEPLOY-RUNBOOK.md`、`docs/Gherkin/auth/self-registration.feature`、`docs/Gherkin/auth/password-reset.feature`、`docs/PROJECT-MAP.md`
- 驗證:`typecheck`、`lint`、`prettier --check` 通過;`npm test` 92 項通過(新增範本、通道、Email 改寄設定 7 項)。公司開發機以 `.env`(`giganexus_gw_test`)+ 本機 Redis + 公司 SMTP 啟動 BFF 與 worker,腳本直接呼叫 BFF(未經 Nginx):**通知** 6 項符合(202 入列、同鍵 200 `DUPLICATE_REQUEST`、`line` 400、範本不存在 400、API Key 無權限 403、外部 Email 改寄);無 API Key 且無 Cookie 回 403 `CSRF_INVALID`(既有全域 CSRF 先於處理程序,與其他 `/api/*` POST 一致,非 401)。SMTP 實際寄出 3 封以上到 harryjiang@gigasolar.com.tw(`provider_msg_id` 有值,待本人確認收信);站內通知寫入並收到 Redis 推播;SMTP 改指向關閉的 port:第 1 次失敗後換正常 worker → `sent`、`retry_count` 1;持續失敗 → 5 次重試後 `dead`、`retry_count` 5、`alert: true` log。**註冊 / 重設** 以假工號 `V999901`(LOS / BPM 查無)21 項:AD 帳號 S112009 → 403;查無 → 202 待審核、狀態 `pending_approval`、再申請 403、不可登入;`local:approve` → 啟用、連結再用 `TOKEN_USED`、本機登入;忘記密碼(有帳號 / 查無 / AD)三者回應相同、查無者不寄信、重設信 `sent`;重設用舊密碼 `PASSWORD_REUSED`、重設成功、舊 Refresh Token 401 `REFRESH_TOKEN_INVALID`、連結再用 `TOKEN_USED`、新密碼登入;`local:reset` 後登入 `PASSWORD_CHANGE_REQUIRED`;第 11 次請求 429。**未驗證**:LOS / BPM 有資料的真實員工(Email 驗證連結、到職日直接啟用、姓名 / 到職日不符、離職)— 需真實的無網域員工資料,未以真實員工測試;E2E(經 Nginx)未撰寫,家中環境需加模擬 SMTP 後補。**giga-Portal 需配合**:註冊頁沒有 Email 的同仁要一併送出 `password`(目前只送 `hireDate`),依 AGENT.md §10.5 整理給入口網負責人,未修改該 repo

## 2026-10-01 Webhook 驗簽(W3-5.10)與 worker 行程
- 工作項目:W3-5.10
- 內容:新增 `POST /webhook/{source}`(PRD §8.6):依 `gw.webhook_endpoint` 驗 HMAC-SHA256 簽章(需求方決定由 Gateway 定義格式:`X-Gw-Timestamp`、`X-Gw-Signature: sha256=hex(HMAC(密鑰, ts + "." + 原始 body))`、`Idempotency-Key`,BACKEND-GUIDE v0.5 §7.6)→ 時間戳 ±5 分鐘 → Redis 去重 24 小時(`gw:idem:webhook:{source}:{key}`,重送回 200 `DUPLICATE_REQUEST`)→ 每次請求都寫 `gw.webhook_log`(含拒絕原因)→ BullMQ `webhook` 佇列(5 次指數退避)→ 立即回 200。驗簽需原始 body,模組內以 Buffer 接收不解析 JSON;密鑰檔 `WEBHOOK_SECRETS_DIR/<secret_ref>`(容器內 `/run/secrets/gw/webhook/`),讀不到、Redis 或入列失敗時回 500 並釋放去重鍵讓來源重送,不略過驗簽。新增 **worker 行程**(`src/worker.ts`,compose 服務 `worker`、CI 部署 bff-2 之後更新),`workers/webhook.worker.ts` 依 `dispatch_target` 選處理程序後寫 `processed_at`。**BPM 事件格式未定義(需求方決定先不做)**:目前沒有處理程序,事件只記錄(`error_message` = `尚無處理程序:bpm`),Gherkin 該場景標 `@wip`。CLI `apply` 新增 `webhooks:`。錯誤代碼 `WEBHOOK_*` 已在 PRD §8.1.1,補進 `errors.ts`。新增相依 `bullmq`、`nodemailer`(TECH-STACK 已列;nodemailer 供 W3-5.8)
- 檔案:`bff/src/modules/webhook/routes.ts`、`bff/src/modules/webhook/signature.ts`(新增)、`bff/src/plugins/queues.ts`(新增)、`bff/src/worker.ts`(新增)、`bff/src/workers/webhook.worker.ts`(新增)、`bff/src/app.ts`、`bff/src/config.ts`、`bff/src/errors.ts`、`bff/src/cli/index.ts`、`bff/package.json`、`bff/.env.example`、`bff/Dockerfile`、`bff/test/unit/webhook-signature.test.ts`(新增)、`bff/test/e2e/11-webhook.test.ts`(新增)、`bff/test/e2e/01-nginx-entry.test.ts`、`deploy/docker-compose.yml`、`.gitlab-ci.yml`、`docs/BACKEND-GUIDE.md`、`docs/DATABASE.md`、`docs/DEPLOYMENT.md`、`docs/IMPL-PLAN.md`、`docs/Gherkin/webhook/webhook.feature`、`docs/PROJECT-MAP.md`
- 驗證:`npm run typecheck`、`lint`、`prettier --check` 通過;`npm test` 85 項通過(新增簽章 16 項)。公司開發機以 `.env`(`giganexus_gw_test`,與測試區共用)+ 本機 Redis 啟動 BFF 與 worker,CLI `apply` 建立 `bpm` 端點後以腳本直接呼叫 BFF(未經 Nginx):合法 200、同鍵重送 200 `DUPLICATE_REQUEST`、錯誤簽章 401、時間戳 -4 分 200 / -6 分 401 / +6 分 401、缺 `Idempotency-Key` 400、`/webhook/line` 404,8 項皆符合;`gw.webhook_log` 7 筆的 `verified` / `status_code` 正確,入列的 2 筆由 worker 寫入 `processed_at`。**E2E `11-webhook`(經 Nginx、模擬 BPM 主機)未執行**:公司開發機沒有本機完整環境;家中環境執行前需在 `deploy/dev/up.sh` 產生 `secrets/webhook/bpm` 並在本機 compose 加 worker。測試區尚未部署:需本人在主機 2 放 `secrets/webhook/bpm`,並於 `allowlists/test/webhook-bpm.conf` 填 BPM 主機 IP(主機 2 來源 IP 遺失問題見 DEPLOYMENT §6.1)

## 2026-10-01 文件對齊甘特圖:Agent 改 Rust + WebSocket、時程以甘特圖為準(PRD v0.9,只改文件)
- 內容:需求方決定 ① 端點 Agent 全面改為 **Rust + WebSocket**(RustIt;2026-09-29 甘特圖已刪除 W3-3 gRPC):PRD §2–§5、§7.6、§15 與 ARCHITECTURE、TECH-STACK、BACKEND-GUIDE(51241 改登記 `endpoint-agent`)、Gherkin `agent-mtls.feature` 改為 mTLS + HTTPS / WebSocket;`ENDPOINT-AGENT-GUIDE.md` 改寫為 v0.3(Endpoint Server = RustIt Axum、Rust Agent / Watchdog、JSON 訊息信封、`rustls-cng` 取用不可匯出私鑰);AGENT.md §10.2 以 `RustIt` 取代 `giga-endpoint`、`giga-agent-watchdog`。② **時程以 NexusPlan 甘特圖為準**:PRD §13、IMPL-PLAN §2 改為狀態表(M0 實質 Go、M1 完成、測試區 M2 2026-09-30 完成、正式區 2026-12),移除各節日期。③ 主機現況:主機 2 已用 WSL2 Docker Engine,主機 3 目前 Docker Desktop、2026-12 改 Docker Engine(DEPLOYMENT §1、§6、§6.1 主機 2 來源 IP 實測遺失、PRD Q25 / Q26、IMPL-PLAN P-11 / P-17)。④ PRD 版本號整理(檔頭、狀態、頁尾一致,修訂紀錄依版本排序)。
- 檔案:`docs/PRD.md`、`docs/IMPL-PLAN.md`、`docs/ENDPOINT-AGENT-GUIDE.md`、`docs/ARCHITECTURE.md`、`docs/TECH-STACK.md`、`docs/BACKEND-GUIDE.md`、`docs/DEPLOYMENT.md`、`docs/DATABASE.md`、`docs/archive/COMPANY-ENV-PLAN.md`、`docs/archive/TEST-DEPLOY-RUNBOOK.md`、`docs/PROJECT-MAP.md`、`docs/Gherkin/README.md`、`docs/Gherkin/gateway/agent-mtls.feature`、`AGENT.md`、`README.md`
- 驗證:測試區 `https://giganexus-test.gigasolar.com.tw` `/healthz` 200、`/api/auth/me` 401(2026-10-01)。**未改程式**:`nginx/conf.d/agent.conf`、E2E `06-websocket-agent`、`tools/mock-upstream/endpoint.js`、`ENDPOINT_GRPC_UPSTREAM` 仍為 gRPC 版,待 W6-1 訊息協定定版後改寫(ENDPOINT-AGENT-GUIDE §10 G0)

## 2026-09-29 GitLab 與 GitLab Runner 架設手冊(只改文件)
- 內容:需求方開始架設主機 1(Ubuntu,已裝 Docker)與主機 2(Windows)。新增 `docs/archive/GITLAB-SETUP.md`:SSH 金鑰準備、主機 1 以 Docker Compose 安裝 GitLab CE(HTTP、Registry `:5050`、Git SSH `:2222`、資料在 `/srv/gitlab`、備份)、主機 2 以 shell executor + Git Bash 安裝 Runner(`windows-runner`,Windows 服務)、推送專案與第一條 Pipeline 預期調整項目、驗收清單。涉及密碼與 Token 的步驟標示由需求方執行。`COMPANY-ENV-PLAN.md`、`PROJECT-MAP.md` 加上連結。
- 檔案:`docs/archive/GITLAB-SETUP.md`(新增)、`docs/archive/COMPANY-ENV-PLAN.md`、`docs/PROJECT-MAP.md`
- 驗證:主機 1(10.10.130.123,Ubuntu 22.04,4 核 / 7.8 GB)已依 §2.1、§2.3 以 `gitlab/gitlab-ce:19.4.1-ce.0` 啟動,約 90 秒後 `/users/sign_in` 回 200(開發機亦可連線)、Registry `/v2/` 回 401(需認證,正常),啟動後記憶體使用約 4.5 GB。之後需求方要求重建(舊資料改名保留為 `/srv/gitlab/*.old-20260929-1439`),重建後預設分支改 `main`、建立 `giganexus` 下 `giga-api-gateway-bff`、`giga-Portal`、`GigaItApp`、`RustIt` 專案,四個 repo 與工作區文件專案 `giganexusai` 以 `S112009`(claude-ops 金鑰,經 `:2222`)推送,`git ls-remote` 與本機 commit 一致(推送加 `-o ci.skip`,尚無 Runner);§2.5 備份:`backup_keep_time` 7 天、crontab 02:00 資料 / 02:30 設定檔,手動執行一次成功。自行註冊依需求方決定維持開啟;§2.2 防火牆未確認。主機 2(10.10.130.124,Windows 10 專業版 19045,VMware VM,2 核 / 12 GB)需求方決定**不用 Docker Desktop**,§3 改為 WSL2 內的 Docker Engine + Linux 版 Runner;目前巢狀虛擬化未開啟、Docker / Git / Node 皆未安裝,§3 尚未執行

## 2026-09-26 公司測試區手動架設手冊與臨時憑證腳本
- 內容:公司 GitLab / CI / Registry 與 AD CS 憑證尚未就緒,需求方要求先以架設為主。新增 `docs/archive/TEST-DEPLOY-RUNBOOK.md`:在主機 2 以 Git Bash 手動架設 Gateway(主機上 `docker build` 映像、`REGISTRY=giganexus` 本機 tag)→ 員工入口網(`/`、`/login`,沒有它無法登入)→ IT 管理系統,含前置條件、機密檔與 `ldap-domains.json` 格式(原本參照不在版控的 `deploy/dev/config/`)、驗收與常見狀況。新增 `deploy/gen-temp-pki.sh`:產生臨時根 CA、SAN 含主機 IP 的伺服器憑證、臨時 Agent CA 與 CRL(Nginx `:9443` 需要檔案才能啟動)、JWT 金鑰;不覆寫既有檔案。`COMPANY-ENV-PLAN.md` 補 09-26 狀態(giga-Portal 為唯一登入頁、部署順序)、ldap 格式與臨時憑證指向手冊、§6 demo API 決策(測試區保留、正式區關閉);`DEPLOYMENT.md` PRD 版本改 v0.7 並指向手冊。
- 檔案:`docs/archive/TEST-DEPLOY-RUNBOOK.md`(新增)、`deploy/gen-temp-pki.sh`(新增)、`docs/archive/COMPANY-ENV-PLAN.md`、`docs/DEPLOYMENT.md`、`docs/PROJECT-MAP.md`
- 驗證:`gen-temp-pki.sh` 以 `alpine:3.20` 執行產生憑證,`openssl verify` 通過、SAN 含指定 IP;以目前 `nginx/` 建置的映像掛載臨時 `pki/` 執行 `nginx -t`(`GW_ENV=test`)通過。`docker compose --env-file <假 test.env> -f docker-compose.yml -f docker-compose.test.yml --profile tools config` 解析正確(`giganexus/gateway/bff:<tag>`)。手冊步驟未在 Windows 主機實際執行(Git Bash 路徑處理 `pwd -W`、`MSYS_NO_PATHCONV` 依 Git for Windows 行為撰寫)。

## 2026-09-26 專案登記狀態更新:giga-Portal M1、GigaItApp 應用切換(只改文件)
- 內容:`AGENT.md` §10.2 專案登記對齊兄弟專案現況:giga-Portal 前端已建立並發佈到本機 Nginx `/`(取代範例入口網的 `current`,範例的 `releases/dev` 保留可回滾);GigaItApp 頂列已有應用切換。本 repo 程式與設定皆未修改;入口網的本機權限代碼改存於 `../giga-Portal/deploy/gateway-dev-rbac.yaml`(本 repo `deploy/dev/` 不納入版控)。待 Gateway 決定:應用層守衛導回入口網的提示參數,giga-Portal 提議 `/?denied=<應用代碼>`(見 `../giga-Portal/docs/API.md` §2.1),尚未寫入 FRONTEND-GUIDE §7.4。
- 檔案:`AGENT.md`
- 驗證:文件

## 2026-09-26 規格 v0.7:員工入口網(giga-Portal)、依部門與職位指派角色、應用切換
- 內容:**只改規格,尚未實作**(工作項目 P2-3a)。需求方決定員工入口網與 GigaItApp 都用單一入口、畫面權限以 BFF 為唯一來源並由 GigaItApp 設定,職位以職級為主、部門含下層。PRD v0.7(文件版本原停在 v0.5,一併更正):§7.2.1 `/` 由 giga-Portal 發佈(含 `/login` 等)、`/it/` 規劃改單一入口與 `/api/it/*` 經 BFF;§8.2.4 `/api/auth/me` 回傳 `apps`;§8.3.1 角色來源新增指派規則(公司 / 部門含下層 / 職級 / 職稱,AND / OR);新增 §8.3.2 權限分類 `kind`(app / menu / tab / button / api,按鈕 = API 權限)、§8.3.3 應用登記與應用切換;§8.7 新增指派規則、部門樹、應用、權限試算 API,GigaItApp 改以使用者身分呼叫;Q28(已決定)、Q29(職級比較方式)。DATABASE §3.2 新增 `gw.role_rule`、`gw.department`、`gw.app`,`gw.permission` 新增 `kind` / `parent_code` / `sort`,人員同步加入部門樹與職級變更遞增 `pv`。BACKEND-GUIDE v0.4:`x-permissions` 擴充、登記 `portal-api` 51271、`itapp-api` 規劃改經 BFF。FRONTEND-GUIDE v0.2:`me.apps`、§7.4 應用切換與應用層守衛、§7.5 選單 / Tab / 按鈕。IMPL-PLAN 新增 P2-3a;Gherkin 新增 `rbac/role-rules.feature`、`auth/apps.feature`(`@wip`)。AGENT.md §10.1–§10.3 登記 `giga-Portal`,Go Endpoint Server 的資料夾更正為 `giga-endpoint`。
- 檔案:`AGENT.md`、`docs/PRD.md`、`docs/DATABASE.md`、`docs/BACKEND-GUIDE.md`、`docs/FRONTEND-GUIDE.md`、`docs/IMPL-PLAN.md`、`docs/Gherkin/README.md`、`docs/Gherkin/rbac/role-rules.feature`、`docs/Gherkin/auth/apps.feature`
- 驗證:文件;新增 feature 以 `@cucumber/gherkin`(zh-TW)解析通過。migration、BFF 程式、CLI `apps:` 皆未實作

## 2026-09-26 自動註冊自動寫入開發專案;樣本複製後先請工程師命名
- 內容:開發專案改以 `package.json` 的 `"gateway": { "project": "<repo 資料夾名稱>" }` 為唯一來源。Node SDK 0.2.0:`loadGatewayEnv` 讀取 `gateway.project`(新增 `readProject`,缺少或格式錯誤時啟動失敗,**不相容變更**,既有服務升級 SDK 時需補上此欄位)、`autoRegister` 送出前以 `withProject` 自動寫入 `x-gateway.project`(OpenAPI 已手寫且不一致時拒絕)。後端樣本:`package.json` 新增 `gateway.project`、`src/openapi.ts` 移除 `PROJECT` 常數改由設定帶入(`/openapi.json` 也含開發專案,CLI 匯入同樣帶得到)、`src/config.ts` 在 test / prod 仍為樣本值 `node-backend` 時啟動失敗;樣本 `AGENT.md` 新增 §0「複製樣本後的第一步:請工程師命名專案(AI 必須先問)」、README 同步。AGENT.md §10.6、BACKEND-GUIDE §6.1 / §7.5、ENDPOINT-AGENT-GUIDE §8(Go 自行註冊時須帶 `x-gateway.project: giga-endpoint`)同步更新。GigaItApp(`/it/api` 不經 BFF 路由表)、giga-agent-watchdog(不呼叫 BFF HTTP API)沒有自動註冊,未修改;giga-endpoint 尚未實作註冊,未修改。
- 檔案:`sdk/node/src/env.ts`、`sdk/node/src/register.ts`、`sdk/node/src/index.ts`、`sdk/node/package.json`、`samples/node-backend/package.json`、`samples/node-backend/src/config.ts`、`samples/node-backend/src/openapi.ts`、`samples/node-backend/src/app.ts`、`samples/node-backend/test/app.test.ts`、`samples/node-backend/AGENT.md`、`samples/node-backend/README.md`、`AGENT.md`、`docs/BACKEND-GUIDE.md`、`docs/ENDPOINT-AGENT-GUIDE.md`
- 驗證:SDK `tsc --noEmit`、建置通過;樣本 `typecheck` 通過、`npm test` 13 項通過(新增 4 項:讀取 package.json、缺少 / 格式錯誤時啟動失敗、test / prod 沿用樣本值時啟動失敗、以模擬 Gateway 確認註冊內容含 `x-gateway.project` 且手寫不一致時拒絕)。TestGigaAPP 仍使用 vendor 的 SDK 0.1.0,未升級(非本 repo 負責範圍)

## 2026-09-26 上游新增「開發專案」(gw.upstream.project)
- 內容：GigaItApp 的 API 路由頁需要顯示每條路由由哪個下游專案開發,BFF 原本只有 `upstream`(服務代碼)與 `owner`(負責人)。`gw.upstream` 新增 `project VARCHAR(100) NULL`(repo 資料夾名稱,AGENT.md §10.2),migration `20260926011642_upstream_project`。OpenAPI 根層新增選用的 `x-gateway.project`(英數與 `. _ -`,100 字內,格式錯誤列為 `IMPORT_HAS_ERRORS`),匯入 / 自動註冊時寫入上游,未提供時保留既有值;CLI `apply` 的 `upstreams[].project` 同樣可設定。`GET /api/admin/routes/catalog` 回傳 `project`,關鍵字也比對開發專案。`project` 不進路由快照(發佈差異 `upstreamsChanged` 不受影響)。Node SDK `CatalogRoute.project`、`gw-lookup` 顯示「專案」;後端樣本 `src/openapi.ts` 新增 `PROJECT`。PRD v0.6(§8.4.4、§8.7)、DATABASE.md、BACKEND-GUIDE.md v0.3(§6.1、§7.5)、COMPANY-ENV-PLAN、Gherkin `service-registration.feature`(新增 2 個場景)同步更新。GigaItApp 端見該 repo 紀錄。
- 檔案：`bff/src/db/schema/api.ts`、`db/migrations/20260926011642_upstream_project/`、`bff/src/cli/openapi.ts`、`bff/src/cli/index.ts`、`bff/src/modules/admin/route-import.ts`、`bff/src/modules/admin/registration.ts`、`bff/test/unit/openapi.test.ts`、`bff/test/e2e/10-service-registration.test.ts`、`sdk/node/src/client.ts`、`sdk/node/src/lookup-cli.ts`、`samples/node-backend/src/openapi.ts`、`samples/node-backend/test/app.test.ts`、`samples/node-backend/AGENT.md`、`docs/PRD.md`、`docs/DATABASE.md`、`docs/BACKEND-GUIDE.md`、`docs/archive/COMPANY-ENV-PLAN.md`、`docs/Gherkin/router/service-registration.feature`;本機環境(不進版控):`tools/mock-upstream/services.js`(4 個模擬服務 `project: giga-api-gateway-bff`)、`deploy/dev/config/gateway-base.yaml`(`endpoint-api` → `giga-endpoint`)
- 驗證：`npm run db:check-2012` 通過(3 個檔案);`npm test` 69 項、E2E `09-admin-onboarding` + `10-service-registration` 16 項通過(新增:catalog 回傳與比對 `project`、格式錯誤整批拒絕);`typecheck`、`lint`、`prettier --check` 通過;樣本 `npm test` 9 項通過。以 `deploy/dev` 重建映像並執行 `gw-setup`(未重新發佈 SPA),migration 已套用、發佈 v40 的 `upstreamsChanged` 為 false。**未在 SQL Server 2012 實際套用**(同 COMPANY-ENV-PLAN 的 migration 項目)。`dms-api` 由 TestGigaAPP 註冊,該 repo 未加 `x-gateway.project`(非本次負責範圍,不修改),目前顯示為未登記

## 2026-09-26 專案地圖與核心設計原則
- 內容：AGENT.md 新增 §10.7(所有專案共用):每個 repo 都要有 `docs/PROJECT-MAP.md`,**開發新功能後在同一個變更內更新**(內容:定位、目錄職責、分層、主要流程、「要改什麼看哪裡」、測試地圖、已知差異);核心設計原則(職責分離、原始碼固定根目錄、集中測試管理)依語言分類落實(TypeScript / Node.js、Vue、Go、C#、Rust、Nginx 與腳本),語言慣例優先(例:Go 不用 `src/`、`_test.go` 與程式同目錄),既有程式不為符合原則大規模搬移。§7 參考文件、§5 慣例、§9 修正紀錄、§10.6 新專案 AGENT.md 必備項目同步加入專案地圖。新增本 repo 的 `docs/PROJECT-MAP.md`。GigaItApp、giga-agent-watchdog、giga-endpoint 的地圖見各 repo 紀錄。
- 檔案：`AGENT.md`、`docs/PROJECT-MAP.md`
- 驗證：文件;地圖目錄與 `git ls-files` 對照

## 2026-09-25 多專案工作區規則;端點 API 本機打通
- 內容：AGENT.md 新增 §10「多專案工作區」:Gateway、GigaItApp、Go Endpoint Server、其他系統的 repo 放在同一層目錄,以 `../<資料夾>/` 相對路徑互相參照;專案登記表、相依關係、**用 BFF 路由表找 API**(lookup CLI / `GET /api/admin/routes/catalog`,不直接讀對方程式碼或連對方主機)、跨 repo 修改規則、新專案 AGENT.md 必備內容;後端樣本 AGENT.md 加上指向 §10。本機環境打通 IT 頁面取得 Agent 基本資料:模擬 Endpoint Server 記錄經 :9443 連線的 Agent 並提供 `GET /v1/devices`,dev 設定新增權限 `endpoint.device.read`(角色 it-endpoint)與路由 `endpoint.device.list`(`GET /api/endpoint/devices`);E2E 新增 2 項。GigaItApp 端的修改見該 repo 的紀錄。
- 檔案：`AGENT.md`、`samples/node-backend/AGENT.md`、`bff/test/e2e/06-websocket-agent.test.ts`;`tools/mock-upstream/endpoint.js`、`deploy/dev/config/gateway-base.yaml`、`deploy/dev/config/gateway-routes.yaml`(本機環境,不進版控)
- 驗證：重建 mock-upstream 映像並重跑 gw-setup(發佈);`06-websocket-agent` 22 項通過(S100001 取得 PC-001 且在線、S112009 403);`lookup-cli.js` 可由上一層相對路徑執行;以登入者呼叫 `/api/admin/routes/catalog?q=endpoint` 查得 `endpoint.device.list`(published)

## 2026-09-25 端點管理以 BFF 為準;指令派送設計
- 內容：決定 IT 管理系統(GigaItApp)的端點管理功能以 **BFF 權限為準**(PRD Q27、ARCHITECTURE D9):IT 前端經 `/api/endpoint/*` → BFF → Go Endpoint Server,itapp-api(Node.js)只負責 IT 應用的選單、Tab、按鈕顯示權限,不轉送端點 API;Go 與 Node.js 兩個後端並行。ENDPOINT-AGENT-GUIDE 新增 §8(v0.2):分工、權限代碼 `endpoint.device.read` / `endpoint.command.basic` / `endpoint.command.admin`(依風險拆路徑,BFF 一條路由只檢查一個權限)、API 草案、指令類型、指令狀態與派送規則(先寫入再推送、有效期限、至少送達一次 + `commandId` 去重、結果先輪詢)、Agent 串流訊息草案、稽核欄位、GigaItApp 前端規則(web-kit、Gateway 登入者與 itapp 登入者同一工號、按鈕顯示取兩邊權限交集);新增待決事項 E6(資料範圍)、E7(指令類型)。原 §8–§10 順延為 §9–§11。
- 檔案：`docs/ENDPOINT-AGENT-GUIDE.md`、`docs/PRD.md`、`docs/ARCHITECTURE.md`、`AGENT.md`
- 驗證：文件變更,未修改程式;GigaItApp 專案(`../GigaItApp`)的文件與前端尚未依此調整

## 2026-09-25 Go Endpoint Server 與端點 Agent 開發手冊
- 工作項目：W3-3(通道);W6 開發規範
- 內容：新增 `docs/ENDPOINT-AGENT-GUIDE.md`:`:9443` 通道規格(轉送標頭、逾時、串流數上限、被拒時的 gRPC 狀態碼)、裝置憑證(網域電腦自動註冊、非網域電腦 `certreq` 流程、以完整 DN 識別裝置)、Go Endpoint Server 與 Go Agent 規範(應用層心跳、撤銷、訊息大小、proto 相容性)。新增 **C# Watchdog** 通道設計:與 Agent 以具名管道 gRPC 溝通(ACL 限 SYSTEM / Administrators、比對伺服端 PID),並以同一張電腦憑證經 `:9443` 自行上報(`giganexus.watchdog.v1`,Nginx 不需調整);建議的升級流程。列出 Gateway 未完成項目(CRL 更新、來源 IP、壓測)與待決事項 E1–E5。PRD §7.6、ARCHITECTURE T8、BACKEND-GUIDE、AGENT.md、README 加上連結。
- 檔案：`docs/ENDPOINT-AGENT-GUIDE.md`、`docs/PRD.md`、`docs/ARCHITECTURE.md`、`docs/BACKEND-GUIDE.md`、`AGENT.md`、`README.md`
- 驗證：§5、§6 的 Go 寫法已經本機 Nginx 實測(見後端修改紀錄同日項目);C# 與 Windows 憑證存放區的寫法未實測(本機無 .NET / Windows),文件內已標示

## 2026-09-25 IT 管理系統(GigaItApp)取代範例 IT 頁面
- 內容：`/it/` 改由獨立專案 GigaItApp 提供:自有登入(不共用單一入口)、職級 × 部門按鈕權限、儀表板、BFF 服務 / 路由 / 發佈版本與 BFF 角色權限的視覺化與設定(BFF 尚無寫入 API 的部分明確回「尚未開放」)。Gateway 端只新增 Nginx `/it/api/` 轉送與部署設定,細節見後端修改紀錄同日項目與 GigaItApp `README.md`。
- 檔案：`nginx/`、`deploy/`、`docs/`;GigaItApp `backend/`、`frontend/`、`deploy/`
- 驗證：見後端修改紀錄同日項目與 GigaItApp `docs/DevelopmentProcess/NewFeatures.md`

## 2026-09-25 後端自動註冊、路由查詢、Node.js SDK 與樣本
- 工作項目：W3-5.7a
- 內容：`gw.api_route` 新增 `gherkin`(行為規格),`description` 作為 API 用途說明,兩者由 OpenAPI 的 `description`、`x-gherkin` 匯入;後端以 API Key 呼叫 `POST /api/admin/registrations`,在 test / prod 啟動時自動註冊為草稿(不自動發佈,只能註冊自己的服務);`GET /api/admin/routes/catalog` 查詢既有路由避免重複開發;新增 `@giganexus/backend-sdk`(`sdk/node`:`GW_ENV=dev|test|prod` 設定、Token 驗證、自動註冊、`gw-lookup`)與 Node.js 後端樣本(`samples/node-backend`,含專用 AGENT.md)。規格同步修訂:PRD v0.5(Q3 改為兩區設定不互通,取消匯出 / 匯入)、BACKEND-GUIDE §7.5。
- 檔案：`bff/src/modules/admin/registration.ts`、`bff/src/modules/admin/route-import.ts`、`bff/src/modules/auth/api-key.ts`、`sdk/node/`、`samples/node-backend/`、`docs/`
- 驗證：BFF `npm test` 62 項、`test:int` 15 項、`test:e2e` 124 項全部通過(新增 10-service-registration 9 項);樣本 `npm test` 9 項通過;本機以 `GW_ENV=test` 啟動樣本 → 自動註冊 4 筆草稿 → `gw-lookup` 查得說明與 Gherkin → CLI 發佈 → 經 Gateway 以 S112009 呼叫 `/api/sample/me` 回 200(內部 Token 驗證成功)、`/api/sample/items` 回 403(未授權)→ 重啟後註冊為「不變」;驗證資料已刪除並重新發佈。無前端畫面變更,未做瀏覽器操作

## 2026-09-25 IT 管理 demo:新員工上手導覽
- 內容：`/it/` 改為 IT 新員工上手版本:架構總覽(一個請求怎麼走、資料放在哪裡)、31 張資料表依 5 類說明用途 / 重要欄位 / 誰寫入 / 誰使用並可看實際資料、API 上架演練 7 步驟(流程與分工、登記上游、OpenAPI 匯入預覽、手動新增預覽、權限反查、發佈說明、實際呼叫驗證)。全部為預覽,不寫入資料庫。
- 檔案：`bff/src/modules/admin/onboarding.ts`、`tools/sample-spa/it/`
- 驗證：E2E 189 項通過(新增 09-admin-onboarding 6 項,含「預覽後 gw.api_route、gw.upstream 無新增資料」);瀏覽器操作 7 個步驟皆正常

## 2026-09-24 IT 管理介面 demo:資料庫檢視
- 內容：新增 `/it/` 範例 SPA,唯讀瀏覽 `giganexus_gw` 各資料表(左側資料表與筆數、右側分頁資料);後端 `/api/admin/db/*` 依表對應 `gw.admin.*.read` 權限,不回傳密碼 / Token / API Key 雜湊。demo 用途,非 PRD §8.7 正式管理 API,僅 dev / test 註冊。
- 檔案：`bff/src/modules/admin/db-viewer.ts`、`tools/sample-spa/it/`
- 驗證：`npm test`、`npm run test:e2e` 全部 183 項通過(新增 08-admin-db-viewer 4 項)

## 2026-09-24 本機完整環境與 E2E 測試
- 內容：`deploy/dev/up.sh` 一鍵啟動 Nginx、BFF ×2、Redis、SQL Server(含 LOS / BPM / PortalSolar 模擬資料)、模擬 AD、模擬下游後端與範例 SPA;E2E 測試經 Nginx 驗證 Gherkin 場景。
- 檔案：`deploy/`、`tools/`、`bff/test/e2e/`
- 驗證：刪除資料後重建並執行全部測試,179 項通過

## 2026-09-24 W3-5 動態路由、聚合與發佈同步
- 工作項目：W3-5.1–5.7
- 內容：路由快照三層載入(Redis → SQL Server → 本地檔)、find-my-way 路由樹原子替換、proxy / aggregate / mock、路由限流、GET 快取、逾時、冪等重試、斷路器;發佈 / 回滾 / 60 秒補償;CLI 由 OpenAPI 匯入路由。
- 檔案：`bff/src/modules/router/`、`bff/src/db/sync/release.ts`、`bff/src/cli/`

## 2026-09-24 W3-4 身分驗證與 RBAC
- 工作項目：W3-4.2–4.12、4.14、4.15、4.6c
- 內容：AD 三網域登入(公司網域順序、巢狀群組、AD 錯誤碼)、本機帳號(Argon2id、10 次鎖定、IT 代建啟用連結、限定變更密碼憑證)、JWT Cookie、Refresh Rotation 與重用偵測、CSRF、權限計算與快取、內部 Token / JWKS、登入補查 BPM / LOS。
- 檔案：`bff/src/modules/auth/`、`bff/src/modules/rbac/`

## 2026-09-24 W3-2 / W3-3 Nginx
- 工作項目：W3-2.1–2.7、W3-3.1–3.3
- 內容：`:80` 轉址、`:443` TLS 1.2/1.3、SPA 子路徑、`/api`、WebSocket、`auth_request`、Webhook 白名單、統一 JSON 錯誤、登入限流;`:9443` Agent mTLS + CRL + gRPC。
- 檔案：`nginx/`

## 2026-09-24 W3-1 專案骨架與 Drizzle PoC
- 工作項目：W3-1.1–1.5
- 內容：`gw.*` Drizzle schema、初版 migration、seed、SQL Server 2012 語法檢查(靜態 + 執行期)、PoC 整合測試。
- 檔案：`bff/src/db/`、`db/`
- 驗證：容器 SQL Server 2022(相容層級 110)預驗通過;待 SQL Server 2012 複驗(M0)
