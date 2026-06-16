// main.js

document.addEventListener("DOMContentLoaded", function () {

  // 追蹤會「產生變數」的積木，讓刪除該積木時可以清掉對應變數。
  let producedVarsByBlock = new Map();
  let isAutoCleaningVariables = false;

  function isVariableProducerBlock(block) {
    return block && (
      block.type === 'controls_for' ||
      block.type === 'controls_forEach' ||
      block.type === 'procedures_defnoreturn' ||
      block.type === 'procedures_defreturn'
    );
  }

  function getProducedVarIdsFromBlock(block) {
    const ids = new Set();
    if (!block) return ids;

    if (block.type === 'controls_for' || block.type === 'controls_forEach') {
      const varField = block.getField('VAR');
      const variableModel = varField && varField.getVariable ? varField.getVariable() : null;
      if (variableModel) ids.add(variableModel.getId());
    }

    if (block.type === 'procedures_defnoreturn' || block.type === 'procedures_defreturn') {
      const argModels = Array.isArray(block.argumentVarModels_) ? block.argumentVarModels_ : [];
      argModels.forEach(model => {
        if (model && model.getId) ids.add(model.getId());
      });
    }

    return ids;
  }

  function collectProducedVarsMap(workspace) {
    const map = new Map();
    workspace.getAllBlocks(false).forEach(block => {
      if (!isVariableProducerBlock(block)) return;
      const ids = getProducedVarIdsFromBlock(block);
      if (ids.size > 0) {
        map.set(block.id, ids);
      }
    });
    return map;
  }

  function shouldRefreshToolboxForBlock(block) {
    return !!block && (
      isVariableProducerBlock(block) ||
      block.type === 'procedures_defnoreturn' ||
      block.type === 'procedures_defreturn'
    );
  }

  function findBlocksReferencingVariableId(workspace, variableId) {
    const refs = [];
    workspace.getAllBlocks(false).forEach(block => {
      let hasReference = false;
      block.inputList.forEach(input => {
        input.fieldRow.forEach(field => {
          if (hasReference) return;
          if (field && field.getVariable) {
            const model = field.getVariable();
            if (model && model.getId && model.getId() === variableId) {
              hasReference = true;
            }
          }
        });
      });
      if (hasReference) refs.push(block);
    });
    return refs;
  }

  function deleteVariableModel(workspace, variableModel) {
    if (!workspace || !variableModel) return;

    const variableMap = typeof workspace.getVariableMap === 'function' ? workspace.getVariableMap() : null;

    if (variableMap && typeof variableMap.deleteVariableById === 'function') {
      variableMap.deleteVariableById(variableModel.getId());
      return;
    }

    if (variableMap && typeof variableMap.deleteVariable === 'function') {
      variableMap.deleteVariable(variableModel);
      return;
    }

    if (typeof variableModel.delete === 'function') {
      variableModel.delete();
      return;
    }

    if (typeof Blockly.Variables.deleteVariable === 'function') {
      Blockly.Variables.deleteVariable(workspace, variableModel);
      return;
    }

    if (typeof workspace.deleteVariableById === 'function') {
      workspace.deleteVariableById(variableModel.getId());
    }
  }

  function getDeletedProcedureParameterIdsFromEvent(event) {
    const ids = new Set();
    const oldXml = event && event.oldXml;
    if (!oldXml || !oldXml.getAttribute) return ids;

    const blockType = oldXml.getAttribute('type');
    if (blockType !== 'procedures_defnoreturn' && blockType !== 'procedures_defreturn') {
      return ids;
    }

    const argNodes = typeof oldXml.getElementsByTagName === 'function'
      ? oldXml.getElementsByTagName('arg')
      : [];

    for (let index = 0; index < argNodes.length; index++) {
      const argNode = argNodes[index];
      const varId = argNode.getAttribute('varid') || argNode.getAttribute('varId');
      if (varId) ids.add(varId);
    }

    return ids;
  }

  function getDeletedControlsForVariableIdsFromEvent(event) {
    const ids = new Set();
    const oldXml = event && event.oldXml;
    if (!oldXml || !oldXml.getAttribute) return ids;

    const blockType = oldXml.getAttribute('type');
    if (blockType !== 'controls_for' && blockType !== 'controls_forEach') {
      return ids;
    }

    const fields = typeof oldXml.getElementsByTagName === 'function'
      ? oldXml.getElementsByTagName('field')
      : [];

    for (let index = 0; index < fields.length; index++) {
      const fieldNode = fields[index];
      if (fieldNode.getAttribute('name') !== 'VAR') continue;

      const varId = fieldNode.getAttribute('id') || fieldNode.getAttribute('varid') || fieldNode.getAttribute('varId');
      if (varId) ids.add(varId);
    }

    return ids;
  }

  function cleanupVariablesFromDeletedProducerBlocks() {
    const currentMap = collectProducedVarsMap(workspace);
    const deletedProducerBlockIds = [];

    producedVarsByBlock.forEach((_, blockId) => {
      if (!currentMap.has(blockId)) {
        deletedProducerBlockIds.push(blockId);
      }
    });

    if (deletedProducerBlockIds.length === 0) {
      producedVarsByBlock = currentMap;
      return;
    }

    isAutoCleaningVariables = true;
    try {
      deletedProducerBlockIds.forEach(blockId => {
        const varIds = producedVarsByBlock.get(blockId);
        if (!varIds) return;

        varIds.forEach(varId => {
          const variableModel = workspace.getVariableById(varId) ||
            (workspace.getAllVariables ? workspace.getAllVariables().find(variable => variable && variable.getId && variable.getId() === varId) : null);
          if (!variableModel) return;

          const referencingBlocks = findBlocksReferencingVariableId(workspace, varId);
          if (referencingBlocks.length > 0) {
            const confirmDelete = window.confirm(
              `變數「${variableModel.name}」仍被 ${referencingBlocks.length} 個積木使用。\n` +
              `是否仍要刪除此變數並一併刪除相關積木？`
            );
            if (!confirmDelete) return;

            referencingBlocks.forEach(refBlock => {
              if (refBlock && !refBlock.isDisposed()) {
                refBlock.dispose(true);
              }
            });
          }

          deleteVariableModel(workspace, variableModel);
        });
      });
    } finally {
      isAutoCleaningVariables = false;
      producedVarsByBlock = collectProducedVarsMap(workspace);
    }
  }

  // 1. 保存當前工作區狀態
  function saveWorkspaceState() {
    const state = Blockly.serialization.workspaces.save(workspace);
    localStorage.setItem('blockly_state', JSON.stringify(state));
  }

  // 2. 在切換語言後，初始化完工作區後載入
  function loadWorkspaceState() {
    const savedState = localStorage.getItem('blockly_state');
    if (savedState) {
      try {
        const state = JSON.parse(savedState);
        Blockly.serialization.workspaces.load(state, workspace);
        localStorage.removeItem('blockly_state'); // 使用完畢後清除
      } catch (e) {
        console.error("無法還原積木狀態:", e);
      }
    }
  }

  // ==========================================================
  // UI 語系翻譯邏輯 (字典已獨立至 translations.js)
  // ==========================================================
  
  const currentLang = new URLSearchParams(window.location.search).get('lang') || 'zh-hant';
  const t = translations[currentLang]; 

  // // 取得當前網址上的語言設定，預設為繁體中文
  // const currentLang = new URLSearchParams(window.location.search).get('lang') || 'zh-hant';
  // // 這裡可以直接使用 translations 變數，因為它已經在 translations.js 中被宣告為全域變數了
  // const t = translations[currentLang]; 

  // // 自動替換所有帶有翻譯記號的文字
  // document.querySelectorAll('[data-i18n]').forEach(el => {
  //   const key = el.getAttribute('data-i18n');
  //   if (t[key]) el.innerText = t[key];
  // });
  
  // // 自動替換提示文字 (Placeholder)
  // document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
  //   const key = el.getAttribute('data-i18n-placeholder');
  //   if (t[key]) el.placeholder = t[key];
  // });

  // // 自動替換工具箱分類名稱 (屬性替換)
  // document.querySelectorAll('category[data-i18n-name]').forEach(el => {
  //   const key = el.getAttribute('data-i18n-name');
  //   if (t[key]) el.setAttribute('name', t[key]);
  // });
  
  defineCustomBlocks(t);

  // ==========================================================
  // 初始化 Blockly 工作區
  // ==========================================================
  // var workspace = Blockly.inject('blocklyDiv', {
  //   toolbox: getToolbox(t), // <--- 改成呼叫函數，並傳入當前字典
  //   renderer: 'zelos',  // <--- 加上這行，切換為 Scratch 風格渲染器
  //   grid: {
  //     spacing: 20,
  //     length: 3,
  //     colour: '#ccc',
  //     snap: true
  //   },
  //   scrollbars: true,
  //   trashcan: true,
  //   zoom: { controls: true, wheel: true, startScale: 1.0 }
  // });
  
  var workspace = Blockly.inject('blocklyDiv', {
    toolbox: getToolbox(t),
    renderer: 'zelos',
    grid: { spacing: 20, length: 3, colour: '#ccc', snap: true },
    scrollbars: true,
    trashcan: true,
    zoom: { controls: true, wheel: true, startScale: 1.0 }
  });

  const editorContainer = document.getElementById('editor-container');
  const blocklyDiv = document.getElementById('blocklyDiv');
  const codeOutput = document.getElementById('codeOutput');
  const paneSplitter = document.getElementById('paneSplitter');

  function setPanelRatio(blocklyRatio) {
    const clamped = Math.min(0.8, Math.max(0.2, blocklyRatio));
    blocklyDiv.style.flex = `0 0 ${Math.round(clamped * 100)}%`;
    codeOutput.style.flex = '1 1 auto';
    Blockly.svgResize(workspace);
  }

  function setupPaneResizer() {
    if (!paneSplitter) return;

    let isDragging = false;

    paneSplitter.addEventListener('pointerdown', function(event) {
      if (window.matchMedia('(max-width: 850px)').matches) return;
      isDragging = true;
      paneSplitter.setPointerCapture(event.pointerId);
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'col-resize';
    });

    paneSplitter.addEventListener('pointermove', function(event) {
      if (!isDragging) return;
      const rect = editorContainer.getBoundingClientRect();
      const offsetX = event.clientX - rect.left;
      const ratio = offsetX / rect.width;
      setPanelRatio(ratio);
    });

    function stopDragging(event) {
      if (!isDragging) return;
      isDragging = false;
      if (event && paneSplitter.hasPointerCapture(event.pointerId)) {
        paneSplitter.releasePointerCapture(event.pointerId);
      }
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    }

    paneSplitter.addEventListener('pointerup', stopDragging);
    paneSplitter.addEventListener('pointercancel', stopDragging);
  }

  function updateSplitterVisibility(workspaceVisible, codeVisible) {
    if (!paneSplitter) return;
    paneSplitter.style.display = (workspaceVisible && codeVisible) ? '' : 'none';
  }

  setupPaneResizer();
  setPanelRatio(0.6);

  workspace.registerButtonCallback('CREATE_INT_VAR', function(button) {
    Blockly.Variables.createVariableButtonHandler(button.getTargetWorkspace(), null, 'int');
  });

  workspace.registerButtonCallback('CREATE_FLOAT_VAR', function(button) {
    Blockly.Variables.createVariableButtonHandler(button.getTargetWorkspace(), null, 'float');
  });

  workspace.registerButtonCallback('CREATE_STRING_VAR', function(button) {
    Blockly.Variables.createVariableButtonHandler(button.getTargetWorkspace(), null, 'String');
  });

  registerVariableCallbacks(workspace);

  // 載入積木
  const savedState = localStorage.getItem('blockly_state');
  if (savedState) {
      const state = JSON.parse(savedState);
      Blockly.serialization.workspaces.load(state, workspace);
      localStorage.removeItem('blockly_state');
  }

  workspace.updateToolbox(getToolbox(t, workspace));
  producedVarsByBlock = collectProducedVarsMap(workspace);

  // (2) 確保視窗或設備旋轉時，積木區能自適應大小
  window.addEventListener('resize', function() {
    Blockly.svgResize(workspace);
  }, false);

  // 預設提示
  document.getElementById('codeOutput').value = t.codePlaceholder;

  // (1) 中英切換 (透過變更 URL 參數並重新載入頁面實現)
  document.getElementById('btn-lang').addEventListener('click', function() {
    const currentLang = new URLSearchParams(window.location.search).get('lang') || 'zh-hant';
    const newLang = currentLang === 'zh-hant' ? 'en' : 'zh-hant';
    const state = Blockly.serialization.workspaces.save(workspace);
    localStorage.setItem('blockly_state', JSON.stringify(state));
    window.location.search = '?lang=' + newLang;
  });

  // (3) 上載功能：讀取 JSON 檔案並轉換回工作區積木
  document.getElementById('btn-upload').addEventListener('click', function() {
    document.getElementById('file-input').click();
  });
  
  document.getElementById('file-input').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(event) {
      try {
        const state = JSON.parse(event.target.result);
        // 清空當前工作區並載入新狀態
        workspace.clear();
        Blockly.serialization.workspaces.load(state, workspace);
        workspace.updateToolbox(getToolbox(t, workspace));
        producedVarsByBlock = collectProducedVarsMap(workspace);
      } catch (err) {
        alert(t.jsonUploadError + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // 清空 input 確保可重複上傳同一個檔案
  });

  // (3) 下載功能：將工作區內容轉換為 JSON 並下載
  document.getElementById('btn-download').addEventListener('click', function() {
    const state = Blockly.serialization.workspaces.save(workspace);
    const jsonString = JSON.stringify(state, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'esp32_project.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  // (4) 複製代碼功能
  document.getElementById('btn-copy').addEventListener('click', function() {
    const codeText = document.getElementById('codeOutput').value;
    navigator.clipboard.writeText(codeText).then(function() {
      alert(t.copySuccess);
    }).catch(function(err) {
      alert(t.copyFail + err);
    });
  });

  // ==========================================================
  // (2) 隱藏 / 顯示 工具箱
  // ==========================================================
  let toolboxVisible = true;
  document.getElementById('btn-toggle-toolbox').addEventListener('click', function() {
    toolboxVisible = !toolboxVisible;
    // 使用 Blockly 官方 API 來控制工具箱的顯示狀態
    workspace.getToolbox().setVisible(toolboxVisible);
    this.innerText = toolboxVisible ? t.hideToolbox : t.showToolbox;
    
    // 改變工具箱狀態後，通知 Blockly 重新計算並調整工作區大小
    Blockly.svgResize(workspace);
  });

  // ==========================================================
  // (3) 隱藏 / 顯示 積木區
  // ==========================================================
  let workspaceVisible = true;
  document.getElementById('btn-toggle-workspace').addEventListener('click', function() {
    workspaceVisible = !workspaceVisible;
    const blocklyDiv = document.getElementById('blocklyDiv');
    
    if (workspaceVisible) {
      blocklyDiv.style.display = ''; // 恢復原本的 CSS 設定
      this.innerText = t.hideWorkspace;
    } else {
      blocklyDiv.style.display = 'none'; // 隱藏元素
      this.innerText = t.showWorkspace;
    }
    updateSplitterVisibility(workspaceVisible, codeVisible);
    
    // 隱藏/顯示會改變版面比例，稍微延遲一下讓瀏覽器重新渲染後再重整積木大小
    setTimeout(() => Blockly.svgResize(workspace), 50);
  });

  // ==========================================================
  // (4) 隱藏 / 顯示 代碼區
  // ==========================================================
  let codeVisible = true;
  document.getElementById('btn-toggle-code').addEventListener('click', function() {
    codeVisible = !codeVisible;
    const codeOutput = document.getElementById('codeOutput');
    
    if (codeVisible) {
      codeOutput.style.display = '';
      this.innerText = t.hideCode;
    } else {
      codeOutput.style.display = 'none';
      this.innerText = t.showCode;
    }
    updateSplitterVisibility(workspaceVisible, codeVisible);
    
    // 因為代碼區消失會讓積木區變大，必須通知 Blockly 更新畫布大小
    setTimeout(() => Blockly.svgResize(workspace), 50);
  });

  // ==========================================================
  // 實時程式碼生成監聽器 (Listener)
  // ==========================================================
  function updateCode(event) {
    // 忽略單純的點擊、滾動等 UI 事件，只在積木有實質改變時執行
    if (event.isUiEvent) return; 
    
    try {
      // 呼叫 Arduino 引擎翻譯代碼
      const code = Blockly.Arduino.workspaceToCode(workspace);
      document.getElementById('codeOutput').value = code || t.codePlaceholder;
    } catch (e) {
      console.warn(t.generateError + e.message);
      document.getElementById('codeOutput').value = t.generateError + e.message;
    }
  }

  // 將這個函數綁定到工作區，隨時監控
  workspace.addChangeListener(updateCode);

  // 作用：確保工作區中只能有一個 setup() 和 loop() 方塊
  workspace.addChangeListener(function(event) {

    // ==========================================
    // [新增] 當變數被建立、刪除或重新命名時，即時更新工具箱
    // ==========================================
    if (event.type === Blockly.Events.VAR_CREATE ||
        event.type === Blockly.Events.VAR_DELETE ||
        event.type === Blockly.Events.VAR_RENAME) {
        
        // 呼叫 updateToolbox，並將 workspace 傳進去檢查變數狀態
        workspace.updateToolbox(getToolbox(t, workspace));
      producedVarsByBlock = collectProducedVarsMap(workspace);
    }

    if (!isAutoCleaningVariables && event.type === Blockly.Events.BLOCK_DELETE) {
      const deletedLocalIds = new Set([
        ...getDeletedProcedureParameterIdsFromEvent(event),
        ...getDeletedControlsForVariableIdsFromEvent(event)
      ]);

      deletedLocalIds.forEach(varId => {
        const variableModel = workspace.getVariableById(varId) ||
          (workspace.getAllVariables ? workspace.getAllVariables().find(variable => variable && variable.getId && variable.getId() === varId) : null);
        if (!variableModel) return;

        const referencingBlocks = findBlocksReferencingVariableId(workspace, varId);
        if (referencingBlocks.length > 0) {
          const confirmDelete = window.confirm(
            `變數「${variableModel.name}」仍被 ${referencingBlocks.length} 個積木使用。\n` +
            `是否仍要刪除此變數並一併刪除相關積木？`
          );
          if (!confirmDelete) return;

          referencingBlocks.forEach(refBlock => {
            if (refBlock && !refBlock.isDisposed()) {
              refBlock.dispose(true);
            }
          });
        }

        deleteVariableModel(workspace, variableModel);
      });

      cleanupVariablesFromDeletedProducerBlocks();
    }

    if (!isAutoCleaningVariables &&
        (event.type === Blockly.Events.BLOCK_CREATE ||
         event.type === Blockly.Events.BLOCK_CHANGE ||
         event.type === Blockly.Events.BLOCK_MOVE)) {
      const changedBlock = event.blockId ? workspace.getBlockById(event.blockId) : null;
      if (shouldRefreshToolboxForBlock(changedBlock)) {
        workspace.updateToolbox(getToolbox(t, workspace));
      }
      producedVarsByBlock = collectProducedVarsMap(workspace);
    }

    if (event.type === Blockly.Events.BLOCK_CREATE) {
      const newBlock = workspace.getBlockById(event.blockId);
      if (newBlock.type === 'arduino_setup' || newBlock.type === 'arduino_loop') {
        const sameBlocks = workspace.getBlocksByType(newBlock.type);
        if (sameBlocks.length > 1) {
          // 如果超過一個，直接移除剛剛建立的那個
          newBlock.dispose();
          alert('工作區中只能有一個 ' + newBlock.type + ' 方塊！');
        }
      }
    }
  });
});