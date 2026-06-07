// ==========================================================
// 官方基礎積木的 C 程式碼翻譯規則
// ==========================================================

// (1) 基礎數字積木 (math_number)
Blockly.Arduino.forBlock['math_number'] = function(block) {
  const number = block.getFieldValue('NUM');
  return [number, Blockly.Arduino.ORDER_ATOMIC];
};

// (2) 邏輯比較積木 (logic_compare) - 支援數字與布林比較
Blockly.Arduino.forBlock['logic_compare'] = function(block) {
  const OPERATORS = {
    'EQ': '==',
    'NEQ': '!=',
    'LT': '<',
    'LTE': '<=',
    'GT': '>',
    'GTE': '>='
  };
  const op = OPERATORS[block.getFieldValue('OP')];
  const order = (op == '==' || op == '!=') ? Blockly.Arduino.ORDER_EQUALITY : Blockly.Arduino.ORDER_RELATIONAL;
  const argument0 = Blockly.Arduino.valueToCode(block, 'A', order) || '0';
  const argument1 = Blockly.Arduino.valueToCode(block, 'B', order) || '0';
  const code = argument0 + ' ' + op + ' ' + argument1;
  return [code, order];
};

// (3) 邏輯操作積木 (logic_operation: AND / OR)
Blockly.Arduino.forBlock['logic_operation'] = function(block) {
  const operator = (block.getFieldValue('OP') == 'AND') ? '&&' : '||';
  const order = (operator == '&&') ? Blockly.Arduino.ORDER_LOGICAL_AND : Blockly.Arduino.ORDER_LOGICAL_OR;
  const argument0 = Blockly.Arduino.valueToCode(block, 'A', order) || 'false';
  const argument1 = Blockly.Arduino.valueToCode(block, 'B', order) || 'false';
  const code = argument0 + ' ' + operator + ' ' + argument1;
  return [code, order];
};

// (4) 邏輯非積木 (logic_negate)
Blockly.Arduino.forBlock['logic_negate'] = function(block) {
  const argument0 = Blockly.Arduino.valueToCode(block, 'BOOL', Blockly.Arduino.ORDER_UNARY_PREFIX) || 'true';
  const code = '!' + argument0;
  return [code, Blockly.Arduino.ORDER_UNARY_PREFIX];
};

// (5) 布林值常數 (logic_boolean)
Blockly.Arduino.forBlock['logic_boolean'] = function(block) {
  const code = (block.getFieldValue('BOOL') == 'TRUE') ? 'true' : 'false';
  return [code, Blockly.Arduino.ORDER_ATOMIC];
};

// (6) Null 常數 (logic_null)
Blockly.Arduino.forBlock['logic_null'] = function(block) {
  return ['null', Blockly.Arduino.ORDER_ATOMIC];
};

// (7) 條件判斷積木 (controls_if)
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