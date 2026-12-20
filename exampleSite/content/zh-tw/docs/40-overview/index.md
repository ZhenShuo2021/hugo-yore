---
title: 概覽
slug: overview
weight: 40
date: 2026-01-15T14:45:00+08:00
lastmod: 2026-12-20T07:37:00+08:00
description: "Yore 是文字優先的 Hugo 主題，著重閱讀體驗與無障礙導覽，並以 swup.js 提供流暢的換頁。"
tags: ["concept", "introduction", "getting-started"]
---

為閱讀而生，不為裝飾。

Yore 是一款文字優先的 Hugo 主題，所有設計都以閱讀為出發點，並大幅優化無障礙瀏覽體驗。

## 選擇 Yore 的理由

文字優先是 Yore 的核心理念。相較於競品，Yore 的優點可以歸納如下：

- **閱讀優先**：高對比文字、無障礙面板、友善的無障礙設計、離線瀏覽、PDF 輸出與 llms.txt 輸出，一應俱全。
- **AI-Ready**：網站必須同時服務人類與 AI。Yore 支援每頁輸出 Markdown，並提供 llms.txt 網站索引，讓 AI 更有效率地取用內容。
- **流暢換頁**：使用 [swup.js](https://swup.js.org/) 的 client-side routing，免去換頁時的畫面刷新與卡頓。
- **維護輕鬆**：採用原生 HTML/CSS/JS 以減輕維護負擔，並內建主題 skill 檔案，清楚說明專案結構。
- **自由修改**：內建八種色彩主題與七個模板擴充點，並提供 CSS 自訂入口。基於 Hugo 的模板覆蓋機制，任何不符合需求的頁面都能自由覆寫。
- **建置效能**：Hugo 以 Go 語言開發，建置速度天生比 JS-based 框架快上數倍，也適用於大規模網站。

### 三種內容類型

支援部落格、文檔與相簿版面，你可以依區段指定[內容類型](../160-configuration/40-content-type/index.md)，各種用途都能妥善支援。

### 閱讀與無障礙

- 17:1 文字對比度，遠高於 WCAG AAA 等級要求的 7:1。
- 支援鍵盤焦點操作，landmark 結構讓螢幕閱讀器正確朗讀，不多讀也不少讀。
- 獨立的無障礙面板，讓讀者自行調整字體大小、行高、對比、動態效果與連結底線。
- 使用 [swup.js](https://swup.js.org/) 完成無縫銜接的換頁體驗。

### 高效建立大規模網站

Yore 使用 Hugo 框架，建置速度與可擴充性天生就優於其他 JS 框架，再加上大量利用快取，在眾多 Hugo 主題中表現突出。在 4000 頁的文件網站上，使用配備 8 GB 記憶體的 M1 MacBook Pro，Yore 的建置時間為 7.7 秒，詳見[效能測試](../960-benchmark/index.md)頁面。

### AI-Ready

AI 時代的文檔不只要方便人類閱讀，也要方便 AI 存取，才能發揮最大效益。Yore 支援頁面輸出 Markdown 格式，網站也支援 `llms.txt` 索引。詳見 [AI-Ready](../200-features/340-ai/index.md)。

### 多種輸出

Yore 支援多種輸出以滿足不同的使用需求。除了一般的網頁輸出與前面提到的 Markdown AI-Ready 輸出，Yore 也內建 [PDF 匯出功能](../200-features/300-pdf-export/index.md)，滿足文件長期保存與交付的需求。

此外，Yore 內建的 service worker 會快取檔案，即使在無網路的環境下仍能瀏覽網站。

### 文件與長文寫作工具

Yore 內建多種功能，協助你建立完善的文檔網站：

- 支援多語言網站和 RTL 佈局。
- [多版本](../200-features/520-versioning/index.md)讓單一網站提供多個版本的文件。
- [多作者](../200-features/120-authors/index.md)支援一篇文章設定多個作者。
- [搜尋](../200-features/280-search/index.md)可使用 Pagefind 或 Hugo 內建索引。
- [系列文章](../200-features/200-series/index.md)與[封存頁](../200-features/240-archive/index.md)整理大量文章。
- [反向連結](../200-features/360-backlinks/index.md)與[知識圖譜](../200-features/440-knowledge-graph/index.md)呈現文章之間的引用關係。
- [過期內容警告](../200-features/220-stale-warning/index.md)在文章長期未更新時提醒讀者。
- [頁面操作](../200-features/320-page-action/index.md)提供複製網址、複製 Markdown，以及前往儲存庫原始檔的連結。
- [短代碼](../240-shortcodes/_index.md)內建超過 30 個，涵蓋數學公式、圖表與 Mermaid 圖，每一種都經過 VoiceOver 無障礙相容性測試。

即使用不到某些功能也不必擔心，所有資產都是按需載入，不會載入未使用的內容。

### 部署

- 桌面版與行動版的 Lighthouse 皆為滿分。
- 圖片在建置時自動調整尺寸，優化網路傳輸。
- 提供預設的 [HTTP 標頭](../200-features/560-headers/index.md)模板，在 [HTTP Observatory](https://developer.mozilla.org/en-US/observatory/analyze?host=yore.zsl0621.cc) 取得 A+。
- 提供符合 GDPR 的 [Cookie 同意](../200-features/480-cookie-consent/index.md)橫幅。
- [Service Worker](../200-features/400-service-worker/index.md) 可快取資源以支援離線使用。
- 寬容的裝置支援，10 年前的 iPhone 8 也能正常瀏覽。

## 和其他工具比較

為了資訊透明，以下也列出不適合選擇 Yore 的情況：

- 上述優點都不切中你的需求。
- 需要有保障的開發支援，而 Yore 由單人維護。
- 網站需要大量複雜的 JavaScript 功能，複雜到原生 JS 無法滿足。
- 需要 Hugo 不支援的自訂功能，或擔心 Hugo 本身的維護負擔，例如模板規則不夠明確。

這四種情況其實都指向同一類工具，也就是老牌的 Docusaurus、VitePress 等文檔工具。

## 下一步

前往[快速開始](../80-getting-started/index.md)安裝主題，或瀏覽[功能](../200-features/_index.md)與[設定](../160-configuration/_index.md)頁面。
