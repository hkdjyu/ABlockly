// custom_blocks.js

function defineCustomBlocks(t) {
  Blockly.defineBlocksWithJsonArray([
    {
      "type": "arduino_setup",
      "message0": t.blockSetupMsg || "setup() %1 %2",
      "args0": [
        { "type": "input_dummy" },
        { "type": "input_statement", "name": "SETUP_BODY" }
      ],
      "colour": 230,
      "tooltip": "初始化設置，僅在啟動時執行一次"
    },
    {
      "type": "arduino_loop",
      "message0": t.blockLoopMsg || "loop() %1 %2",
      "args0": [
        { "type": "input_dummy" },
        { "type": "input_statement", "name": "LOOP_BODY" }
      ],
      "colour": 230,
      "tooltip": "主迴圈，不斷重複執行"
    },
    {
      "type": "esp32_pin_mode", 
      "message0": t.blockPinModeMsg || "設定腳位 %1 為 %2",
      "args0": [
        { "type": "field_dropdown", "name": "PIN", "options": [["2", "2"], ["4", "4"], ["5", "5"]] },
        { "type": "field_dropdown", "name": "MODE", "options": [["OUTPUT", "OUTPUT"], ["INPUT", "INPUT"]] }
      ],
      "previousStatement": null, 
      "nextStatement": null,     
      "colour": 120
    },

    // ========================================================
    // 專屬強型別變數積木
    // 加入變數型別約束，確保欄位不會抓到錯誤的變數名稱
    // ========================================================
    {
      "type": "var_declare_int",
      "message0": t.blockDeclareIntMsg || "宣告整數(int) %1 = %2",
      "args0": [
        { "type": "field_variable", "name": "VAR", "variableTypes": ["int"], "defaultType": "int" },
        { "type": "input_value", "name": "VALUE", "check": "Number" }
      ],
      "previousStatement": null,
      "nextStatement": null,
      "colour": 330
    },
    {
      "type": "var_set_int",
      "message0": t.blockSetIntMsg || "設定整數 %1 = %2",
      "args0": [
        { "type": "field_variable", "name": "VAR", "variableTypes": ["int"], "defaultType": "int" },
        { "type": "input_value", "name": "VALUE", "check": "Number" }
      ],
      "previousStatement": null,
      "nextStatement": null,
      "colour": 330
    },
    {
      "type": "var_get_int",
      "message0": t.blockGetIntMsg || "整數 %1",
      "args0": [
        { "type": "field_variable", "name": "VAR", "variableTypes": ["int"], "defaultType": "int" }
      ],
      "output": "Number",
      "colour": 330
    },

    {
      "type": "var_declare_float",
      "message0": t.blockDeclareFloatMsg || "宣告浮點數(float) %1 = %2",
      "args0": [
        { "type": "field_variable", "name": "VAR", "variableTypes": ["float"], "defaultType": "float" },
        { "type": "input_value", "name": "VALUE", "check": "Number" }
      ],
      "previousStatement": null,
      "nextStatement": null,
      "colour": 260
    },
    {
      "type": "var_set_float",
      "message0": t.blockSetFloatMsg || "設定浮點數 %1 = %2",
      "args0": [
        { "type": "field_variable", "name": "VAR", "variableTypes": ["float"], "defaultType": "float" },
        { "type": "input_value", "name": "VALUE", "check": "Number" }
      ],
      "previousStatement": null,
      "nextStatement": null,
      "colour": 260
    },
    {
      "type": "var_get_float",
      "message0": t.blockGetFloatMsg || "浮點數 %1",
      "args0": [
        { "type": "field_variable", "name": "VAR", "variableTypes": ["float"], "defaultType": "float" }
      ],
      "output": "Number",
      "colour": 260
    },

    {
      "type": "var_declare_string",
      "message0": t.blockDeclareStringMsg || "宣告文字(String) %1 = %2",
      "args0": [
        { "type": "field_variable", "name": "VAR", "variableTypes": ["String"], "defaultType": "String" },
        { "type": "input_value", "name": "VALUE", "check": "String" }
      ],
      "previousStatement": null,
      "nextStatement": null,
      "colour": 160
    },
    {
      "type": "var_set_string",
      "message0": t.blockSetStringMsg || "設定文字 %1 = %2",
      "args0": [
        { "type": "field_variable", "name": "VAR", "variableTypes": ["String"], "defaultType": "String" },
        { "type": "input_value", "name": "VALUE", "check": "String" }
      ],
      "previousStatement": null,
      "nextStatement": null,
      "colour": 160
    },
    {
      "type": "var_get_string",
      "message0": t.blockGetStringMsg || "文字 %1",
      "args0": [
        { "type": "field_variable", "name": "VAR", "variableTypes": ["String"], "defaultType": "String" }
      ],
      "output": "String",
      "colour": 160
    }
  ]);
}