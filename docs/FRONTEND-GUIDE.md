# GigaNexus Gateway — 前端接入規範

> 適用對象:所有經 GigaNexus Gateway 對外提供的前端專案(**Vue 3 + Vite** SPA)。
> 對應 PRD 版本:**v0.7**(2026-09-26)。
> 相關規格:[PRD.md](PRD.md) §7.2(SPA 託管)、§8.2(身分認證)、§8.3(RBAC);[ARCHITECTURE.md](ARCHITECTURE.md)。

---

## 1. 文件資訊

| 項目 | 內容 |
| --- | --- |
| 文件版本 | v0.5(2026-10-07:§7.6 通知與公告,web-kit 0.3.0 `useNotifyCenter` / `notifyApi` / `sanitizeHtml`)。v0.4(2026-10-05:§7.5 重寫為目錄 / 選單 / Tab / 按鈕權限的完整做法,畫面節點綁定 API,GigaItApp 為範本)。v0.3:§7.5 多層選單,web-kit `useMenuTree` / `GnMenuTree`;權限可直接授予部門與個人。v0.2:§7.2 `me` 新增 `apps`、職級;§7.4 應用切換與應用層守衛;§7.5 選單 / Tab / 按鈕權限分類;登入頁由員工入口網 giga-Portal 提供 |
| 建立日期 | 2026-09-24 |
| 適用範圍 | 新開發的 Vue 專案(必須遵守);既有專案遷移時比照(見 §10) |
| 維護者 | Gateway 負責人 |

---

## 2. 核心觀念

```mermaid
flowchart LR
    B["瀏覽器<br/>https://Gateway IP"] --> N["Nginx Gateway :443"]
    N -->|"/mes/*"| S["靜態檔<br/>/srv/www/mes/current"]
    N -->|"/api/*"| F["BFF<br/>登入 / 權限 / 路由"]
    F --> U["後端服務<br/>(MES、HRM…)"]
```

1. **同一個來源、不同子路徑**:以 DNS 名稱存取(`https://<gateway-host>/`,PRD Q1),每個系統掛在固定子路徑下(例如 `/mes/`),與 API 同來源,**沒有 CORS 問題**。
2. **前端不碰 Token**:登入後 BFF 以 httpOnly Cookie 保存身分,瀏覽器自動帶上;前端只需處理 CSRF 標頭與 401 / 403。
3. **只呼叫 `/api/...`**:前端不知道、也不應知道後端服務的主機與 port,一律經 Gateway。
4. **統一登入**:各系統不自建登入頁,未登入一律導向入口網 `/login`(由員工入口網 `../giga-Portal` 提供)。
5. **應用切換**:各系統右上角帳號旁提供應用切換,只列出使用者有權限的應用;沒有該應用權限時導回員工入口網(§7.4)。

---

## 3. 子路徑登記

新系統開發前,先向 Gateway 負責人登記子路徑(規則見 PRD §7.2.1):

| 項目 | 規則 |
| --- | --- |
| 格式 | 小寫英數與 `-`,前後帶 `/`,例如 `/mes/`、`/notes/`、`/asset-mgmt/` |
| 保留路徑 | `/api/`、`/ws/`、`/webhook/`、`/_auth/`、`/.well-known/`、`/docs`、`/healthz`、`/readyz`、`/metrics`、`/login`、`/register`、`/reset-password` |
| API 前綴 | 對應的後端 API 一律為 `/api/{system_code}/...`,`system_code` 與子路徑名稱**建議相同** |

> 以下範例以子路徑 `/mes/`、API 前綴 `/api/mes/` 說明。

---

## 4. 專案設定

### 4.1 `vite.config.ts`

```ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  base: '/mes/', // 必須與登記的子路徑完全一致(前後都要有 /)
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      // 本機開發時,API 與 WebSocket 轉到測試區 Gateway(見 §8)
      '/api': { target: 'https://giganexus-test.gigasolar.com.tw', changeOrigin: true, secure: false, cookieDomainRewrite: '' },
      '/ws': { target: 'wss://giganexus-test.gigasolar.com.tw', ws: true, changeOrigin: true, secure: false },
    },
  },
})
```

### 4.2 Vue Router

```ts
import { createRouter, createWebHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL), // = '/mes/'
  routes,
})
```

- 一律使用 **History 模式**(`createWebHistory`),不使用 Hash 模式;Nginx 已設定找不到檔案時回傳該系統的 `index.html`。
- 路由內的路徑寫**相對於子路徑**(`/work-orders`),不要寫成 `/mes/work-orders`。

### 4.3 環境變數

- 子路徑與 API 前綴在各環境相同,**不需要**依環境切換 API 位址。
- `VITE_*` 變數會被打包進前端程式碼,**不可放任何密鑰、帳密或內部主機位址**。

---

## 5. 資源路徑規則

| 情境 | 正確 | 錯誤(打包後找不到) |
| --- | --- | --- |
| `src/` 內的圖片、字型 | `import logo from '@/assets/logo.png'`(Vite 自動處理) | — |
| `public/` 內的檔案(JS 中) | `` `${import.meta.env.BASE_URL}config.json` `` | `'/config.json'` |
| `public/` 內的檔案(模板中) | `<img :src="base + 'favicon.png'">`(`base` 取自 `import.meta.env.BASE_URL`) | `<img src="/favicon.png">` |
| CSS 中的圖片 | `url('@/assets/bg.png')` 或相對路徑 | `url('/bg.png')` |
| 系統內頁面跳轉 | `router.push('/work-orders')` | `location.href = '/work-orders'` |
| 跳到其他系統 | `location.href = '/hrm/leave'`(完整子路徑) | 寫死主機與 port |

> 原則:**任何以 `/` 開頭的寫死路徑都要檢查**;只有 `/api/...`、`/ws/...`、`/login` 與跨系統連結可以用根路徑。

---

## 6. 呼叫 API

### 6.1 共用套件

所有專案使用 Gateway 團隊維護的共用套件 **`@giganexus/web-kit`**(原始碼 `giga-api-gateway-bff/web-kit/`;2026-10-02 決定**不發佈到 Package Registry**,由 Gateway Pipeline 的 build 階段複製到同主機共用目錄 `GW_SHARED_DIR`,各 SPA 建置時引用;本機開發以相對路徑引用同一工作區的 `web-kit`),內含 HTTP client、CSRF、401 / 403 處理、`me` 查詢與權限判斷。**不要在各專案自行重寫這些邏輯。**

```ts
// main.ts
import { createWebKit } from '@giganexus/web-kit'

app.use(createWebKit({ router }))
```

以下說明共用套件的行為,供理解與除錯。

### 6.2 請求規則

| 項目 | 規則 |
| --- | --- |
| 路徑 | 相對路徑 `/api/mes/...`,不加主機名稱 |
| Cookie | 同網域請求瀏覽器自動帶上;**不需要**設定 `withCredentials`,也**不要**手動處理 Token |
| CSRF | `POST` / `PUT` / `PATCH` / `DELETE` 必須帶 `X-CSRF-Token` 標頭,值為 `gn_csrf` Cookie |
| 追蹤 | 回應標頭 `X-Request-Id` 應在錯誤訊息中顯示,方便回報問題時查日誌 |
| 檔案上傳 | `multipart/form-data`;大小上限依路由設定(預設 10 MB) |

### 6.3 HTTP client 行為(共用套件內部實作示意)

```ts
import axios, { AxiosError } from 'axios'

const http = axios.create({ baseURL: '', timeout: 30_000 })

const readCookie = (name: string) =>
  document.cookie.split('; ').find((c) => c.startsWith(`${name}=`))?.split('=')[1]

// 1) 非 GET 請求帶上 CSRF Token
http.interceptors.request.use((config) => {
  const method = (config.method ?? 'get').toUpperCase()
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const token = readCookie('gn_csrf')
    if (token) config.headers.set('X-CSRF-Token', decodeURIComponent(token))
  }
  return config
})

// 2) 401 → 先 Refresh 一次(多個請求共用同一次 Refresh),失敗才導向登入
let refreshing: Promise<void> | null = null

http.interceptors.response.use(undefined, async (error: AxiosError) => {
  const original = error.config as any
  if (error.response?.status !== 401 || original?._retried || original?.url?.startsWith('/api/auth/')) {
    throw error
  }
  original._retried = true
  refreshing ??= http.post('/api/auth/refresh').then(() => undefined).finally(() => (refreshing = null))
  try {
    await refreshing
    return http(original)
  } catch {
    const back = encodeURIComponent(location.pathname + location.search)
    location.href = `/login?redirect=${back}`
    throw error
  }
})
```

### 6.4 錯誤回應

BFF 統一的錯誤格式(完整代碼見 [PRD.md](PRD.md) §8.1.1 錯誤代碼總表):

```jsonc
{
  "code": "PERMISSION_DENIED",   // 錯誤代碼,前端依此判斷(PRD §8.1.1)
  "message": "您沒有此功能的權限", // 可直接顯示給使用者
  "requestId": "7f3c…"            // 與 X-Request-Id 相同
}
```

| 狀態碼 | 意義 | 前端處理 |
| --- | --- | --- |
| 400 | 參數驗證失敗 | 顯示 `message`,表單欄位錯誤另見 `details` |
| 401 | 未登入 / Token 過期 | 共用套件自動 Refresh,失敗導向 `/login` |
| 403 | 已登入但無權限,或 CSRF 驗證失敗 | 顯示無權限頁,附 `requestId` |
| 404 | 路由不存在 | 顯示找不到資源 |
| 409 | 資料已被他人修改(樂觀鎖) | 提示重新載入後再編輯 |
| 422 | 業務規則不允許(例如工單已結案) | 顯示 `message` |
| 429 | 超過限流 | 提示稍後再試,不要自動無限重試 |
| 502 / 503 / 504 | 上游服務異常或逾時 | 顯示系統暫時無法使用,附 `requestId` |

---

## 7. 登入、使用者與權限

### 7.1 登入流程

- 各系統**不做登入頁**。未登入時(Refresh 也失敗),導向 `/login?redirect=<目前路徑>`,入口網登入後自動導回(`redirect` 只接受同網域相對路徑)。`/login`、`/register`、`/reset-password` 由員工入口網(giga-Portal)實作。
- 入口網的登入頁同時支援 **AD 帳號與本機帳號**(無網域子公司員工),並提供自行註冊(`/register`)與忘記密碼(`/reset-password`);各系統不需處理這些流程(PRD §8.2.5)。
- 舊單一入口帳號首次在新入口網登入時,登入 API 回 `PASSWORD_CHANGE_REQUIRED`,由入口網引導設定新密碼後才完成登入;新舊入口並行期間,兩邊密碼各自獨立(PRD §8.2.6)。
- 登出:呼叫 `POST /api/auth/logout`,完成後導向 `/login`。
- 登入後在任一系統之間切換都不需重新登入(同網域共用 Cookie)。

### 7.2 取得使用者與權限

應用程式啟動時呼叫一次 `GET /api/auth/me`(共用套件已處理並快取):

```jsonc
// 回應示意(實際欄位以 BFF /docs 為準)
{
  "user": { "employeeNo": "S112009", "name": "王小明", "deptCode": "IT01", "department": "資訊部", "title": "工程師", "jobLevel": "5", "authType": "ad" },
  "companies": ["碩禾"],   // 含兼任公司
  "roles": ["employee", "mes-operator"],
  "permissions": ["portal.app.access", "mes.app.access", "mes.workorder.read", "mes.workorder.report"],
  "apps": [                // v0.7:可使用的應用(PRD §8.3.3),依排序
    { "code": "portal", "name": "員工入口網", "basePath": "/", "icon": "home" },
    { "code": "mes", "name": "MES 看板", "basePath": "/mes/", "icon": "factory" }
  ],
  "menus": [               // 擁有的畫面權限(應用 / 選單 / Tab / 按鈕)+ 可見頁面所在的目錄(group);名稱 / 排序 / 圖示可在「選單管理」修改
    { "code": "it.group.system", "name": "系統管理", "kind": "group", "parentCode": "it.app.access", "sort": 40, "icon": "settings" },
    { "code": "it.sys-user.read", "name": "人員與部門", "kind": "menu", "parentCode": "it.group.system", "sort": 50, "icon": null }
  ]                        // 選單結構仍由各系統依 permissions 過濾自己的路由定義;顯示用 useAuth().nameOf(code) / menuOf(code)(§7.5)
}
```

```ts
import { useAuth } from '@giganexus/web-kit'

const { user, can } = useAuth()
// 模板:<button v-if="can('mes.workorder.report')">報工</button>
```

- **路由守衛**:在路由 `meta.permission` 標示所需權限,共用套件的守衛會檢查,無權限導向 403 頁。
- **前端隱藏按鈕只是使用體驗,不是安全機制**:真正的權限檢查在 BFF,前端不可因隱藏了按鈕就假設 API 不會被呼叫。
- 權限代碼格式:`{system}.{resource}.{action}`,新功能需要的權限代碼請於開發前向 IT 登記。

### 7.3 禁止事項

- 不可將任何 Token、密碼存入 `localStorage`、`sessionStorage` 或 Pinia 持久化儲存。
- 不可自行解析 JWT 取得使用者資訊(前端也讀不到);一律使用 `/api/auth/me`。
- 不可直接呼叫後端服務的主機與 port(例如 `http://server:5121`)。

### 7.4 應用切換與應用層守衛(PRD §8.3.3,v0.7)

每個 SPA 都要實作(員工入口網、GigaItApp 已規劃,新系統比照):

| 項目 | 規範 |
| --- | --- |
| 應用登記 | 上線前向 Gateway 負責人登記應用代碼、名稱、子路徑、圖示與 `app` 權限(`{system}.app.access`),寫入 `gw.app`;並請 Gateway 負責人替 `gw-super-admin` 補上該應用的權限,否則在 GigaItApp 指派不了該應用的角色(DEPLOYMENT.md §3.5.1) |
| 應用切換 | 頂列帳號旁的圖示按鈕 + 下拉,列出 `me.apps`,標示目前所在應用;點選以**整頁導向**該應用 `basePath`;`apps` 只有一個以下時不顯示 |
| 應用層守衛 | 啟動時取得 `me`:未登入 → `/login?redirect=`;`me.apps` 不含本應用 → 以 `location.replace('/')` 導回員工入口網並帶提示參數(員工入口網本身沒有權限時顯示無權限頁,不可導回自己) |
| 權限變更 | 換頁或 5 分鐘內重新取得 `me`,應用、選單、按鈕隨之更新;API 權限由 BFF 以 `pv` 立即生效 |

### 7.5 目錄、選單、Tab、按鈕權限(PRD §8.3.2、§8.3.2a、§8.3.4)

畫面上的每個元素都是 BFF 的一個權限節點,**每個節點綁定它用到的 API**;IT 在 GigaItApp 授予畫面節點,使用者就一併取得該畫面需要的 API。前端只看 `/api/auth/me` 的 `permissions`(能不能看)與 `menus`(名稱、排序、圖示),不需要知道權限從哪裡來(角色 / 部門 / 個人)。**GigaItApp 為範本**:`deploy/gateway-rbac.yaml`、`frontend/src/api/auth.ts`(`IT` / `UI` 常數、`MENU`)、`frontend/src/router.ts`。

#### 7.5.1 節點類型與命名

| `kind` | 用途 | 代碼命名 | 可授予 | 綁定 API(`includes`) |
| --- | --- | --- | --- | --- |
| `app` | 應用 | `{system}.app.access` | ✓ | — |
| `group` | 側欄大項(目錄) | `{system}.group.{名稱}` | ✗(底下有可見頁才顯示) | — |
| `menu` | 功能頁 | `{system}.{頁面}.read` | ✓ | 只能綁讀取(`.read`):此頁共用的讀取 API |
| `tab` | 頁內 Tab | `{system}.{頁面}.{tab}` | ✓ | 此 Tab 用到的 API |
| `button` | 按鈕 | `{system}.{頁面}.{動作}` | ✓ | 此按鈕呼叫的 API(通常是寫入) |

- 按鈕用**自己的代碼**,不要直接用 API 代碼;同一個 API 可以被多個按鈕綁定(例:「調整角色」「強制登出」「停用」都綁 `gw.admin.user.write`)。舊寫法「按鈕代碼 = API 代碼」仍可用,但在權限設定看不出屬於哪個畫面。
- BFF 一定再以 **API 權限**檢查;前端隱藏只是體驗。

#### 7.5.2 步驟一:在 `deploy/gateway-rbac.yaml` 首次登記

```yaml
permissions:
  - { code: it.app.access, name: IT 管理系統使用權限, kind: app, sort: 20 }
  # 目錄(側欄大項):名稱 / 排序 / 圖示
  - { code: it.group.system, name: 系統管理, kind: group, parent: it.app.access, sort: 40, icon: settings }
  # 功能頁:只能綁讀取
  - { code: it.sys-user.read, name: 人員與部門, kind: menu, parent: it.group.system, sort: 50, includes: [gw.admin.user.read] }
  # Tab
  - { code: it.sys-user.users, name: 人員, kind: tab, parent: it.sys-user.read, sort: 10, includes: [gw.admin.user.read] }
  # 按鈕:綁它呼叫的寫入 API
  - { code: it.sys-user.disable, name: 停用 / 啟用, kind: button, parent: it.sys-user.users, sort: 30, includes: [gw.admin.user.write] }
roles:
  - code: it-admin
    name: IT 管理系統管理員
    permissions: [it.app.access, it.sys-user.read, it.sys-user.users, it.sys-user.disable]   # 角色的權限整組取代
```

- CI 每次部署以 Gateway CLI `apply` 套用(GigaItApp:`deploy/apply-gateway-rbac.sh`);**只做首次登記**:已存在的節點不覆寫名稱、上層、排序、圖示與綁定,之後以「選單管理」為準。
- `includes` 引用的 API 權限須已存在(後端服務 OpenAPI `x-permissions` 註冊,BACKEND-GUIDE §6.1;BFF 管理 API 為 `gw.admin.*`)。
- 角色只放「此應用的管理員要全部擁有」的清單;其他人由 IT 在權限設定授予(角色 / 部門 / 個人)。

#### 7.5.3 步驟二:前端以代碼控制顯示

```ts
// api/auth.ts:選單代碼與 Tab / 按鈕代碼
export const IT = { sysUser: 'it.sys-user.read' } as const
export const UI = { userList: 'it.sys-user.users', userDisable: 'it.sys-user.disable' } as const

// router.ts:功能頁 meta.permission = 選單;每個 Tab 與其子路由都標 Tab 代碼
{
  path: 'system/users', component: TabbedPage,
  meta: { permission: IT.sysUser, requires: [GW.userRead], title: '人員與部門',
          tabs: [{ label: '人員', to: '/system/users', permission: UI.userList }] },
  children: [{ path: '', component: () => import('./pages/system/Users.vue'), meta: { tab: '人員', permission: UI.userList } }],
}
```

```vue
<!-- 頁面:按鈕用按鈕代碼 -->
<GButton v-if="can(UI.userDisable)" @click="toggleDisable(u)">停用</GButton>
```

- **名稱、圖示、排序以 BFF 為準**:側欄、頁首、Tab 標籤用 `useAuth().nameOf(code)` / `menuOf(code)`(`me.menus`),前端定義的文字只是預設值;IT 在「選單管理」改名後,使用者重新整理或 5 分鐘內生效。
- **可見規則**(GigaItApp):選單 = 選單權限 ∩ 該頁的讀取權限(`requires`)∩ 至少一個可看的 Tab;Tab = Tab 權限;按鈕 = 按鈕權限;目前的 Tab 沒權限時改到同頁第一個可看的 Tab;直接輸入網址而沒有權限時顯示 403。
- **目錄層不設權限**:底下有任一頁可見即顯示,沒有可見頁面的目錄不顯示;頁面在 BFF 的上層目錄決定它歸在哪個大項。
- 新增的節點要前端以同一代碼實作才有作用;只在「選單管理」新增的節點只存在該區資料庫,要長期保留請補進 `gateway-rbac.yaml`。

#### 7.5.4 步驟三:在 GigaItApp 設定(IT)

1. **選單管理**:確認節點名稱、排序、圖示;編輯節點時勾選它綁定的 API(只列此應用相關系統,顯示每個 API 保護的路由)。綁定或移除的 API 須是操作人自己擁有的(防提權);節點已存在(`apply` 不再補綁定)而要綁的 API 權限只能經由這個節點取得、目前沒有人擁有時,由 **`gw-super-admin`** 在選單管理綁定(PRD §8.3.4,稽核標記 `bypassEscalation`),不必清空節點重跑 CI。
2. **權限設定**:角色權限 / 部門權限(含下層、職級門檻)/ 個人權限,勾選畫面節點即一併取得綁定的 API;勾選單會一併勾它的 Tab,按鈕需個別勾。
3. **權限試算**:以工號確認結果(目錄顯示「依下層」、綁定的 API 是否取得)。

#### 7.5.5 多層側邊選單(三層以上)

**多層側邊選單**用 web-kit 提供的 `useMenuTree` + `GnMenuTree`(不要各自重寫過濾與展開邏輯):

```ts
import { GnMenuTree, useMenuTree, type MenuNode } from '@giganexus/web-kit'

const MENU: MenuNode[] = [
  { key: 'home', title: '首頁', path: '/' },
  { key: 'hr', title: '人資', icon: 'users', children: [                 // 目錄層:不設 permission
    { key: 'leave', title: '請假', children: [
      { key: 'leave-mine', title: '我的假單', path: '/hr/leave/mine', permission: 'portal.leave.read' },
      { key: 'leave-approve', title: '審核', path: '/hr/leave/approve', permission: 'portal.leave.approve', requires: ['bpm.approval.read'] },
    ] },
  ] },
]
const { menu, trail, crumbs, isOpen, toggle } = useMenuTree(MENU, { storageKey: 'portal.menu.open' })
```

```vue
<GnMenuTree :nodes="menu" :is-open="isOpen" :trail="trail" @toggle="toggle">
  <template #item="{ node, open, active, hasChildren, toggle }">…自訂一列的外觀(圖示、展開箭頭、RouterLink)…</template>
</GnMenuTree>
```

| 項目 | 說明 |
| --- | --- |
| `MenuNode` | `key`(唯一)、`code`(目錄層在 BFF 的代碼,`kind = group`,用來取得名稱 / 排序 / 圖示)、`title`(預設文字;`me.menus` 有此 `permission` 或 `code` 時,名稱、圖示、同層順序以 BFF 為準,IT 可在「選單管理」修改)、`path`(頁面;目錄省略)、`permission`(頁面的 menu 權限;省略 = 登入即可見)、`requires`(另外需全部具備)、`icon`、`subtitle`、`children` |
| 頁面兼目錄 | 同時有 `path` 與 `children`:本身沒權限但下層有可見頁 → 只當目錄顯示(移除 `path`) |
| `useMenuTree` 回傳 | `menu`(過濾後的樹,含 `depth`)、`trail`(根 → 目前頁面,最長路徑前綴)、`crumbs`(麵包屑標題)、`active`、`isOpen` / `toggle`、`rows`(依展開狀態攤平,想用單層 `v-for` 自行繪製時用) |
| 展開狀態 | 換頁時自動展開目前頁面所在的目錄;`storageKey` 以 localStorage 保存(無法保存時不影響使用);`defaultOpen: 'all'` 全部展開 |
| 樣式 | 元件不帶樣式:`ul.gn-menu`(`--root` / `--sub`)、`li.gn-menu__node`(`is-open`、`is-active`、`is-in-trail`、`has-children`)、縮排變數 `--gn-depth`;預設內容為 `a.gn-menu__link[aria-current=page]` 或 `button.gn-menu__toggle[aria-expanded]`,以 `#item` slot 換成各應用的 G* 元件 |
| 純函式 | `filterMenu`、`findTrail`、`flattenMenu`、`pathMatches`、`menuKeys`(不依賴 Vue,可在非側欄處重用,例如首頁捷徑) |

- GigaItApp 維持兩層(自有 `AppLayout`,邏輯同上:名稱 / 圖示 / 順序 / 歸屬以 BFF 為準);三層以上的應用(如員工入口網)改用上述元件。

### 7.6 通知與公告(NOTIFY-PLAN §6.5,web-kit 0.3.0)

收件端與發布端的資料、連線邏輯都在 web-kit,各應用只做畫面(GigaItApp「通知中心」為範本,入口網複製後換樣式)。

```ts
import { useNotifyCenter, notifyApi, sanitizeHtml, enableDesktopNotify } from '@giganexus/web-kit';
import '@giganexus/web-kit/src/notify-content.css';   // 公告內文排版(class gn-notify-content)

const center = useNotifyCenter('itapp');              // 同一應用共用一份狀態(鈴鐺、儀表板卡片、收件匣)
center.start();                                       // 登入後於 Layout 呼叫一次:連 /ws/notify?app=itapp,斷線自動重連並補查
center.onArrive((m, how) => (how.dialog ? openDialog(m) : toast(m.title)));
center.unread.value;                                  // 未讀數(公告 + 個人通知)
await center.markRead({ kind: 'announcement', id });  // 或 center.ack(id):確認已閱讀
```

| 規則 | 說明 |
| --- | --- |
| 應用代碼 | `portal`(員工入口網)、`itapp`(GigaItApp);發布人勾選的管道決定哪個應用收得到 |
| 即時 vs 正確 | WebSocket 只負責即時;收到推播、(重)連上時一律重新查 `/api/notify/feed`,不要只靠推播內容更新畫面 |
| 顯示 HTML | 公告內文一律 `v-html="sanitizeHtml(bodyHtml)"`,外層加 `class="gn-notify-content"`;不可直接 `v-html` API 回傳值 |
| 桌面通知 | `enableDesktopNotify()` 只能在使用者點擊時呼叫(瀏覽器規定);授權後分頁在背景時自動跳 Windows 通知 |
| 發布端 | `notifyApi.composeOptions()` 取得管道是否開放、職級門檻、部門樹;`preview()` 預估人數;`uploadAsset()` 上傳內文圖片後以回傳的 `url` 插入 `<img>` |
| 依賴 | web-kit 不引入第三方套件(入口網以原始碼引用 web-kit);HTML 清洗以瀏覽器 DOMParser 實作,白名單與 BFF 相同 |

---

## 8. 本機開發

| 方式 | 做法 | 適用 |
| --- | --- | --- |
| **連測試區 Gateway**(建議) | `npm run dev`,Vite proxy 將 `/api`、`/ws` 轉到測試區(§4.1) | 後端 API 已在測試區 |
| **Mock 路由** | 後端未完成時,請 Gateway 負責人在**測試區**建立 `mock` 型路由(PRD §8.4.1),前端照正式路徑呼叫 | 前後端並行開發 |
| **本機 Mock** | 使用 MSW 等工具在瀏覽器攔截 `/api/...` | 離線或單元測試 |

- 以 `http://localhost:5173/mes/` 開啟(注意要帶子路徑)。
- 登入:開發模式下導向共用套件提供的**開發用登入頁**(僅在 `import.meta.env.DEV` 時啟用,不會打包進正式版),以測試區 AD 帳號登入;Cookie 由 Vite proxy 轉寫到 `localhost`。
- 瀏覽器將 `localhost` 視為安全來源,帶 `Secure` 屬性的 Cookie 在 `http://localhost` 下仍可運作。

---

## 9. 建置與部署

### 9.1 建置

```bash
npm ci
npm run build   # 產出 dist/,資源路徑皆以 /mes/ 開頭
```

建置後自我檢查:`dist/index.html` 中的 `<script>`、`<link>` 路徑應為 `/mes/assets/...`。

### 9.2 部署(CI Pipeline)

```mermaid
flowchart LR
    A["GitLab CI<br/>npm ci + build"] --> B["建置映像檔 spa/mes:SHA<br/>推送 Registry"]
    B --> C["一次性容器複製到 volume<br/>/srv/www/mes/releases/SHA"]
    C --> D["切換 current → SHA"]
    D --> E["冒煙測試<br/>GET /mes/ = 200"]
```

- `dist/` 打包成映像檔(tag 為 commit SHA),部署時由該區主機的 Runner 以一次性容器複製到 Nginx 掛載的 named volume,再**原子切換** `current`;**不需重啟或 reload Nginx**([DEPLOYMENT.md](DEPLOYMENT.md) §3.4)。
- 保留最近 5 個版本;回滾使用 Pipeline 的手動回滾 job,將 `current` 指回上一版。
- 分支:`develop` 自動部署測試區;`main` 經手動核可部署正式區(正式區使用與測試區相同 SHA 的映像檔)。
- 快取:`index.html` 不快取,`assets/*` 帶 hash 長期快取,因此**部署後使用者重新整理即可取得新版**,不需要求清除快取。

Pipeline 範本由 Gateway 團隊提供(`include` 共用的 `.gitlab-ci` 片段),各專案只需設定子路徑名稱。

---

## 10. 既有系統遷移

既有系統(例如 `notesapp`:前端容器 `5122:80`、後端 `5121`)以根路徑 `/` 打包並各自開 port,需依 PRD §7.2.4 選擇過渡方式。

### 10.1 方式 A / B 共同的前端改造步驟

- [ ] 登記子路徑(例如 `/notes/`)與 API 前綴(`/api/notes/`)
- [ ] `vite.config.ts` 設定 `base: '/notes/'`
- [ ] Router 改為 `createWebHistory(import.meta.env.BASE_URL)`,移除寫死的 `/notes` 前綴
- [ ] 依 §5 檢查所有以 `/` 開頭的資源路徑
- [ ] 將寫死的後端位址(例如 `http://server:5121/api/...`)改為 `/api/notes/...`
- [ ] 移除自建的登入頁與 Token 處理,改用共用套件(§6、§7)
- [ ] 後端:API 登記至 BFF 路由表,改由 `X-Internal-Token` 取得使用者身分(過渡期可用 `X-User-*` 標頭,見 PRD §14.1)

### 10.2 各方式差異

| 方式 | 前端靜態檔 | Gateway 設定 | 下一步 |
| --- | --- | --- | --- |
| **A. 遷入 Gateway** | 依 §9 部署到 `/srv/www/notes/` | 一般 SPA location | 停用舊前端容器 |
| **B. 轉發既有容器** | 仍由原容器提供(已用新 `base` 重新打包) | `location /notes/ { proxy_pass http://notesapp-frontend/; }` | 調整部署流程後轉為 A |
| **C. 獨立 port** | 不改 | 以獨立 port(如 `:8443`)整站轉發(目前無 DNS,無法用子網域) | 無法共用登入;僅用於無法修改的系統 |

> 方式 B 中 `proxy_pass` 結尾的 `/` 會去掉 `/notes/` 前綴再轉給容器,容器內 Nginx 設定不需修改。

### 10.3 遷移完成條件

- [ ] 經 `https://<gateway-host>/notes/` 可正常使用,重新整理任一頁面不會 404
- [ ] 使用入口網登入後進入不需再次登入
- [ ] 舊的對外 port(`5121`、`5122`)已對使用者網段關閉

---

## 11. 上線檢查清單

- [ ] 子路徑已登記,`base` 與子路徑一致
- [ ] 以 History 模式直接開啟深層頁面(例如 `/mes/work-orders/123`)並重新整理,頁面正常
- [ ] 無任何寫死的主機、port 或根路徑資源
- [ ] 使用共用套件處理 HTTP、CSRF、401 / 403、`me`
- [ ] 無 Token 或密碼存在瀏覽器儲存空間
- [ ] 目錄 / 選單 / Tab / 按鈕已登記在 `deploy/gateway-rbac.yaml`(§7.5.2),每個節點以 `includes` 綁定用到的 API,並在路由 `meta.permission`、Tab、按鈕以同一代碼控制顯示
- [ ] `VITE_*` 變數中沒有密鑰
- [ ] 錯誤畫面顯示 `requestId`
- [ ] 已在測試區經 Gateway 完整測試(非只在本機 dev server)
