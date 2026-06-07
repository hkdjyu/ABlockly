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

Blockly.Arduino.finish = function(code) {
  const workspace = Blockly.getMainWorkspace();
  if (!workspace) return code;


  // 在 finish 階段，將所有的 setup() 和 loop() 方塊分別提取出來，組合成完整的 C 程式碼
  const allBlocks = workspace.getTopBlocks(false);
  let setupCode = '';
  let loopCode = '';

  allBlocks.forEach(function(block) {
    if (block.type === 'arduino_setup') {
      if (setupCode !== '') {
        console.warn('偵測到多個 setup() 方塊，將只使用第一個');
      } else {
        setupCode = Blockly.Arduino.blockToCode(block);
      }
    } else if (block.type === 'arduino_loop') {
      if (loopCode !== '') {
        console.warn('偵測到多個 loop() 方塊，將只使用第一個');
      } else {
        loopCode = Blockly.Arduino.blockToCode(block);
      }
    }
  });

  const remainingCode = code.replace(setupCode, '').replace(loopCode, '').trim();

  return remainingCode + '\n\n' + setupCode + '\n' + loopCode + '\n';
};

Blockly.Arduino.scrub_ = function(block, code, opt_thisOnly) {
  // 如果是容器積木，直接返回 code，不再繼續遍歷
  if (block.type === 'arduino_setup' || block.type === 'arduino_loop') {
    return code;
  }
  
  // 安全存取：確保 block 和 nextConnection 存在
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