// blockly_generator.js

// ==========================================================
// 官方基礎積木的 C 程式碼翻譯規則
// ==========================================================

// --------------------------- [ 1. 邏輯區 ] ---------------------------

// (1) 邏輯比較積木 (logic_compare)
Blockly.Arduino.forBlock['logic_compare'] = function(block) {
  const OPERATORS = { 'EQ': '==', 'NEQ': '!=', 'LT': '<', 'LTE': '<=', 'GT': '>', 'GTE': '>=' };
  const op = OPERATORS[block.getFieldValue('OP')];
  const order = (op == '==' || op == '!=') ? Blockly.Arduino.ORDER_EQUALITY : Blockly.Arduino.ORDER_RELATIONAL;
  const argument0 = Blockly.Arduino.valueToCode(block, 'A', order) || '0';
  const argument1 = Blockly.Arduino.valueToCode(block, 'B', order) || '0';
  return [argument0 + ' ' + op + ' ' + argument1, order];
};

// (2) 邏輯操作積木 (logic_operation: AND / OR)
Blockly.Arduino.forBlock['logic_operation'] = function(block) {
  const operator = (block.getFieldValue('OP') == 'AND') ? '&&' : '||';
  const order = (operator == '&&') ? Blockly.Arduino.ORDER_LOGICAL_AND : Blockly.Arduino.ORDER_LOGICAL_OR;
  const argument0 = Blockly.Arduino.valueToCode(block, 'A', order) || 'false';
  const argument1 = Blockly.Arduino.valueToCode(block, 'B', order) || 'false';
  return [argument0 + ' ' + operator + ' ' + argument1, order];
};

// (3) 邏輯非積木 (logic_negate)
Blockly.Arduino.forBlock['logic_negate'] = function(block) {
  const argument0 = Blockly.Arduino.valueToCode(block, 'BOOL', Blockly.Arduino.ORDER_UNARY_PREFIX) || 'true';
  return ['!' + argument0, Blockly.Arduino.ORDER_UNARY_PREFIX];
};

// (4) 布林值常數 (logic_boolean)
Blockly.Arduino.forBlock['logic_boolean'] = function(block) {
  const code = (block.getFieldValue('BOOL') == 'TRUE') ? 'true' : 'false';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

// (5) Null 常數 (logic_null)
Blockly.Arduino.forBlock['logic_null'] = function(block) {
  return ['NULL', Blockly.Arduino.ORDER_ATOMIC]; // C 語言習慣用大寫 NULL
};

// (6) 條件判斷積木 (controls_if)
Blockly.Arduino.forBlock['controls_if'] = function(block) {
  let n = 0;
  let code = '', branchCode, conditionCode;
  do {
    conditionCode = Blockly.Arduino.valueToCode(block, 'IF' + n, Blockly.Arduino.ORDER_NONE) || 'false';
    branchCode = Blockly.Arduino.statementToCode(block, 'DO' + n);
    if (n > 0) {
      code += ' else if (' + conditionCode + ') {\n' + branchCode + '}';
    } else {
      code += 'if (' + conditionCode + ') {\n' + branchCode + '}';
    }
    n++;
  } while (block.getInput('IF' + n));
  if (block.getInput('ELSE')) {
    branchCode = Blockly.Arduino.statementToCode(block, 'ELSE');
    code += ' else {\n' + branchCode + '}';
  }
  return code + '\n';
};


// --------------------------- [ 2. 數學區 ] ---------------------------

// (7) 基礎數字積木 (math_number)
Blockly.Arduino.forBlock['math_number'] = function(block) {
  const number = block.getFieldValue('NUM');
  return [number, Blockly.Arduino.ORDER_ATOMIC];
};

// (8) 數學四則運算 (math_arithmetic)
Blockly.Arduino.forBlock['math_arithmetic'] = function(block) {
  const OPERATORS = {
    'ADD': [' + ', Blockly.Arduino.ORDER_ADDITIVE],
    'MINUS': [' - ', Blockly.Arduino.ORDER_ADDITIVE],
    'MULTIPLY': [' * ', Blockly.Arduino.ORDER_MULTIPLICATIVE],
    'DIVIDE': [' / ', Blockly.Arduino.ORDER_MULTIPLICATIVE],
    'POWER': [null, Blockly.Arduino.ORDER_NONE] // C語言需使用 pow() 函數
  };
  const tuple = OPERATORS[block.getFieldValue('OP')];
  const operator = tuple[0];
  const order = tuple[1];
  const argument0 = Blockly.Arduino.valueToCode(block, 'A', order) || '0';
  const argument1 = Blockly.Arduino.valueToCode(block, 'B', order) || '0';
  
  if (!operator) {
    return ['pow(' + argument0 + ', ' + argument1 + ')', Blockly.Arduino.ORDER_ATOMIC];
  }
  return [argument0 + operator + argument1, order];
};

// (9) 取餘數 (math_modulo)
Blockly.Arduino.forBlock['math_modulo'] = function(block) {
  const argument0 = Blockly.Arduino.valueToCode(block, 'DIVIDEND', Blockly.Arduino.ORDER_MULTIPLICATIVE) || '0';
  const argument1 = Blockly.Arduino.valueToCode(block, 'DIVISOR', Blockly.Arduino.ORDER_MULTIPLICATIVE) || '0';
  return [argument0 + ' % ' + argument1, Blockly.Arduino.ORDER_MULTIPLICATIVE];
};


// --------------------------- [ 3. 迴圈區 ] ---------------------------

// (10) 執行 N 次迴圈 (controls_repeat_ext)
Blockly.Arduino.forBlock['controls_repeat_ext'] = function(block) {
  const repeats = Blockly.Arduino.valueToCode(block, 'TIMES', Blockly.Arduino.ORDER_ASSIGNMENT) || '0';
  const branch = Blockly.Arduino.statementToCode(block, 'DO');
  // 利用 block.id 產生唯一的計數器變數，避免巢狀迴圈變數衝突！
  const loopVar = 'i_' + block.id.replace(/[^a-zA-Z0-9_]/g, '_'); 
  const code = 'for (int ' + loopVar + ' = 0; ' + loopVar + ' < ' + repeats + '; ' + loopVar + '++) {\n' + branch + '}\n';
  return code;
};

// (11) While / Until 迴圈 (controls_whileUntil)
Blockly.Arduino.forBlock['controls_whileUntil'] = function(block) {
  const until = block.getFieldValue('MODE') == 'UNTIL';
  let argument0 = Blockly.Arduino.valueToCode(block, 'BOOL', until ? Blockly.Arduino.ORDER_LOGICAL_NOT : Blockly.Arduino.ORDER_NONE) || 'false';
  const branch = Blockly.Arduino.statementToCode(block, 'DO');
  
  if (until) {
    argument0 = '!' + argument0; // Until 就是 while(not ...)
  }
  return 'while (' + argument0 + ') {\n' + branch + '}\n';
};

// (12) 跳出/繼續迴圈 (controls_flow_statements)
Blockly.Arduino.forBlock['controls_flow_statements'] = function(block) {
  const keyword = block.getFieldValue('FLOW') == 'BREAK' ? 'break' : 'continue';
  return keyword + ';\n';
};


// (13) for 迴圈 (controls_for)
Blockly.Arduino.forBlock['controls_for'] = function(block) {
  const variable = getBlocklyVariableName(block);
  const from = Blockly.Arduino.valueToCode(block, 'FROM', Blockly.Arduino.ORDER_ASSIGNMENT) || '0';
  const to = Blockly.Arduino.valueToCode(block, 'TO', Blockly.Arduino.ORDER_ASSIGNMENT) || '0';
  const by = Blockly.Arduino.valueToCode(block, 'BY', Blockly.Arduino.ORDER_ASSIGNMENT) || '1';
  const branch = Blockly.Arduino.statementToCode(block, 'DO');

  return 'for (float ' + variable + ' = ' + from + '; ' + variable + ' <= ' + to + '; ' + variable + ' += ' + by + ') {\n' + branch + '}\n';
};

// --------------------------- [ 4. 文字區 ] ---------------------------

// (14) 字串常數 (text)
Blockly.Arduino.forBlock['text'] = function(block) {
  // 將使用者輸入的文字加上雙引號，並處理跳脫字元
  const textValue = block.getFieldValue('TEXT').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  return ['"' + textValue + '"', Blockly.Arduino.ORDER_ATOMIC];
};

// 輔助函式：將變數名稱轉換為合法的 C 語言變數名稱
function getSafeVarName(name) {
  if (!name) return 'unknown_var';
  
  let safeName = '';
  for (let i = 0; i < name.length; i++) {
    const charCode = name.charCodeAt(i);
    // 如果是英文字母、數字或底線，直接保留
    if ((charCode >= 48 && charCode <= 57) || // 0-9
        (charCode >= 65 && charCode <= 90) || // A-Z
        (charCode >= 97 && charCode <= 122) || // a-z
        charCode === 95) { // _
      safeName += name.charAt(i);
    } else {
      // 非合法字元 (如中文、空白等)，轉為 _u_加上Hex碼
      safeName += '_u' + charCode.toString(16);
    }
  }
  
  // C 語言變數不能以數字開頭，如果是數字開頭，補上 _
  if (/^[0-9]/.test(safeName)) {
    safeName = '_' + safeName;
  }
  
  return safeName;
}

function getSafeProcedureName(name) {
  const safeName = getSafeVarName(name || 'myFunction');
  if (safeName === 'setup' || safeName === 'loop') {
    return 'func_' + safeName;
  }
  return safeName;
}

function getProcedureReturnType(block) {
  const returnBlock = block.getInputTargetBlock('RETURN');
  if (!returnBlock || !returnBlock.outputConnection || !returnBlock.outputConnection.getCheck) {
    return 'void';
  }

  const checks = returnBlock.outputConnection.getCheck();
  if (!checks || checks.length === 0) {
    return 'auto';
  }
  if (checks.includes('Boolean')) {
    return 'bool';
  }
  if (checks.includes('String')) {
    return 'String';
  }
  if (checks.includes('Number')) {
    return 'float';
  }
  return 'auto';
}

function getProcedureParameters(block) {
  const args = block.arguments_ || [];
  return args.map(function(argName) {
    return 'float ' + getSafeVarName(argName);
  }).join(', ');
}

function getProcedureCallArguments(block) {
  const args = block.arguments_ || [];
  return args.map(function(_, index) {
    return Blockly.Arduino.valueToCode(block, 'ARG' + index, Blockly.Arduino.ORDER_NONE) || '0';
  }).join(', ');
}

// --------------------------- [ 5. 函式區 ] ---------------------------

Blockly.Arduino.forBlock['procedures_defnoreturn'] = function(block) {
  const funcName = getSafeProcedureName(block.getFieldValue('NAME'));
  const params = getProcedureParameters(block);
  const branch = Blockly.Arduino.statementToCode(block, 'STACK');
  const body = branch || Blockly.Arduino.INDENT + '// no-op\n';
  return 'void ' + funcName + '(' + params + ') {\n' + body + '}\n';
};

Blockly.Arduino.forBlock['procedures_defreturn'] = function(block) {
  const funcName = getSafeProcedureName(block.getFieldValue('NAME'));
  const params = getProcedureParameters(block);
  const branch = Blockly.Arduino.statementToCode(block, 'STACK');
  const returnType = getProcedureReturnType(block);
  const returnValue = Blockly.Arduino.valueToCode(block, 'RETURN', Blockly.Arduino.ORDER_NONE)
    || (returnType === 'bool' ? 'false' : returnType === 'String' ? '""' : '0');
  const body = (branch || '') + Blockly.Arduino.INDENT + 'return ' + returnValue + ';\n';
  return returnType + ' ' + funcName + '(' + params + ') {\n' + body + '}\n';
};

Blockly.Arduino.forBlock['procedures_callnoreturn'] = function(block) {
  const funcName = getSafeProcedureName(block.getProcedureCall());
  const args = getProcedureCallArguments(block);
  return funcName + '(' + args + ');\n';
};

Blockly.Arduino.forBlock['procedures_callreturn'] = function(block) {
  const funcName = getSafeProcedureName(block.getProcedureCall());
  const args = getProcedureCallArguments(block);
  return [funcName + '(' + args + ')', Blockly.Arduino.ORDER_FUNCTION_CALL || Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino.forBlock['procedures_ifreturn'] = function(block) {
  const condition = Blockly.Arduino.valueToCode(block, 'CONDITION', Blockly.Arduino.ORDER_NONE) || 'false';
  let parent = block.getSurroundParent();
  while (parent && parent.type !== 'procedures_defnoreturn' && parent.type !== 'procedures_defreturn') {
    parent = parent.getSurroundParent();
  }

  if (parent && parent.type === 'procedures_defreturn' && block.hasReturnValue_) {
    const value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_NONE) || '0';
    return 'if (' + condition + ') {\n' + Blockly.Arduino.INDENT + 'return ' + value + ';\n}\n';
  }

  return 'if (' + condition + ') {\n' + Blockly.Arduino.INDENT + 'return;\n}\n';
};

function getBlocklyVariableName(block) {
  const variableId = block.getFieldValue('VAR');
  const variable = block.workspace.getVariableById(variableId);
  return variable ? getSafeVarName(variable.name) : 'unknown_var';
}

Blockly.Arduino.forBlock['variables_get'] = function(block) {
  return [getBlocklyVariableName(block), Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino.forBlock['variables_get_dynamic'] = function(block) {
  return [getBlocklyVariableName(block), Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino.forBlock['variables_set'] = function(block) {
  const value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_ASSIGNMENT) || '0';
  return getBlocklyVariableName(block) + ' = ' + value + ';\n';
};

Blockly.Arduino.forBlock['variables_set_dynamic'] = function(block) {
  const value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_ASSIGNMENT) || '0';
  return getBlocklyVariableName(block) + ' = ' + value + ';\n';
};

function getArrayVariableModel(block, fieldName = 'LIST') {
  const variableId = block.getFieldValue(fieldName);
  return block.workspace.getVariableById(variableId);
}

function getArrayVariableName(block, fieldName = 'LIST') {
  const variableModel = getArrayVariableModel(block, fieldName);
  return variableModel ? getSafeVarName(variableModel.name) : 'unknown_array';
}

function getArrayDefaultValue(block, fieldName = 'LIST') {
  const variableModel = getArrayVariableModel(block, fieldName);
  if (!variableModel) return '0';
  return variableModel.type === 'TextArray' ? 'String("")' : '0';
}

Blockly.Arduino.forBlock['lists_create_empty'] = function() {
  return ['{}', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino.forBlock['lists_create_with'] = function(block) {
  const values = [];
  const itemCount = Number(block.itemCount_ || 0);
  for (let index = 0; index < itemCount; index++) {
    values.push(Blockly.Arduino.valueToCode(block, 'ADD' + index, Blockly.Arduino.ORDER_NONE) || '0');
  }
  return ['{' + values.join(', ') + '}', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino.forBlock['arrays_empty_array'] = function() {
  return ['{}', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino.forBlock['arrays_set_number_list'] = function(block) {
  const listName = getArrayVariableName(block, 'LIST');
  const values = Blockly.Arduino.valueToCode(block, 'VALUES', Blockly.Arduino.ORDER_ASSIGNMENT) || '{}';
  return listName + ' = ' + values + ';\n';
};

Blockly.Arduino.forBlock['arrays_set_text_list'] = function(block) {
  const listName = getArrayVariableName(block, 'LIST');
  const values = Blockly.Arduino.valueToCode(block, 'VALUES', Blockly.Arduino.ORDER_ASSIGNMENT) || '{}';
  return listName + ' = ' + values + ';\n';
};

Blockly.Arduino.forBlock['arrays_length'] = function(block) {
  const listName = getArrayVariableName(block, 'LIST');
  return [listName + '.size()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino.forBlock['arrays_get_at'] = function(block) {
  const listName = getArrayVariableName(block, 'LIST');
  const index = Blockly.Arduino.valueToCode(block, 'INDEX', Blockly.Arduino.ORDER_NONE) || '0';
  const defaultValue = getArrayDefaultValue(block, 'LIST');
  const code = '([&]() -> auto { int __i = (int)(' + index + '); if (__i < 0 || __i >= (int)' + listName + '.size()) return ' + defaultValue + '; return ' + listName + '[__i]; })()';
  return [code, Blockly.Arduino.ORDER_FUNCTION_CALL || Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino.forBlock['arrays_get_remove_at'] = function(block) {
  const listName = getArrayVariableName(block, 'LIST');
  const index = Blockly.Arduino.valueToCode(block, 'INDEX', Blockly.Arduino.ORDER_NONE) || '0';
  const defaultValue = getArrayDefaultValue(block, 'LIST');
  const code = '([&]() -> auto { int __i = (int)(' + index + '); if (__i < 0 || __i >= (int)' + listName + '.size()) return ' + defaultValue + '; auto __v = ' + listName + '[__i]; ' + listName + '.erase(' + listName + '.begin() + __i); return __v; })()';
  return [code, Blockly.Arduino.ORDER_FUNCTION_CALL || Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino.forBlock['arrays_get_remove_first'] = function(block) {
  const listName = getArrayVariableName(block, 'LIST');
  const defaultValue = getArrayDefaultValue(block, 'LIST');
  const code = '([&]() -> auto { if (' + listName + '.empty()) return ' + defaultValue + '; auto __v = ' + listName + '.front(); ' + listName + '.erase(' + listName + '.begin()); return __v; })()';
  return [code, Blockly.Arduino.ORDER_FUNCTION_CALL || Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino.forBlock['arrays_get_remove_last'] = function(block) {
  const listName = getArrayVariableName(block, 'LIST');
  const defaultValue = getArrayDefaultValue(block, 'LIST');
  const code = '([&]() -> auto { if (' + listName + '.empty()) return ' + defaultValue + '; auto __v = ' + listName + '.back(); ' + listName + '.pop_back(); return __v; })()';
  return [code, Blockly.Arduino.ORDER_FUNCTION_CALL || Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino.forBlock['arrays_get_random'] = function(block) {
  const listName = getArrayVariableName(block, 'LIST');
  const defaultValue = getArrayDefaultValue(block, 'LIST');
  const code = '([&]() -> auto { if (' + listName + '.empty()) return ' + defaultValue + '; int __i = random(' + listName + '.size()); return ' + listName + '[__i]; })()';
  return [code, Blockly.Arduino.ORDER_FUNCTION_CALL || Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino.forBlock['arrays_set_at'] = function(block) {
  const listName = getArrayVariableName(block, 'LIST');
  const index = Blockly.Arduino.valueToCode(block, 'INDEX', Blockly.Arduino.ORDER_NONE) || '0';
  const value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_ASSIGNMENT) || '0';
  return '{ int __i = (int)(' + index + '); if (__i >= 0 && __i < (int)' + listName + '.size()) { ' + listName + '[__i] = ' + value + '; } }\n';
};

Blockly.Arduino.forBlock['arrays_add_end'] = function(block) {
  const listName = getArrayVariableName(block, 'LIST');
  const value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_ASSIGNMENT) || '0';
  return listName + '.push_back(' + value + ');\n';
};

Blockly.Arduino.forBlock['arrays_remove_last'] = function(block) {
  const listName = getArrayVariableName(block, 'LIST');
  return 'if (!' + listName + '.empty()) { ' + listName + '.pop_back(); }\n';
};

Blockly.Arduino.forBlock['arrays_remove_first'] = function(block) {
  const listName = getArrayVariableName(block, 'LIST');
  return 'if (!' + listName + '.empty()) { ' + listName + '.erase(' + listName + '.begin()); }\n';
};

Blockly.Arduino.forBlock['arrays_insert_beginning'] = function(block) {
  const listName = getArrayVariableName(block, 'LIST');
  const value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_ASSIGNMENT) || '0';
  return listName + '.insert(' + listName + '.begin(), ' + value + ');\n';
};

Blockly.Arduino.forBlock['arrays_insert_at'] = function(block) {
  const listName = getArrayVariableName(block, 'LIST');
  const index = Blockly.Arduino.valueToCode(block, 'INDEX', Blockly.Arduino.ORDER_NONE) || '0';
  const value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_ASSIGNMENT) || '0';
  return '{ int __i = (int)(' + index + '); if (__i < 0) __i = 0; if (__i > (int)' + listName + '.size()) __i = ' + listName + '.size(); ' + listName + '.insert(' + listName + '.begin() + __i, ' + value + '); }\n';
};

Blockly.Arduino.forBlock['arrays_remove_at'] = function(block) {
  const listName = getArrayVariableName(block, 'LIST');
  const index = Blockly.Arduino.valueToCode(block, 'INDEX', Blockly.Arduino.ORDER_NONE) || '0';
  return '{ int __i = (int)(' + index + '); if (__i >= 0 && __i < (int)' + listName + '.size()) { ' + listName + '.erase(' + listName + '.begin() + __i); } }\n';
};

Blockly.Arduino.forBlock['arrays_index_of'] = function(block) {
  const listName = getArrayVariableName(block, 'LIST');
  const value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_NONE) || '0';
  const code = '([&]() -> int { for (int __i = 0; __i < (int)' + listName + '.size(); __i++) { if (' + listName + '[__i] == ' + value + ') return __i; } return -1; })()';
  return [code, Blockly.Arduino.ORDER_FUNCTION_CALL || Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino.forBlock['arrays_reverse'] = function(block) {
  const listName = getArrayVariableName(block, 'LIST');
  return 'std::reverse(' + listName + '.begin(), ' + listName + '.end());\n';
};

Blockly.Arduino.forBlock['arrays_delete'] = function(block) {
  const listName = getArrayVariableName(block, 'LIST');
  return listName + '.clear();\n';
};

// --------------------------- [ 5. 強型別變數區 ] ---------------------------

// --- 整數 (int) ---
Blockly.Arduino.forBlock['var_declare_int'] = function(block) {
  const variableId = block.getFieldValue('VAR');
  const variable = block.workspace.getVariableById(variableId);
  const varName = variable ? getSafeVarName(variable.name) : 'unknown_int';
  const value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_ASSIGNMENT) || '0';
  return 'int ' + varName + ' = ' + value + ';\n';
};

Blockly.Arduino.forBlock['var_set_int'] = function(block) {
  const variableId = block.getFieldValue('VAR');
  const variable = block.workspace.getVariableById(variableId);
  const varName = variable ? getSafeVarName(variable.name) : 'unknown_int';
  const value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_ASSIGNMENT) || '0';
  return varName + ' = ' + value + ';\n';
};

Blockly.Arduino.forBlock['var_get_int'] = function(block) {
  const variableId = block.getFieldValue('VAR');
  const variable = block.workspace.getVariableById(variableId);
  const varName = variable ? getSafeVarName(variable.name) : 'unknown_int';
  return [varName, Blockly.Arduino.ORDER_ATOMIC];
};

// --- 浮點數 (float) ---
Blockly.Arduino.forBlock['var_declare_float'] = function(block) {
  const variableId = block.getFieldValue('VAR');
  const variable = block.workspace.getVariableById(variableId);
  const varName = variable ? getSafeVarName(variable.name) : 'unknown_float';
  const value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_ASSIGNMENT) || '0.0';
  return 'float ' + varName + ' = ' + value + ';\n';
};

Blockly.Arduino.forBlock['var_set_float'] = function(block) {
  const variableId = block.getFieldValue('VAR');
  const variable = block.workspace.getVariableById(variableId);
  const varName = variable ? getSafeVarName(variable.name) : 'unknown_float';
  const value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_ASSIGNMENT) || '0.0';
  return varName + ' = ' + value + ';\n';
};

Blockly.Arduino.forBlock['var_get_float'] = function(block) {
  const variableId = block.getFieldValue('VAR');
  const variable = block.workspace.getVariableById(variableId);
  const varName = variable ? getSafeVarName(variable.name) : 'unknown_float';
  return [varName, Blockly.Arduino.ORDER_ATOMIC];
};

// --- 文字 (String) ---
Blockly.Arduino.forBlock['var_declare_string'] = function(block) {
  const variableId = block.getFieldValue('VAR');
  const variable = block.workspace.getVariableById(variableId);
  const varName = variable ? getSafeVarName(variable.name) : 'unknown_str';
  const value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_ASSIGNMENT) || '""';
  return 'String ' + varName + ' = ' + value + ';\n';
};

Blockly.Arduino.forBlock['var_set_string'] = function(block) {
  const variableId = block.getFieldValue('VAR');
  const variable = block.workspace.getVariableById(variableId);
  const varName = variable ? getSafeVarName(variable.name) : 'unknown_str';
  const value = Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_ASSIGNMENT) || '""';
  return varName + ' = ' + value + ';\n';
};

Blockly.Arduino.forBlock['var_get_string'] = function(block) {
  const variableId = block.getFieldValue('VAR');
  const variable = block.workspace.getVariableById(variableId);
  const varName = variable ? getSafeVarName(variable.name) : 'unknown_str';
  return [varName, Blockly.Arduino.ORDER_ATOMIC];
};