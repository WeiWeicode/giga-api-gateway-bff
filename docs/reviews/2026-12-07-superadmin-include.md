# 2026-12-07 審查紀錄:選單管理綁定 API 的超級管理員放寬

- 分支:`fix/superadmin-include-bypass`(基準 `gitlab/develop` `179a655`)
- 變更:`PUT /api/admin/permissions/:code/includes`(`bff/src/modules/admin/roles.ts`)操作人缺少要綁定 / 移除的權限時,以 `loadUserFacts` + `resolveRoles` 即時計算有效角色,含 `gw-super-admin` 才放行;稽核 after 加 `bypassEscalation`、`bypassed`、`superAdminSources`。API Key、停用帳號不放寬。
- 需求方決定(2026-12-07):只放寬超級管理員;`apply` / `ensureIncludes` 不改;子任務自審即可(Claude 子代理審查,不另找 Gemini)。
- 審查者:Claude Code 子代理 `code-reviewer`(Sonnet)、`security-auditor`(Opus);測試由 `test-runner` 子代理與主對話執行。

## code-reviewer

結論:邏輯正確,無 High。

| 等級 | 意見 | 處理 |
| --- | --- | --- |
| Medium | `BackendCorrection.md` 列了本審查紀錄但檔案尚未建立;「驗證」欄未寫實際指令與結果 | 已建立本檔;驗證欄改為實際指令與結果 |
| Low | 超管判斷沒有檢查 `isDisabled` | 已修:停用帳號回 null(不放寬) |
| Low | 使用者不存在時 `loadUserFacts` 丟一般 Error(500) | 不改:已通過 `authorize` 的操作人必然存在;註解註明前提 |
| Low | 測試缺「超管只變動自己有的權限時不記 bypass」 | 已補測試 |
| Low | `lacking.sort()` 就地排序 | 不改:`lacking` 是 `filter` 產生的新陣列,無副作用 |
| Low | 測試未清理建立的資料 | 不改:整合測試庫(`GW_TEST_DB_NAME`)每次執行前清空重建,與同目錄其他整合測試一致 |

## security-auditor

結論:本次變更沒有可直接利用的弱點;API Key 與非超管登入者一樣被擋,有效角色即時計算(含個別指派有效期間),稽核與異動同一交易。

| 等級 | 意見 | 處理 |
| --- | --- | --- |
| High(既有) | H1:指派規則 POST / PATCH(`rbac.ts`)可把 `gw-super-admin` 套到自己,沒有 `PROTECTED_ROLES` 與防提權檢查 | 不在本 MR 範圍,另開任務(見下) |
| High(既有) | H2:公司預設角色 `PUT /api/admin/companies/:id/roles`(`users.ts`)可設成 `gw-super-admin`,沒有檢查 | 同上 |
| High(既有,背景) | H3:角色權限 `PUT /api/admin/roles/:role/permissions` 沒有防提權檢查(除 gw-super-admin 外) | 同上 |
| Medium | M1:放寬接受所有超管取得來源,其中 rule / company 未受保護 | 本 MR 採建議 (b):稽核記錄 `superAdminSources`;根本處理隨 H1、H2 |
| Low | L1:未檢查 `isDisabled` | 已修 |
| Low | L2:稽核沒有記超管身分來源 | 已修(`superAdminSources`) |
| Low | L3:測試資料留在共用資料庫 | 不適用:整合測試庫是 `.env` 的 `GW_TEST_DB_NAME`(開發機為 `giganexus_gw_poc_test`,非測試區的 `giganexus_gw_test`),每次清空重建 |
| Low | L4:使用者途中被刪除回 500 | 不改,機率極低且不洩漏資訊 |

目前 seed 中 `gw.admin.rbac.write`、`gw.admin.company.write` 只有 `gw-super-admin` 擁有,H1–H3 要在超管把這兩個權限下放給別人後才成立;下放前請先處理。

## 測試結果(2026-12-07,開發機,於 `bff/`)

| 指令 | 結果 |
| --- | --- |
| `npm run lint` | 通過 |
| `npm run typecheck`(含測試檔) | 通過 |
| `npm run format:check` | 通過 |
| `npm test` | 18 檔 / 230 項全過 |
| `npm run test:int` | 5 檔 52 項:51 過、1 失敗。新檔 `permission-include-bypass.test.ts` 7 項全過 |

- 失敗項目(既有,與本變更無關):`notify-announce-http.test.ts` 〉「沒有發布權限 403;發布畫面選項:端點 Agent 尚未開放」第 203 行 `expected [] to deeply equal ArrayContaining [D.top, D.leaf]`(`compose-options` 的 `depts` 為空)。單獨執行該檔同樣失敗;該檔不載入 `roles.ts`。未修,另行處理。
- 整合測試資料庫為 `.env` 指向的 SQL Server 測試庫,不代表已在 SQL Server 2012 正式環境驗證;未執行 `test:e2e`(不寫入測試區)。
