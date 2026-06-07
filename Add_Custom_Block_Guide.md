# ABlockly 自定義積木開發指南

本指南說明如何在 ABlockly 專案中新增一顆自定義的 ESP32 硬體積木，並讓它能成功生成對應的 Arduino C 程式碼。

新增任何一顆積木，都必須嚴格遵守以下 **4 個標準步驟**。

---

## 步驟 1：定義積木外觀 (`custom_blocks.js`)

決定積木的形狀、顏色、文字與輸入插槽。我們使用 JSON 格式來定義，並透過 `t` 變數引入多語系翻譯。

**範例：新增「延遲 (Delay)」積木**
在 `Blockly.defineBlocksWithJsonArray` 的陣列中加入新的 JSON 物件：

```javascript
{
  "type": "esp32_delay",           // 積木的唯一 ID
  "message0": t.blockDelayMsg,     // 顯示文字 (透過字典)
  "args0": [
    {
      "type": "field_number",      // 數字輸入框
      "name": "TIME",
      "value": 1000,               // 預設值為 1000
      "min": 0                     // 限制最小值為 0
    }
  ],
  "previousStatement": null,       // 允許上方連接 (Statement積木)
  "nextStatement": null,           // 允許下方連接
  "colour": 120,                   // ESP32 分類顏色
  "tooltip": t.blockDelayTooltip   // 提示文字
}
```

---

## 步驟 2：新增多語系翻譯 (`translations.js`)

在字典檔中，為剛剛在積木外觀中使用的變數（例如 `blockDelayMsg`）設定中英文翻譯。

在 `translations.js` 的 `zh-hant` 與 `en` 區塊中分別加入：

```javascript
// 在 'zh-hant' 區塊加入：
blockDelayMsg: "延遲 %1 毫秒",
blockDelayTooltip: "暫停程式執行指定的毫秒數",

// 在 'en' 區塊加入：
blockDelayMsg: "Delay %1 milliseconds",
blockDelayTooltip: "Pause the program for the specified milliseconds",
```

---

## 步驟 3：將積木加入工具箱 (`toolbox.js`)

積木定義好後，必須放入左側的工具箱分類中，使用者才能拿得到。

在 `toolbox.js` 中找到對應的分類（如 ESP32 硬體），並將積木的 `type` 加入 `contents` 陣列：

```javascript
{
  "kind": "category",
  "name": t.catESP32,
  "colour": "120",
  "contents": [
    { "kind": "block", "type": "esp32_pin_mode" },
    { "kind": "block", "type": "esp32_delay" } // <--- 新增這一行
  ]
}
```

---

## 步驟 4：撰寫程式碼生成器 (`custom_generator.js`)

最後，告訴 Blockly 這顆積木應該被翻譯成哪一段 Arduino C 程式碼。

在 `custom_generator.js` 的最下方加入這段翻譯邏輯：

```javascript
Blockly.Arduino.forBlock['esp32_delay'] = function(block) {
  // 1. 取得使用者輸入的值 (注意這裡使用的是 field_number 的 name)
  const time = block.getFieldValue('TIME');
  
  // 2. 組裝成 C 代碼字串 (記得加上分號與換行)
  const code = 'delay(' + time + ');\n';
  
  // 3. 回傳代碼 (因為這是一個執行指令，直接回傳字串即可)
  return code;
};
```

---

## 💡 開發進階提示：積木的兩大類型

在開發積木時，最重要的決定是這顆積木屬於「**指令 (Statement)**」還是「**數值 (Value)**」：

1. **指令積木 (Statement Block)：**
   * **特徵：** 上下有缺口，可以和別的積木拼在一起（如：設定腳位、延遲、If 判斷）。
   * **JSON 設定：** 必須包含 `"previousStatement": null` 與 `"nextStatement": null`。
   * **Generator 回傳：** 直接回傳字串 `return code;`。

2. **數值積木 (Value Block)：**
   * **特徵：** 左側有凸起，必須塞進別的積木的凹槽裡（如：讀取腳位狀態、數學數字）。
   * **JSON 設定：** 必須包含 `"output": null` (取代 previous/next Statement)。
   * **Generator 回傳：** 必須回傳一個陣列，包含代碼與優先級：`return [code, Blockly.Arduino.ORDER_ATOMIC];`。
