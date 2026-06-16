// toolbox.js

// 新增 workspace 參數來偵測目前的變數狀態
function getToolbox(t, workspace = null) {
  
  // 檢查目前工作區是否有對應型別的變數
  const intVariables = workspace ? workspace.getVariablesOfType('int') : [];
  const floatVariables = workspace ? workspace.getVariablesOfType('float') : [];
  const stringVariables = workspace ? workspace.getVariablesOfType('String') : [];
  const procedureVariables = [];
  if (workspace && workspace.getAllBlocks) {
    workspace.getAllBlocks(false).forEach(block => {
      if (block.type !== 'procedures_defnoreturn' && block.type !== 'procedures_defreturn') {
        return;
      }

      const parameterModels = typeof block.getVarModels === 'function'
        ? block.getVarModels()
        : (Array.isArray(block.argumentVarModels_) ? block.argumentVarModels_ : []);

      parameterModels.forEach(parameterModel => {
        if (parameterModel) {
          procedureVariables.push(parameterModel);
        }
      });
    });
  }

  const allVariables = workspace
    ? [...workspace.getVariableMap().getAllVariables(), ...procedureVariables]
    : [];
  const uniqueVariables = [];
  const seenVariableIds = new Set();
  allVariables.forEach(variable => {
    if (!variable || !variable.getId) return;
    if (seenVariableIds.has(variable.getId())) return;
    seenVariableIds.add(variable.getId());
    uniqueVariables.push(variable);
  });
  const otherVariables = uniqueVariables.filter(v => !['int', 'float', 'String'].includes(v.type));

  const hasInt = intVariables.length > 0;
  const hasFloat = floatVariables.length > 0;
  const hasString = stringVariables.length > 0;
  const hasOther = otherVariables.length > 0;

  function createVariableField(variableModel) {
    return variableModel ? { "VAR": { "name": variableModel.name, "type": variableModel.type } } : undefined;
  }

  const intVariableField = createVariableField(intVariables[intVariables.length - 1]);
  const floatVariableField = createVariableField(floatVariables[floatVariables.length - 1]);
  const stringVariableField = createVariableField(stringVariables[stringVariables.length - 1]);

  // 動態組合變數分類的內容
  const variableContents = [];

  // --- 整數 (int) 區塊 ---
  variableContents.push({ "kind": "label", "text": t.catVariablesInt || "-- 整數 (int) --" });
  variableContents.push({ "kind": "button", "text": t.createIntVar || "➕ 建立新變數 (整數)...", "callbackKey": "CREATE_INT_VAR" });
  if (hasInt) {
    variableContents.push({ "kind": "button", "text": t.renameIntVar || "✎ 重新命名變數 (整數)...", "callbackKey": "RENAME_INT_VAR" });
    variableContents.push({ "kind": "button", "text": t.deleteIntVar || "❌ 刪除變數 (整數)...", "callbackKey": "DELETE_INT_VAR" }); 
    variableContents.push({ "kind": "block", "type": "var_declare_int", "fields": intVariableField, "inputs": { "VALUE": { "shadow": { "type": "math_number", "fields": { "NUM": 0 } } } } });
    variableContents.push({ "kind": "block", "type": "var_set_int", "fields": intVariableField });
    variableContents.push({ "kind": "block", "type": "var_get_int", "fields": intVariableField });
  }

  // --- 浮點數 (float) 區塊 ---
  variableContents.push({ "kind": "label", "text": t.catVariablesFloat || "-- 浮點數 (float) --" });
  variableContents.push({ "kind": "button", "text": t.createFloatVar || "➕ 建立新變數 (浮點數)...", "callbackKey": "CREATE_FLOAT_VAR" });
  if (hasFloat) {
    variableContents.push({ "kind": "button", "text": t.renameFloatVar || "✎ 重新命名變數 (浮點數)...", "callbackKey": "RENAME_FLOAT_VAR" });
    variableContents.push({ "kind": "button", "text": t.deleteFloatVar || "❌ 刪除變數 (浮點數)...", "callbackKey": "DELETE_FLOAT_VAR" });
    variableContents.push({ "kind": "block", "type": "var_declare_float", "fields": floatVariableField, "inputs": { "VALUE": { "shadow": { "type": "math_number", "fields": { "NUM": 0.0 } } } } });
    variableContents.push({ "kind": "block", "type": "var_set_float", "fields": floatVariableField });
    variableContents.push({ "kind": "block", "type": "var_get_float", "fields": floatVariableField });
  }

  // --- 文字 (String) 區塊 ---
  variableContents.push({ "kind": "label", "text": t.catVariablesString || "-- 文字 (String) --" });
  variableContents.push({ "kind": "button", "text": t.createStringVar || "➕ 建立新變數 (文字)...", "callbackKey": "CREATE_STRING_VAR" });
  if (hasString) {
    variableContents.push({ "kind": "button", "text": t.renameStringVar || "✎ 重新命名變數 (文字)...", "callbackKey": "RENAME_STRING_VAR" });
    variableContents.push({ "kind": "button", "text": t.deleteStringVar || "❌ 刪除變數 (文字)...", "callbackKey": "DELETE_STRING_VAR" });
    variableContents.push({ "kind": "block", "type": "var_declare_string", "fields": stringVariableField, "inputs": { "VALUE": { "shadow": { "type": "text", "fields": { "TEXT": "" } } } } });
    variableContents.push({ "kind": "block", "type": "var_set_string", "fields": stringVariableField });
    variableContents.push({ "kind": "block", "type": "var_get_string", "fields": stringVariableField });
  }

  // --- 全部變數 (其他型別) 區塊 ---
  variableContents.push({ "kind": "label", "text": t.catVariablesAll || "-- 全部變數 --" });
  if (hasOther) {
    const otherVariableField = createVariableField(otherVariables[otherVariables.length - 1]);
    variableContents.push({ "kind": "block", "type": "variables_set", "fields": otherVariableField });

    const sortedOtherVariables = [...otherVariables].sort((a, b) => a.name.localeCompare(b.name));
    sortedOtherVariables.forEach(variableModel => {
      variableContents.push({
        "kind": "block",
        "type": "variables_get",
        "fields": createVariableField(variableModel)
      });
    });
  }

  return {
    "kind": "categoryToolbox",
    "contents": [
      {
        "kind": "category",
        "name": t.catArduino || "Arduino 核心",
        "colour": "20",
        "contents": [
          { "kind": "block", "type": "arduino_setup" },
          { "kind": "block", "type": "arduino_loop" }
        ]
      },
      {
        "kind": "category",
        "name": t.catLogic,
        "colour": "210",
        "contents": [
          { "kind": "block", "type": "controls_if" },
          { "kind": "block", "type": "logic_compare" },
          { "kind": "block", "type": "logic_operation" },
          { "kind": "block", "type": "logic_negate" },
          { "kind": "block", "type": "logic_boolean" },
          { "kind": "block", "type": "logic_null" }
        ]
      },
      {
        "kind": "category",
        "name": t.catLoop || "迴圈",
        "colour": "120",
        "contents": [
          { "kind": "block", "type": "controls_repeat_ext", "inputs": { "TIMES": { "shadow": { "type": "math_number", "fields": { "NUM": 10 } } } } },
          { "kind": "block", "type": "controls_whileUntil" },
          { "kind": "block", "type": "controls_for" },
          { "kind": "block", "type": "controls_flow_statements" }
        ]
      },
      {
        "kind": "category",
        "name": t.catMath,
        "colour": "230",
        "contents": [
          { "kind": "block", "type": "math_number", "fields": { "NUM": 0 } },
          { "kind": "block", "type": "math_arithmetic", "inputs": { "A": { "shadow": { "type": "math_number", "fields": { "NUM": 1 } } }, "B": { "shadow": { "type": "math_number", "fields": { "NUM": 1 } } } } },
          { "kind": "block", "type": "math_modulo", "inputs": { "DIVIDEND": { "shadow": { "type": "math_number", "fields": { "NUM": 64 } } }, "DIVISOR": { "shadow": { "type": "math_number", "fields": { "NUM": 10 } } } } }
        ]
      },
      {
        "kind": "category",
        "name": t.catText || "文字",
        "colour": "160",
        "contents": [
          { "kind": "block", "type": "text", "fields": { "TEXT": "Hello ESP32" } },
          { "kind": "block", "type": "text_join" },
          { "kind": "block", "type": "text_length" }
        ]
      },
      {
        "kind": "category",
        "name": t.catVariables || "變數",
        "colour": "330",
        // 使用我們上方動態產生的內容
        "contents": variableContents 
      },
      {
        "kind": "category",
        "name": t.catFunctions || "函式",
        "custom": "PROCEDURE",
        "colour": "290"
      },
      {
        "kind": "category",
        "name": t.catESP32,
        "colour": "120",
        "contents": [
          { "kind": "block", "type": "esp32_pin_mode" }
        ]
      },
      {
        "kind": "category",
        "name": t.catArrays || "Arrays",
        "colour": "260",
        "disabled": true,
        "contents": [
          {
            "kind": "category",
            "name": t.arrCatCreate || "創建",
            "contents": [
              {
                "kind": "block",
                "type": "arrays_set_number_list",
                "inputs": {
                  "VALUES": {
                    "shadow": { "type": "lists_create_with" }
                  }
                }
              },
              {
                "kind": "block",
                "type": "arrays_set_text_list",
                "inputs": {
                  "VALUES": {
                    "shadow": { "type": "lists_create_with" }
                  }
                }
              },
              { "kind": "block", "type": "arrays_empty_array" }
            ]
          },
          {
            "kind": "category",
            "name": t.arrCatRead || "讀取",
            "contents": [
              { "kind": "block", "type": "arrays_length" },
              {
                "kind": "block",
                "type": "arrays_get_at",
                "inputs": {
                  "INDEX": {
                    "shadow": { "type": "math_number", "fields": { "NUM": 0 } }
                  }
                }
              },
              {
                "kind": "block",
                "type": "arrays_get_remove_at",
                "inputs": {
                  "INDEX": {
                    "shadow": { "type": "math_number", "fields": { "NUM": 0 } }
                  }
                }
              },
              { "kind": "block", "type": "arrays_get_remove_first" },
              { "kind": "block", "type": "arrays_get_remove_last" },
              { "kind": "block", "type": "arrays_get_random" }
            ]
          },
          {
            "kind": "category",
            "name": t.arrCatModify || "修改",
            "contents": [
              {
                "kind": "block",
                "type": "arrays_set_at",
                "inputs": {
                  "INDEX": {
                    "shadow": { "type": "math_number", "fields": { "NUM": 0 } }
                  }
                }
              },
              { "kind": "block", "type": "arrays_add_end" },
              { "kind": "block", "type": "arrays_remove_last" },
              { "kind": "block", "type": "arrays_remove_first" },
              { "kind": "block", "type": "arrays_insert_beginning" },
              {
                "kind": "block",
                "type": "arrays_insert_at",
                "inputs": {
                  "INDEX": {
                    "shadow": { "type": "math_number", "fields": { "NUM": 0 } }
                  }
                }
              },
              {
                "kind": "block",
                "type": "arrays_remove_at",
                "inputs": {
                  "INDEX": {
                    "shadow": { "type": "math_number", "fields": { "NUM": 0 } }
                  }
                }
              }
            ]
          },
          {
            "kind": "category",
            "name": t.arrCatOperate || "操作",
            "contents": [
              { "kind": "block", "type": "arrays_index_of" },
              { "kind": "block", "type": "arrays_reverse" }
            ]
          },
          {
            "kind": "category",
            "name": t.arrCatDelete || "刪除",
            "contents": [
              { "kind": "block", "type": "arrays_delete" }
            ]
          }
        ]
      },
    ]
  };
}