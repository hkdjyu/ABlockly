// ==========================================================
// 1. 建立專屬於 Arduino 的程式碼生成器引擎與基礎設定
// ==========================================================
Blockly.Arduino = new Blockly.Generator('Arduino');

// 定義 C 語言完整的運算子優先級
Blockly.Arduino.ORDER_ATOMIC = 0;
Blockly.Arduino.ORDER_UNARY_POSTFIX = 1;
Blockly.Arduino.ORDER_UNARY_PREFIX = 2;
Blockly.Arduino.ORDER_MULTIPLICATIVE = 3;
Blockly.Arduino.ORDER_ADDITIVE = 4;
Blockly.Arduino.ORDER_SHIFT = 5;
Blockly.Arduino.ORDER_RELATIONAL = 6;
Blockly.Arduino.ORDER_EQUALITY = 7;
Blockly.Arduino.ORDER_BITWISE_AND = 8;
Blockly.Arduino.ORDER_BITWISE_XOR = 9;
Blockly.Arduino.ORDER_BITWISE_OR = 10;
Blockly.Arduino.ORDER_LOGICAL_AND = 11;
Blockly.Arduino.ORDER_LOGICAL_OR = 12;
Blockly.Arduino.ORDER_CONDITIONAL = 13;
Blockly.Arduino.ORDER_ASSIGNMENT = 14;
Blockly.Arduino.ORDER_NONE = 99;

Blockly.Arduino.init = function(workspace) {};

function getLocalVariableIds(workspace) {
  const localIds = new Set();
  if (!workspace || !workspace.getAllBlocks) return localIds;

  workspace.getAllBlocks(false).forEach(function(block) {
    if (block.type === 'controls_for' || block.type === 'controls_forEach') {
      const variableModel = typeof block.getField === 'function' && block.getField('VAR') && block.getField('VAR').getVariable
        ? block.getField('VAR').getVariable()
        : null;
      if (variableModel && typeof variableModel.getId === 'function') {
        localIds.add(variableModel.getId());
      }
      return;
    }

    if (block.type !== 'procedures_defnoreturn' && block.type !== 'procedures_defreturn') {
      return;
    }

    const parameterModels = typeof block.getVarModels === 'function'
      ? block.getVarModels()
      : (Array.isArray(block.argumentVarModels_) ? block.argumentVarModels_ : []);

    parameterModels.forEach(function(parameterModel) {
      if (parameterModel && typeof parameterModel.getId === 'function') {
        localIds.add(parameterModel.getId());
      }
    });
  });

  return localIds;
}

Blockly.Arduino.finish = function(code) {
  const workspace = Blockly.getMainWorkspace();
  if (!workspace) return code;

  // ==========================================
  // [新增] 1. 掃描並宣告所有全域變數
  // ==========================================
  const parameterVariableIds = getLocalVariableIds(workspace);
  const allVariables = workspace.getAllVariables().filter(function(variable) {
    return !parameterVariableIds.has(variable.getId());
  });
  const hasArrayVariable = allVariables.some(function(variable) {
    return variable.type === 'NumberArray' || variable.type === 'TextArray';
  });

  function mapVariableTypeToCode(type) {
    switch (type) {
      case 'int':
        return 'int';
      case 'float':
        return 'float';
      case 'String':
        return 'String';
      case 'NumberArray':
        return 'std::vector<float>';
      case 'TextArray':
        return 'std::vector<String>';
      default:
        return 'int';
    }
  }

  let globalVarCode = '';
  
  allVariables.forEach(function(variable) {
    // 取得我們在 toolbox 建立時指定的型別 (int, float, String, NumberArray, TextArray)
    const type = mapVariableTypeToCode(variable.type || 'int');
    // 與各個變數積木共用同一套名稱轉換規則，避免中文名稱前後不一致。
    const safeName = typeof getSafeVarName === 'function'
      ? getSafeVarName(variable.name)
      : variable.name.replace(/[^a-zA-Z0-9_]/g, '_');
    
    // 生成宣告代碼，例如：int myVar;
    globalVarCode += type + ' ' + safeName + ';\n';
  });

  if (globalVarCode !== '') {
    globalVarCode += '\n'; // 加一個空行讓版面好看
  }

  // ==========================================
  // 2. 處理自訂函式、Setup 與 Loop
  // ==========================================
  const allBlocks = workspace.getTopBlocks(false);
  let procedureCode = '';
  let setupCode = '';
  let loopCode = '';

  allBlocks.forEach(function(block) {
    if (block.type === 'procedures_defnoreturn' || block.type === 'procedures_defreturn') {
      procedureCode += Blockly.Arduino.blockToCode(block) + '\n';
    } else if (block.type === 'arduino_setup') {
      setupCode = Blockly.Arduino.blockToCode(block);
    } else if (block.type === 'arduino_loop') {
      loopCode = Blockly.Arduino.blockToCode(block);
    }
  });

  if (procedureCode !== '') {
    procedureCode += '\n';
  }

  // ==========================================
  // 3. 最終組裝：變數宣告 -> 自訂函式 -> Setup -> Loop
  // ==========================================
  const includeCode = hasArrayVariable ? '#include <vector>\n#include <algorithm>\n\n' : '';
  return includeCode + globalVarCode + procedureCode + setupCode + '\n' + loopCode;
};

Blockly.Arduino.scrub_ = function(block, code, opt_thisOnly) {
  if (block.type === 'arduino_setup' || block.type === 'arduino_loop') {
    return code;
  }
  const nextBlock = (block.nextConnection && block.nextConnection.targetBlock()) ? block.nextConnection.targetBlock() : null;
  const nextCode = (opt_thisOnly || !nextBlock) ? '' : Blockly.Arduino.blockToCode(nextBlock);
  return code + nextCode;
};

Blockly.Arduino.scrubNakedValue = function(line) {
  return line + ';\n';
};

// ==========================================================
// 2. ABlockly 自定義積木的 C 程式碼翻譯規則
// ==========================================================

Blockly.Arduino.forBlock['esp32_pin_mode'] = function(block) {
  const pin = block.getFieldValue('PIN');
  const mode = block.getFieldValue('MODE');
  return 'pinMode(' + pin + ', ' + mode + ');\n';
};

Blockly.Arduino.forBlock['arduino_setup'] = function(block) {
  return 'void setup() {\n' + Blockly.Arduino.statementToCode(block, 'SETUP_BODY') + '}\n';
};

Blockly.Arduino.forBlock['arduino_loop'] = function(block) {
  return 'void loop() {\n' + Blockly.Arduino.statementToCode(block, 'LOOP_BODY') + '}\n';
};