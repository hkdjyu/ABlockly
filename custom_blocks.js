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
    },

    // ========================================================
    // 陣列 (Arrays) 積木
    // ========================================================
    {
      "type": "arrays_set_number_list",
      "message0": t.arrSetNumberList || "set %1 to %2",
      "args0": [
        { "type": "field_variable", "name": "LIST", "variableTypes": ["NumberArray"], "defaultType": "NumberArray" },
        { "type": "input_value", "name": "VALUES", "check": "Array" }
      ],
      "previousStatement": null,
      "nextStatement": null,
      "colour": 260
    },
    {
      "type": "arrays_set_text_list",
      "message0": t.arrSetTextList || "set %1 to %2",
      "args0": [
        { "type": "field_variable", "name": "LIST", "variableTypes": ["TextArray"], "defaultType": "TextArray" },
        { "type": "input_value", "name": "VALUES", "check": "Array" }
      ],
      "previousStatement": null,
      "nextStatement": null,
      "colour": 260
    },
    {
      "type": "arrays_empty_array",
      "message0": t.arrEmptyArray || "empty array",
      "output": "Array",
      "colour": 260
    },
    {
      "type": "arrays_length",
      "message0": t.arrLength || "length of array %1",
      "args0": [
        { "type": "field_variable", "name": "LIST", "variableTypes": ["NumberArray", "TextArray"], "defaultType": "NumberArray" }
      ],
      "output": "Number",
      "colour": 260
    },
    {
      "type": "arrays_get_at",
      "message0": t.arrGetAt || "%1 get value at %2",
      "args0": [
        { "type": "field_variable", "name": "LIST", "variableTypes": ["NumberArray", "TextArray"], "defaultType": "NumberArray" },
        { "type": "input_value", "name": "INDEX", "check": "Number" }
      ],
      "output": null,
      "colour": 260
    },
    {
      "type": "arrays_get_remove_at",
      "message0": t.arrGetRemoveAt || "%1 get and remove value at %2",
      "args0": [
        { "type": "field_variable", "name": "LIST", "variableTypes": ["NumberArray", "TextArray"], "defaultType": "NumberArray" },
        { "type": "input_value", "name": "INDEX", "check": "Number" }
      ],
      "output": null,
      "colour": 260
    },
    {
      "type": "arrays_get_remove_first",
      "message0": t.arrGetRemoveFirst || "get and remove first value from %1",
      "args0": [
        { "type": "field_variable", "name": "LIST", "variableTypes": ["NumberArray", "TextArray"], "defaultType": "NumberArray" }
      ],
      "output": null,
      "colour": 260
    },
    {
      "type": "arrays_get_remove_last",
      "message0": t.arrGetRemoveLast || "get and remove last value from %1",
      "args0": [
        { "type": "field_variable", "name": "LIST", "variableTypes": ["NumberArray", "TextArray"], "defaultType": "NumberArray" }
      ],
      "output": null,
      "colour": 260
    },
    {
      "type": "arrays_get_random",
      "message0": t.arrGetRandom || "get random value from %1",
      "args0": [
        { "type": "field_variable", "name": "LIST", "variableTypes": ["NumberArray", "TextArray"], "defaultType": "NumberArray" }
      ],
      "output": null,
      "colour": 260
    },
    {
      "type": "arrays_set_at",
      "message0": t.arrSetAt || "%1 set value at %2 to %3",
      "args0": [
        { "type": "field_variable", "name": "LIST", "variableTypes": ["NumberArray", "TextArray"], "defaultType": "NumberArray" },
        { "type": "input_value", "name": "INDEX", "check": "Number" },
        { "type": "input_value", "name": "VALUE" }
      ],
      "previousStatement": null,
      "nextStatement": null,
      "colour": 260
    },
    {
      "type": "arrays_add_end",
      "message0": t.arrAddEnd || "%1 add value %2 to end",
      "args0": [
        { "type": "field_variable", "name": "LIST", "variableTypes": ["NumberArray", "TextArray"], "defaultType": "NumberArray" },
        { "type": "input_value", "name": "VALUE" }
      ],
      "previousStatement": null,
      "nextStatement": null,
      "colour": 260
    },
    {
      "type": "arrays_remove_last",
      "message0": t.arrRemoveLast || "remove last value from %1",
      "args0": [
        { "type": "field_variable", "name": "LIST", "variableTypes": ["NumberArray", "TextArray"], "defaultType": "NumberArray" }
      ],
      "previousStatement": null,
      "nextStatement": null,
      "colour": 260
    },
    {
      "type": "arrays_remove_first",
      "message0": t.arrRemoveFirst || "remove first value from %1",
      "args0": [
        { "type": "field_variable", "name": "LIST", "variableTypes": ["NumberArray", "TextArray"], "defaultType": "NumberArray" }
      ],
      "previousStatement": null,
      "nextStatement": null,
      "colour": 260
    },
    {
      "type": "arrays_insert_beginning",
      "message0": t.arrInsertBeginning || "%1 insert %2 at beginning",
      "args0": [
        { "type": "field_variable", "name": "LIST", "variableTypes": ["NumberArray", "TextArray"], "defaultType": "NumberArray" },
        { "type": "input_value", "name": "VALUE" }
      ],
      "previousStatement": null,
      "nextStatement": null,
      "colour": 260
    },
    {
      "type": "arrays_insert_at",
      "message0": t.arrInsertAt || "%1 insert at %2 value %3",
      "args0": [
        { "type": "field_variable", "name": "LIST", "variableTypes": ["NumberArray", "TextArray"], "defaultType": "NumberArray" },
        { "type": "input_value", "name": "INDEX", "check": "Number" },
        { "type": "input_value", "name": "VALUE" }
      ],
      "previousStatement": null,
      "nextStatement": null,
      "colour": 260
    },
    {
      "type": "arrays_remove_at",
      "message0": t.arrRemoveAt || "%1 remove value at %2",
      "args0": [
        { "type": "field_variable", "name": "LIST", "variableTypes": ["NumberArray", "TextArray"], "defaultType": "NumberArray" },
        { "type": "input_value", "name": "INDEX", "check": "Number" }
      ],
      "previousStatement": null,
      "nextStatement": null,
      "colour": 260
    },
    {
      "type": "arrays_index_of",
      "message0": t.arrIndexOf || "%1 find index of %2",
      "args0": [
        { "type": "field_variable", "name": "LIST", "variableTypes": ["NumberArray", "TextArray"], "defaultType": "NumberArray" },
        { "type": "input_value", "name": "VALUE" }
      ],
      "output": "Number",
      "colour": 260
    },
    {
      "type": "arrays_reverse",
      "message0": t.arrReverse || "reverse %1",
      "args0": [
        { "type": "field_variable", "name": "LIST", "variableTypes": ["NumberArray", "TextArray"], "defaultType": "NumberArray" }
      ],
      "previousStatement": null,
      "nextStatement": null,
      "colour": 260
    },
    {
      "type": "arrays_delete",
      "message0": t.arrDelete || "delete %1",
      "args0": [
        { "type": "field_variable", "name": "LIST", "variableTypes": ["NumberArray", "TextArray"], "defaultType": "NumberArray" }
      ],
      "previousStatement": null,
      "nextStatement": null,
      "colour": 260
    }
  ]);
}