// toolbox.js

function getToolbox(t) {
  return {
    "kind": "categoryToolbox",
    "contents": [
      // Arduino基礎
      {
        "kind": "category",
        "name": t.catArduino,
        "colour": "20",
        "contents": [
          { "kind": "block", "type": "arduino_setup" },
          { "kind": "block", "type": "arduino_loop" }
        ]
      },
      // 基本邏輯分類
      {
        "kind": "category",
        "name": t.catLogic,
        "colour": "210",
        "contents": [
          { "kind": "block", "type": "controls_if" },
          { "kind": "block", "type": "logic_compare" },
          { "kind": "block", "type": "logic_operation" }, // 新增：AND / OR
          { "kind": "block", "type": "logic_negate" },    // 新增：邏輯非
          { "kind": "block", "type": "logic_boolean" },   // 新增：True / False
          { "kind": "block", "type": "logic_null" }       // 可選：Null 常數
        ]
      },
      // 數學分類
      {
        "kind": "category",
        "name": t.catMath,
        "colour": "230",
        "contents": [
          {
            "kind": "block",
            "type": "math_number",
            "fields": { "NUM": 0 }
          }
        ]
      },
      // ESP32 硬體分類
      {
        "kind": "category",
        "name": t.catESP32,
        "colour": "120",
        "contents": [
          { "kind": "block", "type": "esp32_pin_mode" }
        ]
      }
    ]
  };
}