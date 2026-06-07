// custom_blocks.js

// 將積木定義包裝成函數，接收翻譯字典 (t)
function defineCustomBlocks(t) {
  Blockly.defineBlocksWithJsonArray([
    // 基礎 Setup 函式積木
    {
      "type": "arduino_setup",
      "tooltip": "",
      "helpUrl": "",
      "message0": t.arduinoSetup, // 使用字典裡的訊息
      "args0": [
        {
          "type": "input_statement",
          "name": "SETUP_BODY"
        }
      ],
      "colour": 20
    },
    // 基礎 Loop 函式積木
    {
      "type": "arduino_loop",
      "tooltip": "",
      "helpUrl": "",
      "message0": t.arduinoLoop, // 使用字典裡的訊息
      "args0": [
        {
          "type": "input_statement",
          "name": "LOOP_BODY"
        }
      ],
      "colour": 20
    },

    // ESP32 設定腳位模式積木
    {
      "type": "esp32_pin_mode", 
      "message0": t.blockPinModeMsg, // 使用字典裡的訊息 (包含 %1 和 %2)
      "args0": [
        {
          "type": "field_dropdown", 
          "name": "PIN",
          "options": [
            ["2", "2"], ["4", "4"], ["5", "5"], ["12", "12"], ["13", "13"], ["14", "14"]
          ]
        },
        {
          "type": "field_dropdown", 
          "name": "MODE",
          "options": [
            [t.blockPinModeOut, "OUTPUT"], // 下拉選單顯示文字使用字典
            [t.blockPinModeIn, "INPUT"]    // 下拉選單顯示文字使用字典
          ]
        }
      ],
      "previousStatement": null, 
      "nextStatement": null,     
      "colour": 120,             
      "tooltip": t.blockPinModeTooltip // 提示文字使用字典
    }
  ]);
}